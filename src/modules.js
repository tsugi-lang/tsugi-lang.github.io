// The modules that a program in a page may use: those of tsugi's own
// modules/, which the build puts in modules.json beside this, and any other
// by its URL. A program finds both among its files, as it would in a shell.
const encoder = new TextEncoder();

// A module could not be fetched: `words` is why, for the page to say in its
// own language, and `given` what goes in them.
export class Unfetched extends Error {
  constructor(words, ...given) {
    super(words);
    this.words = words;
    this.given = given;
  }
}
const failed = (words, ...given) => {
  throw new Unfetched(words, ...given);
};

let ours; // what modules.json has, a text for each name, once it is fetched
const theirs = () =>
  ours ??= (async () => {
    const answer = await fetch(new URL("modules.json", import.meta.url));
    if (!answer.ok) throw new Error();
    return await answer.json();
  })().catch(() => {
    ours = undefined;
    failed("The modules of tsugi could not be fetched.");
  });

const kept = new Map(); // what was fetched, by its URL, for the next run

async function fetched(url, ask) {
  let answer;
  try {
    answer = await ask(url);
  } catch {
    failed(
      "{0} could not be fetched: its server cannot be reached, or does not let a page read it.",
      url,
    );
  }
  if (!answer.ok) {
    failed(
      "{0} could not be fetched: its server says {1}.",
      url,
      answer.status,
    );
  }
  return new Uint8Array(await answer.arrayBuffer());
}

// Puts among `files` the modules that main.tsugi, which is one of them, uses,
// and those that they use. A file that is there already stays as it is.
//   compiler     gives the compiler, as a WebAssembly.Module
//   runAsync, memoryHost   are those of tsugi.js
//   ask          is fetch, and `say` hears of each URL before it is asked for
//   ours         gives what modules.json has
export async function addModules(files, {
  compiler,
  runAsync,
  memoryHost,
  ask = (url) => fetch(url),
  say = () => {},
  ours = theirs,
}) {
  const decoder = new TextDecoder();
  const uses = (what) =>
    [...files.values()].some((bytes) => what.test(decoder.decode(bytes)));
  if (uses(/\bfrom\s*['"]\.\/modules\//)) {
    for (const [name, text] of Object.entries(await ours())) {
      const path = "modules/" + name;
      if (!files.has(path)) files.set(path, encoder.encode(text));
    }
  }
  if (!uses(/\bfrom\s*['"]https?:/)) return;
  while (true) {
    // A line for each that is missing: its URL and the file it is to be.
    let lines = "";
    const status = await runAsync(
      await compiler(),
      memoryHost({
        files,
        args: ["tsugi", "needs", "main.tsugi"],
        write: (bytes) => lines += new TextDecoder().decode(bytes),
      }),
    );
    // One that is not even tokens needs nothing: the build says what is wrong.
    const lacking = status !== 0 ? [] : lines.split("\n")
      .filter((l) => l !== "").map((l) => l.split(" "))
      .filter(([, to]) => !files.has(to));
    if (lacking.length === 0) return;
    await Promise.all(lacking.map(async ([url, to]) => {
      if (!kept.has(url)) {
        say(url);
        kept.set(url, await fetched(url, ask));
      }
      files.set(to, kept.get(url));
    }));
  }
}
