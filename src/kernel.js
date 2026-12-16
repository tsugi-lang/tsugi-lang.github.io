// Runs kernel.tsugi, away from the page. It is sent { kernel }, the compiled
// program, once, and then { source, fresh } for each cell, where `fresh` asks
// for a new World. It answers { text, error } for each thing a cell writes,
// and { answer: { ok, text, ms } } when the cell is done; or
// { failed: why, given }, after which it is of no more use, `given` being what
// goes in the words.
import { fetched } from "./editor.js";
import { addModules } from "./modules.js";
import { memoryHost, runAsync } from "./tsugi.js";

const MOST = 200_000;
const cells = [];
let wake; // gives the program the next cell, if it is waiting for one
let cell;
let written = 0;
let start = 0;

const failed = (why) => self.postMessage({ failed: why });

const to = (error) => {
  const decoder = new TextDecoder();
  return (bytes) => {
    written += bytes.length;
    if (written > MOST) {
      failed("It wrote more than this page shows.");
      throw new Error("too much");
    }
    const text = decoder.decode(bytes, { stream: true });
    if (text !== "") self.postMessage({ text, error });
  };
};

// The files that the cells see: the modules they use, and no other.
const files = new Map();

// The compiler says what a cell that uses a module by URL needs, and is
// fetched for the first that does.
let compiled;
const compiler = () => compiled ??= fetched("tsugi.wasm.gz");

const take = async () => {
  cell = cells.shift();
  written = 0;
  start = performance.now();
  try {
    files.set("main.tsugi", new TextEncoder().encode(cell.source));
    await addModules(files, { compiler, runAsync, memoryHost });
    files.delete("main.tsugi");
  } catch (e) {
    self.postMessage({
      failed: e.words ?? "The program could not be fetched: {0}.",
      given: e.given ?? [String(e?.message ?? e)],
    });
    await new Promise(() => {}); // the page ends this worker
  }
  return cell.source;
};

const given = {
  next: () =>
    cells.length > 0
      ? take()
      : new Promise((resolve) => wake = () => resolve(take())),
  fresh: () => cell.fresh,
  answer: (ok, text) =>
    self.postMessage({
      answer: { ok: Boolean(ok), text, ms: performance.now() - start },
    }),
};

self.onmessage = ({ data }) => {
  if (data.kernel) {
    runAsync(
      data.kernel,
      memoryHost({
        files,
        write: to(false),
        error: to(true),
        load: () => Promise.resolve(given),
      }),
    ).then(
      () => failed("The notebook's program ended."),
      (e) => {
        if (written <= MOST) failed(String(e?.message ?? e));
      },
    );
    return;
  }
  cells.push(data);
  const go = wake;
  wake = undefined;
  go?.();
};
