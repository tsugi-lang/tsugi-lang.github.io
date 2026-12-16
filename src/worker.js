// Builds a program and runs it, away from the page, so that one that never
// ends does not hold the page: the page stops it by ending this worker.
//
// It is sent { compiler, files, args, input }, the compiler as a
// WebAssembly.Module and the files as pairs of a name and its text, with
// main.tsugi among them. It answers { text, error } for each thing written,
// { fetching: url } for each module it fetches, { built: { ms, bytes } } and at
// last { done: { ms, status } }, or { refused: true } if the program does not
// compile, or { failed: why, given }, `given` being what goes in the words.
import { addModules, Unfetched } from "./modules.js";
import { buildAsync, memoryHost, runAsync } from "./tsugi.js";

// What a page can show, and more than a reader wants.
const MOST = 200_000;

self.onmessage = async ({ data }) => {
  const encoder = new TextEncoder();
  let written = 0;
  const to = (error) => {
    const decoder = new TextDecoder();
    return (bytes) => {
      written += bytes.length;
      if (written > MOST) {
        self.postMessage({ failed: "It wrote more than this page shows." });
        throw new Error("too much");
      }
      const text = decoder.decode(bytes, { stream: true });
      if (text !== "") self.postMessage({ text, error });
    };
  };
  const write = to(false), error = to(true);
  try {
    const files = new Map(
      data.files.map(([name, text]) => [name, encoder.encode(text)]),
    );
    await addModules(files, {
      compiler: () => data.compiler,
      runAsync,
      memoryHost,
      say: (url) => self.postMessage({ fetching: url }),
    });
    const start = performance.now();
    const wasm = await buildAsync(
      data.compiler,
      "main.tsugi",
      memoryHost({ files, write, error }),
      true,
    );
    if (wasm === undefined) {
      self.postMessage({ refused: true });
      return;
    }
    const built = performance.now();
    self.postMessage({ built: { ms: built - start, bytes: wasm.length } });
    const status = await runAsync(
      wasm,
      memoryHost({
        files,
        write,
        error,
        args: ["main", ...data.args],
        input: encoder.encode(data.input),
      }),
    );
    self.postMessage({ done: { ms: performance.now() - built, status } });
  } catch (e) {
    if (e instanceof Unfetched) {
      self.postMessage({ failed: e.words, given: e.given });
    } else if (written <= MOST) {
      self.postMessage({ failed: String(e?.message ?? e) });
    }
  }
};
