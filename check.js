// Runs every program of the site as a page would, and compares what it
// prints with what the page says:
//
//   deno run -A check.js [CHECKOUT]     ../tsugi unless it says
//
// The programs take the most of it, so it runs copies of itself, given a
// share of them each: `check.js CHECKOUT 0/4` runs the first of four.
import { english, kernel, modules, site, translations } from "./build.js";
import { blocks } from "./lib/markdown.js";
import { addModules } from "./src/modules.js";

const here = new URL(".", import.meta.url).pathname;
const tsugi = (Deno.args[0] ?? here + "../tsugi").replace(/\/?$/, "/");
const { buildAsync, memoryHost, runAsync } = await import(
  new URL("file://" + await Deno.realPath(tsugi + "host/tsugi.js")).href
);
const compiler = await WebAssembly.compile(
  Deno.readFileSync(tsugi + "bootstrap/tsugi.wasm"),
);
const others = await translations();
const pages = site(english(tsugi), "main", others);
const encoder = new TextEncoder();
const [share, shares] = (Deno.args[1] ?? "").split("/").map(Number);
const whole = shares === undefined;
let bad = 0, ran = 0, unsaid = 0;

// What the pages say is all there in every language, with the same places
// for what is given, and no language has more.
const all = new Set();
const asking =
  /\b(?:t|failed|whyNot)\(\s*(?:[^"()]*[?,]\s*)?("(?:[^"\\]|\\.)*")(?:\s*:\s*("(?:[^"\\]|\\.)*"))?/g;
for (
  const name of [
    "build.js",
    ...["page", "editor", "notebook", "worker", "kernel", "modules"]
      .map((n) => `src/${n}.js`),
  ]
) {
  for (
    const [, ...asked] of Deno.readTextFileSync(here + name).matchAll(asking)
  ) {
    for (const words of asked.filter(Boolean)) all.add(JSON.parse(words));
  }
}
const holes = (words) => (words.match(/\{\d\}/g) ?? []).sort().join();
for (const { name, words } of whole ? others : []) {
  const wrong = (what, asked) => {
    bad++;
    console.log(`FAIL ${name}: ${what}: ${asked}`);
  };
  for (const asked of all) {
    if (!(asked in words)) wrong("not said", asked);
    else if (
      new Set(holes(asked).split(",")).symmetricDifference(
        new Set(holes(words[asked]).split(",")),
      ).size
    ) wrong("something given is not said", asked);
  }
  // The scripts pass a few on by a name, which `asking` does not see. So what
  // nobody asks for is let be, and what one language alone lacks is wrong.
  for (const asked of Object.keys(words)) {
    if (!others.every((o) => asked in o.words)) {
      wrong("another language lacks", asked);
    }
  }
}

// The build sees that a tour has the headings and the code of the English
// one, but not whether its words still say the same.
const ref = Deno.readTextFileSync(here + "tsugi.ref").trim();
for (const { base, tour } of whole ? others : []) {
  const of = tour.match(/^<!-- .* of tsugi (\S+) -->/)?.[1];
  if (of === ref) continue;
  console.log(
    `NOTE src${base}/tour.md is of tsugi ${of}, and the site of ${ref}: see what changed in documents/tour.md`,
  );
}

// What a program uses of modules, as a page finds it, but for the network:
// the modules of tsugi are the checkout's, also where this URL says.
const ours = modules(tsugi);
const AT = "https://example.com/tsugi/modules/";
const asked = [];
const ask = (url) => {
  asked.push(url);
  const text = url.startsWith(AT) ? ours[url.slice(AT.length)] : undefined;
  if (url.startsWith("https://nowhere.example/")) {
    return Promise.reject(new TypeError("Failed to fetch"));
  }
  return Promise.resolve(
    text === undefined ? new Response("", { status: 404 }) : new Response(text),
  );
};
const how = {
  compiler: () => compiler,
  runAsync,
  memoryHost,
  ask,
  ours: () => Promise.resolve(ours),
};

// The shares of the others begin here, and are told of at the end.
const most = Math.min(4, navigator.hardwareConcurrency);
const helpers = whole
  ? Array.from({ length: most }, (_, k) =>
    new Deno.Command(Deno.execPath(), {
      args: ["run", "-A", import.meta.filename, tsugi, `${k}/${most}`],
      stderr: "inherit",
    }).output())
  : [];

const once = new Set(); // what has run: most programs are the same in all
for (const page of pages) {
  const left = !whole
    ? null
    : page.body.replace(/<(pre|code)\b[\s\S]*?<\/\1>/g, "")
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
    if (whole || once.size % shares !== share) continue;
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
    await addModules(files, how);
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
if (!whole) {
  console.log(JSON.stringify({ bad, ran, unsaid }));
  Deno.exit();
}

// The notebook that a visitor begins with, its cells run in turn by the
// program that runs them in the page. One of them is wrong on purpose.
const cellsOf = (text) =>
  blocks(text).filter((b) => b.kind === "code" && b.lang === "tsugi")
    .map((b) => b.code);
const notebooks = [
  cellsOf(english(tsugi).notebook),
  ...others.map((o) => cellsOf(o.notebook)),
];
const WRONG = "fib(2.5)";
async function notebook(cells, fresh = () => false) {
  const answers = [], files = new Map();
  const cell = async (source) => {
    files.set("main.tsugi", encoder.encode(source));
    await addModules(files, how);
    files.delete("main.tsugi");
    return source;
  };
  let at = -1, said = "";
  const write = (bytes) => said += new TextDecoder().decode(bytes);
  const wasm = await WebAssembly.compile(await kernel(tsugi));
  await new Promise((resolve, reject) => {
    const given = {
      next: () =>
        ++at < cells.length
          ? cell(cells[at])
          : (resolve(), new Promise(() => {})),
      fresh: () => fresh(at),
      answer: (ok, text) => {
        answers.push({ ok: Boolean(ok), text, said });
        said = "";
      },
    };
    runAsync(
      wasm,
      memoryHost({
        files,
        write,
        error: write,
        load: () => Promise.resolve(given),
      }),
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

// Programs and cells that use modules: tsugi's own, the same by URL, one that
// uses another, and those that are not there.
const right = (name, got, wanted) => {
  if (got === wanted) return;
  bad++;
  console.log(`FAIL ${name}: ${got}\n  and not ${wanted}`);
};
const built = async (code) => {
  const files = new Map([["main.tsugi", encoder.encode(code)]]);
  let said = "";
  const write = (bytes) => said += new TextDecoder().decode(bytes);
  try {
    await addModules(files, how);
  } catch (e) {
    return e.words.replace(/\{(\d)\}/g, (_, n) => e.given[n]);
  }
  const host = memoryHost({ files, write, error: write });
  const wasm = await buildAsync(compiler, "main.tsugi", host, true);
  if (wasm) await runAsync(wasm, host);
  return said.trim();
};
const names = Object.keys(ours);
right(
  "all of modules/",
  await built(
    names.map((n, i) => `use m${i} from './modules/${n}'\n`).join("") +
      "say(1)",
  ),
  "1",
);
for (const at of ["./modules/", AT]) {
  const use = `use { BigFloat } from '${at}bignum.tsugi'\n`;
  const root = "sqrt(BigFloat(2))";
  const two = "1.41421356237309504880168872420969807857";
  right(at, await built(use + `say(${root})`), two);
  const [cell] = await notebook([use + `say(${root})`]);
  right("notebook: " + at, (cell.said + cell.text).trim(), two);
}
right(
  "a module is fetched once",
  String(asked.filter((url) => url === AT + "rational.tsugi").length),
  "1",
);
right(
  "a module that is not there",
  await built(`use { a } from '${AT}none.tsugi'\nsay(a)`),
  AT + "none.tsugi could not be fetched: its server says 404.",
);
right(
  "a server that is not there",
  await built("use { a } from 'https://nowhere.example/a.tsugi'\nsay(a)"),
  "https://nowhere.example/a.tsugi could not be fetched: its server cannot be reached, or does not let a page read it.",
);
right(
  "a module of tsugi's that is none",
  await built("use { a } from './modules/none.tsugi'\nsay(a)"),
  "main.tsugi:1:16: error: cannot find module `none` at modules/none.tsugi",
);

for (const { success, stdout } of await Promise.all(helpers)) {
  const lines = new TextDecoder().decode(stdout).trimEnd().split("\n");
  const its = success ? JSON.parse(lines.pop()) : { bad: 1, ran: 0, unsaid: 0 };
  if (lines.length > 0) console.log(lines.join("\n"));
  bad += its.bad;
  ran += its.ran;
  unsaid += its.unsaid;
}
if (ran !== once.size) {
  bad++;
  console.log(`FAIL ${once.size} programs, and ${ran} run`);
}
console.log(
  `${notebooks.flat().length} cells and ${ran} programs run, ${unsaid} with nothing to compare, ${bad} bad`,
);
Deno.exit(bad ? 1 : 0);
