// A page in another language is the words of the page in English said over
// again: the same headings, code, lists and tables in the same order, and as
// many paragraphs as it likes. `paired` gives its blocks with two things of
// the English page's: what is linked to by the name of a heading, so that a
// link is the same in both, and the code. An empty block of code is the one
// that stands there in English; one that is written out may differ from that
// in its comments and its title alone. But one marked `own`, "```tsugi own",
// is another in the place of the English one, for what is best told by an
// example of the reader's own language.
import { blocks, slug } from "./markdown.js";

const shape = (b) => b.kind + (b.level ?? "");
const frame = (all) =>
  all.filter((b) => b.kind !== "paragraph" && b.kind !== "comment");
const bare = (code) => code.replace(/[ \t]*(\/\/|#).*$/gm, "");

export function paired(words, english, name) {
  const all = blocks(words), ours = frame(all), theirs = frame(blocks(english));
  const wrong = (what) => {
    throw new Error(`${name} does not follow the English: ${what}`);
  };
  ours.forEach((b, i) => {
    const e = theirs[i];
    if (!e) wrong(`nothing there has its ${shape(b)} ${b.text ?? b.code}`);
    if (shape(b) !== shape(e)) {
      wrong(
        `${shape(b)} ${b.text ?? b.code ?? ""} stands for ${shape(e)} ${
          e.text ?? e.code ?? ""
        }`,
      );
    }
    if (b.kind === "heading") b.id = e.id ?? slug(e.text);
    if (b.kind !== "code" || /\bown\b/.test(b.info)) return;
    if (b.code === "") b.code = e.code;
    else if (bare(b.code) !== bare(e.code)) {
      wrong(`its code is another\n${b.code}`);
    }
    b.lang ||= e.lang;
    b.info ||= e.info;
  });
  if (ours.length < theirs.length) {
    const e = theirs[ours.length];
    wrong(`it ends before ${shape(e)} ${e.text ?? e.code ?? ""}`);
  }
  return all;
}
