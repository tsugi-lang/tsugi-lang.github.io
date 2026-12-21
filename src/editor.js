// What the pages with programs to edit share: the editor, and the fetching of
// a program for the browser to run.
import { pieces } from "./highlight.js";
import { t } from "./words.js";

export const here = (name) => new URL(name, import.meta.url);

// A program of the site, which is kept compressed, as a module.
export async function fetched(name) {
  const answer = await fetch(here(name));
  if (!answer.ok) throw new Error(t("the server says {0}", answer.status));
  let bytes = await answer.arrayBuffer();
  const head = new Uint8Array(bytes, 0, 2);
  // Some servers undo the gzip themselves.
  if (head[0] === 0x1f && head[1] === 0x8b) {
    bytes = await new Response(
      new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")),
    ).arrayBuffer();
  }
  return await WebAssembly.compile(bytes);
}

// What to say when that fails.
export const whyNot = (
  e,
  needs = "WebAssembly GC, as in Chrome 119, Firefox 120 and Safari 18.2",
) =>
  e instanceof WebAssembly.CompileError
    ? t("This browser is too old for this: it needs {0}, or later.", t(needs))
    : t("The program could not be fetched: {0}.", e.message);

// A time, kept from left to right among words that are not.
export const ms = (t) =>
  `\u2066${t < 10 ? t.toFixed(1) : Math.round(t)} ms\u2069`;

export function paint(code, source, lang) {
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
export function editor(pre, changed) {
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
