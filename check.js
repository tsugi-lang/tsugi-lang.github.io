// Runs every program of the site as a page would, and compares what it
// prints with what the page says:
//
//   deno run -A check.js [CHECKOUT]     ../tsugi unless it says
import { japanese, kernel, site } from "./build.js";
import { blocks } from "./lib/markdown.js";
import { known } from "./src/words.js";

const here = new URL(".", import.meta.url).pathname;
const tsugi = (Deno.args[0] ?? here + "../tsugi").replace(/\/?$/, "/");
const { buildAsync, memoryHost, runAsync } = await import(
  new URL("file://" + await Deno.realPath(tsugi + "host/tsugi.js")).href
);
const compiler = await WebAssembly.compile(
  Deno.readFileSync(tsugi + "bootstrap/tsugi.wasm"),
);
const pages = site(
  Deno.readTextFileSync(tsugi + "documents/tour.md"),
  Deno.readTextFileSync(here + "src/front.md"),
  "main",
  japanese(),
);
const encoder = new TextEncoder();
let bad = 0, ran = 0, unsaid = 0;

// What the pages say is all there in Japanese.
const asking =
  /\b(?:t|failed|whyNot)\(\s*(?:[^"()]*[?,]\s*)?("(?:[^"\\]|\\.)*")(?:\s*:\s*("(?:[^"\\]|\\.)*"))?/g;
for (
  const name of [
    "build.js",
    ...["page", "editor", "notebook", "worker", "kernel"]
      .map((n) => `src/${n}.js`),
  ]
) {
  for (
    const [, ...asked] of Deno.readTextFileSync(here + name).matchAll(asking)
  ) {
    for (const words of asked.filter(Boolean).map((w) => JSON.parse(w))) {
      if (known(words)) continue;
      bad++;
      console.log(`FAIL ${name}: not in Japanese: ${words}`);
    }
  }
}

// The build sees that the tour in Japanese has the headings and the code of
// the English one, but not whether its words still say the same.
const ref = Deno.readTextFileSync(here + "tsugi.ref").trim();
const of = japanese().tour.match(/^<!-- .* of tsugi (\S+) -->/)?.[1];
if (of !== ref) {
  console.log(
    `NOTE src/ja/tour.md is of tsugi ${of}, and the site of ${ref}: see what changed in documents/tour.md`,
  );
}

const once = new Set(); // what has run: most programs are the same in both
for (const page of pages) {
  const left = page.body.replace(/<(pre|code)\b[\s\S]*?<\/\1>/g, "")
    .match(/\]\(|\*\*|```|^\|.*/m);
  if (left) {
    bad++;
    console.log(`FAIL ${page.path}: Markdown is left: ${left[0]}`);
  }
  const others = page.programs.filter((p) => !p.runs);
  for (const p of page.programs.filter((p) => p.runs)) {
    const all = JSON.stringify([p, others.map((o) => o.code)]);
    if (once.has(all)) continue;
    once.add(all);
    let said = "", out = "";
    const write = (bytes) => {
      said += new TextDecoder().decode(bytes);
      out += new TextDecoder().decode(bytes);
    };
    const error = (bytes) => said += new TextDecoder().decode(bytes);
    const files = new Map(
      [...others, p].map((f) => [f.name, encoder.encode(f.code)]),
    );
    let status;
    const wasm = await buildAsync(
      compiler,
      "main.tsugi",
      memoryHost({ files, write, error }),
      true,
    );
    if (wasm) {
      status = await runAsync(
        wasm,
        memoryHost({
          files,
          write,
          error,
          args: ["main"],
          input: encoder.encode(p.given?.input ?? ""),
        }),
      );
    }
    ran++;
    const first = p.code.split("\n").find((l) => l.trim() !== "");
    if (p.expected === undefined) {
      unsaid++;
      if (!wasm) {
        bad++;
        console.log(`FAIL ${page.path} ${first}: ${said}`);
      } else {console.log(
          `     ${page.path} ${first}: status ${status}: ${said.trim()}`,
        );}
    } else if (![said, out].some((s) => s.trim() === p.expected.trim())) {
      bad++;
      console.log(`FAIL ${page.path} ${first}\n${said}`);
    }
  }
}

// The notebook that a visitor begins with, its cells run in turn by the
// program that runs them in the page. One of them is wrong on purpose.
const cellsOf = (text) =>
  blocks(text).filter((b) => b.kind === "code" && b.lang === "tsugi")
    .map((b) => b.code);
const notebooks = [
  cellsOf(Deno.readTextFileSync(here + "src/notebook.md")),
  cellsOf(japanese().notebook),
];
const WRONG = "fib(2.5)";
async function notebook(cells, fresh = () => false) {
  const answers = [];
  let at = -1, said = "";
  const write = (bytes) => said += new TextDecoder().decode(bytes);
  const wasm = await WebAssembly.compile(await kernel(tsugi));
  await new Promise((resolve, reject) => {
    const given = {
      next: () =>
        ++at < cells.length
          ? Promise.resolve(cells[at])
          : (resolve(), new Promise(() => {})),
      fresh: () => fresh(at),
      answer: (ok, text) => {
        answers.push({ ok: Boolean(ok), text, said });
        said = "";
      },
    };
    runAsync(
      wasm,
      memoryHost({ write, error: write, load: () => Promise.resolve(given) }),
    ).then(() => reject(new Error("the kernel ended")), reject);
  });
  return answers;
}
for (const cells of notebooks) {
  for (const [k, a] of (await notebook(cells)).entries()) {
    if (a.ok !== (cells[k].trim() !== WRONG)) {
      bad++;
      console.log(`FAIL notebook: ${cells[k]}\n${a.text}`);
    }
  }
}
// A new World, when it is asked for, has nothing of the one before.
const again = await notebook(
  ["let a = 1", "a", "let a = 2", "a", "let b = a", "say(b); b"],
  (k) => k === 2,
);
const got = again.map((a) => a.said + a.text).join("|");
if (got !== "|1||2||2\n2" || !again.every((a) => a.ok)) {
  bad++;
  console.log(`FAIL notebook: ${JSON.stringify(again)}`);
}

console.log(
  `${notebooks.flat().length} cells and ${ran} programs run, ${unsaid} with nothing to compare, ${bad} bad`,
);
Deno.exit(bad ? 1 : 0);
