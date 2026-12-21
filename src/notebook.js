// The notebook: cells of code and of words, kept as Markdown. A cell of code
// is a ```tsugi block, and a ```text block right after one is what it wrote.
//
// A name is declared once in a World, so a cell cannot simply be run again
// in the one it ran in. What has been run there is kept in `done`, and when
// that is no longer how the notebook begins, the cells are run again from
// the top in a new World, which takes a few milliseconds. So a cell sees the
// cells above it as they are now, and nothing else.
import { editor, fetched, here, ms, paint, whyNot } from "./editor.js";
import { blocks, html } from "./markdown.js";
import "./menu.js";
import { language, t } from "./words.js";

const MINE = "tsugi.notebook";
const main = document.querySelector(".notebook");
const list = main.querySelector(".cells");
const said = main.querySelector(".said");
const lent = main.querySelector(".lent");

const make = (tag, className, ...inside) => {
  const it = document.createElement(tag);
  if (className) it.className = className;
  it.append(...inside);
  return it;
};
const button = (words, what, className = "") => {
  const it = make("button", className, words);
  it.type = "button";
  it.addEventListener("click", what);
  return it;
};
const say = (text, bad = false, ...more) => {
  said.replaceChildren(text, ...more);
  said.classList.toggle("bad", bad);
};

// ---- The cells ----

let cells = [];
const programs = () => cells.filter((c) => c.kind === "code");

function changed() {
  for (const [k, c] of programs().entries()) {
    const now = done[k]?.cell === c && done[k].source === c.source;
    c.node.classList.toggle("stale", !now && c.wrote && !c.busy);
  }
  keep();
}

function codeCell(source = "", before = "") {
  const pre = make("pre", "program", make("code"));
  pre.dataset.name = t("Code");
  paint(pre.firstChild, source);
  const run = button(
    t("Run"),
    () => cell.busy ? stop(t("Stopped.")) : want(cell),
  );
  run.className = "run";
  const out = make("pre");
  out.tabIndex = 0;
  out.setAttribute("aria-label", t("Output"));
  const took = make("p", "said");
  took.dataset.before = t("From before. "); // said where the cell is stale
  const caption = make("figcaption", "", make("span", "", "tsugi"));
  const figure = make(
    "figure",
    "joint",
    make("div", "code", caption, pre),
    make("div", "output", run, out, took),
  );
  const cell = {
    kind: "code",
    node: make("section", "cell", figure),
    busy: false,
    wrote: false,
    get source() {
      return edit.text;
    },
    focus: () => edit.area.focus(),
    // What it wrote, as text.
    get output() {
      return out.textContent.replace(/\n$/, "");
    },
    get midLine() {
      return /[^\n]$/.test(out.textContent);
    },
    write(text, what) {
      const last = out.lastChild;
      if (last?.className === what) last.append(text);
      else out.append(make("span", what, text));
    },
    begin(words) {
      this.busy = true;
      run.textContent = t("Stop");
      figure.classList.add("running");
      this.node.classList.remove("stale");
      took.textContent = words;
    },
    clear() {
      out.replaceChildren();
    },
    end(words, bad = false) {
      this.busy = false;
      this.wrote = true;
      run.textContent = t("Run");
      figure.classList.remove("running");
      took.textContent = words;
      took.classList.toggle("bad", bad);
    },
  };
  if (before !== "") {
    cell.write(before, "");
    cell.wrote = true;
    cell.node.classList.add("stale");
  }
  const edit = editor(pre, changed);
  figure.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !(e.shiftKey || e.ctrlKey || e.metaKey)) return;
    if (e.target !== edit.area) return;
    e.preventDefault();
    e.stopPropagation();
    want(cell);
    if (e.shiftKey) {
      const all = programs();
      const next = all[all.indexOf(cell) + 1] ??
        insert(codeCell(), cells.indexOf(cell) + 1);
      next.focus();
    }
  }, true);
  caption.append(tools(cell));
  return cell;
}

// A link in a notebook may lead to a page, and nowhere else: a notebook may
// be a stranger's.
const safe = (to) => /^https?:\/\//.test(to) ? to : "#";

function wordsCell(source = "") {
  const shown = make("div", "words");
  const area = make("textarea", "words");
  area.setAttribute("aria-label", t("Words, in Markdown"));
  area.value = source;
  const edit = button(t("Edit"), () => cell.edit(area.hidden));
  const bar = make("div", "bar", edit);
  const cell = {
    kind: "words",
    node: make("section", "cell prose", bar, shown, area),
    get source() {
      return area.value;
    },
    focus: () => cell.edit(true),
    edit(on) {
      area.hidden = !on;
      shown.hidden = on;
      edit.textContent = on ? t("Done") : t("Edit");
      if (on) area.focus();
      else show();
    },
  };
  const show = () => {
    shown.innerHTML = blocks(area.value).map((b) => {
      if (b.kind !== "code") return html(b, safe);
      const code = make("code");
      paint(code, b.code, b.lang || "text");
      return make("div", "snippet", make("pre", "", code)).outerHTML;
    }).join("\n");
    if (area.value.trim() === "") {
      shown.append(make("p", "quiet", t("Nothing is written here yet.")));
    }
  };
  area.addEventListener("input", changed);
  area.addEventListener("keydown", (e) => {
    if (
      e.key === "Escape" ||
      (e.key === "Enter" && (e.shiftKey || e.ctrlKey || e.metaKey))
    ) {
      e.preventDefault();
      cell.edit(false);
      edit.focus();
    }
  });
  area.hidden = true;
  show();
  bar.append(tools(cell));
  return cell;
}

// Moving a cell and taking it out.
function tools(cell) {
  const move = (by) => {
    const at = cells.indexOf(cell), to = at + by;
    if (to < 0 || to >= cells.length) return;
    cells.splice(at, 1);
    cells.splice(to, 0, cell);
    place();
  };
  const remove = () => {
    if (cell.busy) stop(t("Stopped."));
    const at = cells.indexOf(cell);
    cells.splice(at, 1);
    place();
    const undo = button(t("Put it back"), () => {
      insert(cell, Math.min(at, cells.length));
      say("");
    }, "link");
    say(t("The cell is deleted. "), false, undo);
  };
  const named = (words, name, what) => {
    const it = button(words, what);
    it.setAttribute("aria-label", name);
    it.title = name;
    return it;
  };
  return make(
    "span",
    "tools",
    named("↑", t("Move the cell up"), () => move(-1)),
    named("↓", t("Move the cell down"), () => move(1)),
    named(t("Delete"), t("Delete the cell"), remove),
  );
}

// Puts the cells on the page in their order, and between them where to add.
function place() {
  const adder = (at) =>
    make(
      "div",
      "add",
      button(t("+ Code"), () => insert(codeCell(), at).focus()),
      button(t("+ Words"), () => insert(wordsCell(), at).focus()),
    );
  const focused = document.activeElement;
  list.replaceChildren(
    adder(0),
    ...cells.flatMap((c, k) => [c.node, adder(k + 1)]),
  );
  if (list.contains(focused)) focused.focus();
  changed();
}

function insert(cell, at) {
  cells.splice(at, 0, cell);
  place();
  return cell;
}

// ---- Running ----

let done = []; // what the World has been given: { cell, source }
let wanted = []; // the cells asked to run
let working = false;
let program; // kernel.wasm, as a module
let kernel; // the worker that runs it
let answered; // takes what the cell that is running gives at last

function stop(why, bad = false) {
  kernel?.terminate();
  kernel = undefined;
  done = [];
  wanted = [];
  answered?.({ stopped: why, bad });
}

function want(cell) {
  if (!wanted.includes(cell)) wanted.push(cell);
  work();
}

async function work() {
  if (working) return;
  working = true;
  while (wanted.length > 0) {
    const cell = wanted.shift();
    const all = programs();
    const last = all.indexOf(cell);
    if (last < 0) continue;
    const same = done.length <= last &&
      done.every((d, k) => d.cell === all[k] && d.source === all[k].source);
    let fresh = !same;
    for (let k = same ? done.length : 0; k <= last; k++) {
      if (!await run(all[k], fresh)) break;
      fresh = false;
    }
  }
  working = false;
  changed();
}

// Runs one cell, and says whether the World can go on to the next.
async function run(cell, fresh) {
  const source = cell.source;
  const answer = new Promise((resolve) => answered = resolve);
  cell.begin(program ? t("Running…") : t("Fetching what runs the cells…"));
  const waiting = [];
  const show = () => {
    for (const { text, error } of waiting.splice(0)) {
      cell.write(text, error ? "error" : "");
    }
  };
  try {
    program ??= await fetched("kernel.wasm.gz");
  } catch (e) {
    cell.clear();
    cell.end(
      whyNot(
        e,
        "WebAssembly exceptions, as in Chrome 137, Firefox 131 and Safari 18.4",
      ),
      true,
    );
    wanted = [];
    return false;
  }
  // It may have been stopped while that came.
  const early = await Promise.race([answer, undefined]);
  if (early) {
    cell.end(early.stopped, early.bad);
    return false;
  }
  if (!kernel) {
    kernel = new Worker(here("kernel.js"), { type: "module" });
    kernel.onerror = (e) => stop(e.message || t("The worker failed."), true);
    kernel.postMessage({ kernel: program });
  }
  let clean = false;
  const clear = () => {
    if (!clean) cell.clear();
    clean = true;
  };
  kernel.onmessage = ({ data }) => {
    if (data.failed) stop(t(data.failed, ...data.given ?? []), true);
    else if (data.answer) answered?.(data.answer);
    else if (waiting.push(data) === 1) {
      requestAnimationFrame(() => {
        clear();
        show();
      });
    }
  };
  if (fresh) done = [];
  kernel.postMessage({ source, fresh });
  const got = await answer;
  answered = undefined;
  clear();
  show();
  if (got.stopped) {
    cell.end(got.stopped, got.bad);
    return false;
  }
  if (got.text !== "") {
    if (cell.midLine) cell.write("\n", "");
    cell.write(got.text, got.ok ? "value" : "error");
  }
  cell.end(ms(got.ms));
  done.push({ cell, source });
  changed();
  return true;
}

// ---- As Markdown ----

// The cells of a notebook: { kind, source, output }.
function read(text) {
  const out = [];
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  let words = [];
  const flush = () => {
    const source = words.join("\n").trim();
    if (source !== "") out.push({ kind: "words", source });
    words = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const fence = lines[i].match(/^(`{3,})(\S*)\s*$/);
    if (!fence) {
      words.push(lines[i]);
      continue;
    }
    const inside = [];
    let end = i + 1;
    while (end < lines.length && lines[end].trimEnd() !== fence[1]) {
      inside.push(lines[end++]);
    }
    const last = out[out.length - 1];
    if (fence[2] === "tsugi") {
      flush();
      out.push({ kind: "code", source: inside.join("\n"), output: "" });
    } else if (
      fence[2] === "text" && last?.kind === "code" && last.output === "" &&
      words.join("").trim() === ""
    ) last.output = inside.join("\n");
    else words.push(...lines.slice(i, end + 1));
    i = end;
  }
  flush();
  return out;
}

function markdown(outputs) {
  const fenced = (lang, text) => {
    const most = Math.max(2, ...(text.match(/`+/g) ?? []).map((s) => s.length));
    const ticks = "`".repeat(most + 1);
    return `${ticks}${lang}\n${text}\n${ticks}`;
  };
  return cells.flatMap((c) =>
    c.kind === "words"
      ? c.source.trim() === "" ? [] : [c.source.trim()]
      : outputs && c.output !== ""
      ? [fenced("tsugi", c.source), fenced("text", c.output)]
      : [fenced("tsugi", c.source)]
  ).join("\n\n") + "\n";
}

function show(text) {
  if (working) stop(t("Stopped."));
  done = [];
  cells = read(text).map((c) =>
    c.kind === "words" ? wordsCell(c.source) : codeCell(c.source, c.output)
  );
  if (cells.length === 0) cells = [codeCell()];
  place();
}

// ---- Keeping, sharing and opening ----

let borrowed = false; // whether the notebook came by a link
let untouched; // the cells of the first notebook, when it is that
let timer;
function keep() {
  if (borrowed) return;
  clearTimeout(timer);
  timer = setTimeout(keepNow, 300);
}
function keepNow() {
  clearTimeout(timer);
  if (borrowed) return;
  try {
    // One whose cells are as they first were is not kept, run or not:
    // another time it may be another, or in another language.
    if (markdown(false) === untouched) localStorage.removeItem(MINE);
    else localStorage.setItem(MINE, markdown(true));
  } catch {
    say(t("This browser keeps nothing here: download the notebook."), true);
  }
}
addEventListener("pagehide", keepNow);

const through = async (bytes, stream) =>
  new Uint8Array(
    await new Response(new Blob([bytes]).stream().pipeThrough(stream))
      .arrayBuffer(),
  );
async function packed(text) {
  const bytes = await through(
    new TextEncoder().encode(text),
    new CompressionStream("gzip"),
  );
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}
async function unpacked(s) {
  const raw = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(
    await through(bytes, new DecompressionStream("gzip")),
  );
}

const mine = () => {
  try {
    return localStorage.getItem(MINE);
  } catch {
    return null;
  }
};

async function begin() {
  const link = location.hash.match(/^#n=([\w-]+)$/);
  if (link) {
    try {
      const text = await unpacked(link[1]);
      borrowed = true;
      show(text);
      lent.replaceChildren(
        t(
          "This notebook came by a link, and nothing in it has run. Your own is as you left it. ",
        ),
        button(t("Keep this one instead of mine"), () => {
          borrowed = false;
          keepNow();
          leave();
          say(t("It is yours now."));
        }, "link"),
        " ",
        button(t("Go to mine"), async () => {
          borrowed = false;
          leave();
          await begin();
        }, "link"),
      );
      lent.hidden = false;
      return;
    } catch {
      say(t("The link is broken, so here is your own notebook."), true);
    }
  }
  borrowed = false;
  lent.hidden = true;
  const kept = mine();
  if (kept !== null && !await stale(kept)) show(kept);
  else showFirst(await first());
}
// The notebook that a visitor begins with.
const first = async (lang = language) => {
  const answer = await fetch(here(`notebook.${lang}.md`));
  if (!answer.ok) throw new Error(`${answer.status}`);
  return await answer.text();
};
// Whether a notebook is a first one of before, run or not, and so nothing of
// the visitor's own: until 2026-12-21 one that had been run was kept.
const BEFORE = ["e8ebf41224", "17cf9b9234", "1ffdb9b96c", "43ce635200"];
async function stale(text) {
  const all = JSON.stringify(read(text).map((c) => [c.kind, c.source.trim()]));
  try {
    const hash = new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(all)),
    );
    return BEFORE.includes(
      [...hash].slice(0, 5).map((b) => b.toString(16).padStart(2, "0"))
        .join(""),
    );
  } catch {
    return false; // it is kept, to be safe
  }
}
function showFirst(text) {
  show(text);
  untouched = markdown(false);
}
function leave() {
  history.replaceState(null, "", location.pathname);
  lent.hidden = true;
}

const on = (name, what) =>
  main.querySelector(`.tools .${name}`).addEventListener("click", what);
on("all", () => {
  const all = programs();
  if (all.length > 0) want(all[all.length - 1]);
});
on("share", async () => {
  const url = `${location.origin}${location.pathname}#n=${await packed(
    markdown(false),
  )}`;
  try {
    await navigator.clipboard.writeText(url);
    say(t("The link is copied. The notebook is in the link itself."));
  } catch {
    const field = make("input");
    field.value = url;
    field.readOnly = true;
    field.setAttribute("aria-label", t("The link"));
    say(t("Copy this link: "), false, field);
    field.select();
  }
});
on("save", () => {
  const title = cells.map((c) => c.source.match(/^# (.+)$/m)?.[1]).find(
    Boolean,
  );
  const a = make("a");
  a.href = URL.createObjectURL(
    new Blob([markdown(true)], { type: "text/markdown" }),
  );
  a.download = (title ?? "notebook").toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") + ".md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
// Asks before the visitor's own notebook is replaced, which it is too when
// the one on the page came by a link.
const replace = () =>
  (borrowed && mine() === null) ||
  confirm(
    borrowed
      ? t("This takes the place of your own notebook, not only of this one.")
      : t("This takes the place of the notebook you have here."),
  );
const file = main.querySelector("input[type=file]");
on("open", () => file.click());
file.addEventListener("change", async () => {
  const chosen = file.files[0];
  file.value = "";
  if (!chosen || !replace()) return;
  const text = await chosen.text();
  borrowed = false;
  leave();
  show(
    chosen.name.endsWith(".tsugi")
      ? "```tsugi\n" + text.trimEnd() + "\n```\n"
      : text,
  );
  say(t("{0} is open.", chosen.name));
});
on("new", () => {
  if (!replace()) return;
  borrowed = false;
  leave();
  show("");
  cells[0].focus();
});
on("over", async () => {
  let text;
  try {
    text = await first();
  } catch {
    say(
      t("The first notebook could not be fetched, so nothing changed."),
      true,
    );
    return;
  }
  if (!replace()) return;
  borrowed = false;
  leave();
  showFirst(text);
  say(t("This is the notebook as it first was."));
});
addEventListener("hashchange", begin);
await begin();
