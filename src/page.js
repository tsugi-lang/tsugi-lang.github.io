// Makes the examples of a page ones to edit and run. Each is a
// <figure class="joint"> that reads as it is without this: a program, and
// what it prints.
import { editor, fetched, here, ms, whyNot } from "./editor.js";
import "./menu.js";
import { t } from "./words.js";

// The compiler, fetched once, when an example is first touched or run.
let compiler;
const theCompiler = () =>
  compiler ??= fetched("tsugi.wasm.gz").catch((e) => {
    compiler = undefined;
    throw e;
  });

// The worker is kept from run to run, and ended to stop one.
let worker;
let running; // the example that is running, if one is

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
    run.textContent = t("Run");
  };
  const stop = (why, bad) => {
    worker?.terminate();
    worker = undefined;
    say(why, bad);
    ended();
  };
  const start = async () => {
    running?.stop(t("Stopped."));
    const mine = running = { stop };
    figure.classList.add("running");
    run.textContent = t("Stop");
    say(t("Fetching the compiler…"));
    let module;
    try {
      module = await theCompiler();
    } catch (e) {
      if (running !== mine) return;
      say(whyNot(e), true);
      ended();
      return;
    }
    if (running !== mine) return;
    say(t("Building…"));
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
      if (running === mine) stop(e.message || t("The worker failed."), true);
    };
    worker.onmessage = ({ data }) => {
      if (running !== mine) return;
      if (data.text !== undefined) {
        if (waiting.push(data) === 1) requestAnimationFrame(show);
        return;
      }
      if (data.fetching) {
        say(t("Fetching {0}…", data.fetching));
        return;
      }
      if (data.built) {
        built = data.built;
        say(t("Running…"));
        return;
      }
      show();
      if (data.refused) say(t("It does not compile."), true);
      else if (data.failed) {
        stop(t(data.failed, ...data.given ?? []), true);
        return;
      } else {
        const { status } = data.done;
        say(
          t(
            status === 0
              ? "Built in {0}, ran in {1}."
              : "Built in {0}, ran in {1}, and ended with status {2}.",
            ms(built.ms),
            ms(data.done.ms),
            status,
          ),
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
    if (figure.classList.contains("running")) stop(t("Stopped."));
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
