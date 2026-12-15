// Makes the examples of a page ones to edit and run. Each is a
// <figure class="joint"> that reads as it is without this: a program, and
// what it prints.
import { pieces } from "./highlight.js";

const here = (name) => new URL(name, import.meta.url);

// The compiler, fetched once, when an example is first touched or run.
let compiler;
const theCompiler = () =>
  compiler ??= (async () => {
    const answer = await fetch(here("tsugi.wasm.gz"));
    if (!answer.ok) throw new Error(`the server says ${answer.status}`);
    let bytes = await answer.arrayBuffer();
    const head = new Uint8Array(bytes, 0, 2);
    // Some servers undo the gzip themselves.
    if (head[0] === 0x1f && head[1] === 0x8b) {
      bytes = await new Response(
        new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),
      ).arrayBuffer();
    }
    return await WebAssembly.compile(bytes);
  })().catch((e) => {
    compiler = undefined;
    throw e;
  });

// The worker is kept from run to run, and ended to stop one.
let worker;
let running; // the example that is running, if one is

const ms = (t) => t < 10 ? `${t.toFixed(1)} ms` : `${Math.round(t)} ms`;

function paint(code, source, lang) {
  const parts = pieces(source, lang).map(([what, text]) => {
    if (what === "") return text;
    const span = document.createElement("span");
    span.className = what;
    span.textContent = text;
    return span;
  });
  // A last line that is empty is given room by what follows it.
  code.replaceChildren(...parts, "\n");
}

// The program in `pre` as one to edit: a textarea over the colored text.
function editor(pre, changed) {
  const code = pre.querySelector("code");
  const area = document.createElement("textarea");
  const first = code.textContent.replace(/\n$/, "");
  area.value = first;
  area.spellcheck = false;
  area.setAttribute("autocapitalize", "off");
  area.setAttribute("autocorrect", "off");
  area.setAttribute("autocomplete", "off");
  area.setAttribute("wrap", "off");
  area.setAttribute("aria-label", pre.dataset.name);
  code.setAttribute("aria-hidden", "true");
  pre.append(area);
  pre.classList.add("live");
  const write = (text) => document.execCommand("insertText", false, text);
  area.addEventListener("input", () => {
    paint(code, area.value);
    changed();
  });
  // A `}` that begins its line stands a step back from what it closes.
  area.addEventListener("beforeinput", (e) => {
    const at = area.selectionStart;
    if (
      e.data === "}" && at === area.selectionEnd &&
      /(^|\n) *[ ]{2}$/.test(area.value.slice(0, at))
    ) area.setSelectionRange(at - 2, at);
  });
  let leaving = false;
  area.addEventListener("keydown", (e) => {
    // Escape and then Tab leaves the editor, for who has no mouse.
    if (e.key === "Tab" && !e.shiftKey && !leaving) {
      e.preventDefault();
      write("  ");
    } else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
      if (e.isComposing) return;
      e.preventDefault();
      const before = area.value.slice(0, area.selectionStart);
      const line = before.slice(before.lastIndexOf("\n") + 1);
      write("\n" + line.match(/^ */)[0] + (/[{([]\s*$/.test(line) ? "  " : ""));
    }
    leaving = e.key === "Escape";
  });
  return {
    get text() {
      return area.value;
    },
    get changed() {
      return area.value !== first;
    },
    reset() {
      area.value = first;
      paint(code, first);
    },
    area,
  };
}

const sources = new Map(); // the editors of a page by the name of their file

function example(figure) {
  const pre = figure.querySelector("pre.program");
  const name = pre.dataset.name;
  const run = figure.querySelector("button.run");
  const reset = figure.querySelector("button.reset");
  const source = editor(pre, () => {
    reset.hidden = !source.changed;
  });
  reset.addEventListener("click", () => {
    source.reset();
    reset.hidden = true;
    source.area.focus();
  });
  source.area.addEventListener("focus", () => theCompiler().catch(() => {}), {
    once: true,
  });
  if (!run) {
    sources.set(name, source);
    return;
  }
  const output = figure.querySelector(".output pre");
  const said = figure.querySelector(".said");
  const say = (text, bad = false) => {
    said.textContent = text;
    said.classList.toggle("bad", bad);
  };
  const ended = () => {
    running = undefined;
    figure.classList.remove("running");
    run.textContent = "Run";
  };
  const stop = (why, bad) => {
    worker?.terminate();
    worker = undefined;
    say(why, bad);
    ended();
  };
  const start = async () => {
    running?.stop("Stopped.");
    const mine = running = { stop };
    figure.classList.add("running");
    run.textContent = "Stop";
    say("Fetching the compiler…");
    let module;
    try {
      module = await theCompiler();
    } catch (e) {
      if (running !== mine) return;
      const old = e instanceof WebAssembly.CompileError;
      say(
        old
          ? "This browser cannot run tsugi: it needs WebAssembly GC, as in " +
            "Chrome 119, Firefox 120 and Safari 18.2, or later."
          : `The compiler could not be fetched: ${e.message}.`,
        true,
      );
      ended();
      return;
    }
    if (running !== mine) return;
    say("Building…");
    let fresh = true;
    const waiting = [];
    // What is written is shown once a frame, however often it is written.
    const show = () => {
      if (fresh) output.replaceChildren();
      fresh = false;
      for (const { text, error } of waiting.splice(0)) {
        const last = output.lastChild;
        if (last && (last.className === "error") === error) {
          last.append(text);
        } else {
          const span = document.createElement("span");
          if (error) span.className = "error";
          span.append(text);
          output.append(span);
        }
      }
    };
    let built;
    worker ??= new Worker(here("worker.js"), { type: "module" });
    worker.onerror = (e) => {
      if (running === mine) stop(e.message || "The worker failed.", true);
    };
    worker.onmessage = ({ data }) => {
      if (running !== mine) return;
      if (data.text !== undefined) {
        if (waiting.push(data) === 1) requestAnimationFrame(show);
        return;
      }
      if (data.built) {
        built = data.built;
        say("Running…");
        return;
      }
      show();
      if (data.refused) say("It does not compile.", true);
      else if (data.failed) {
        stop(data.failed, true);
        return;
      } else {
        const { status } = data.done;
        say(
          `Built in ${ms(built.ms)}, ran in ${ms(data.done.ms)}` +
            (status === 0 ? "." : `, and ended with status ${status}.`),
          status !== 0,
        );
      }
      ended();
    };
    worker.postMessage({
      compiler: module,
      files: [
        ...[...sources].map(([name, { text }]) => [name, text]),
        ["main.tsugi", source.text],
      ],
      args: (figure.querySelector("input.args")?.value ?? "").split(/\s+/)
        .filter((a) => a !== ""),
      input: figure.querySelector("textarea.input")?.value ?? "",
    });
  };
  run.hidden = false;
  run.addEventListener("click", () => {
    if (figure.classList.contains("running")) stop("Stopped.");
    else start();
  });
  figure.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      start();
    }
  });
}

for (const figure of document.querySelectorAll("figure.joint")) example(figure);
