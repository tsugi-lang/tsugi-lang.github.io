// Runs kernel.tsugi, away from the page. It is sent { kernel }, the compiled
// program, once, and then { source, fresh } for each cell, where `fresh` asks
// for a new World. It answers { text, error } for each thing a cell writes,
// and { answer: { ok, text, ms } } when the cell is done; or { failed: why },
// after which it is of no more use.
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

const take = () => {
  cell = cells.shift();
  written = 0;
  start = performance.now();
  return cell.source;
};

const given = {
  next: () =>
    cells.length > 0
      ? Promise.resolve(take())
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
