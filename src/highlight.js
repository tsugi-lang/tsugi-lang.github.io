// The colors of code: the pieces of `source`, each with what it is, one of
// "comment", "string", "number", "keyword", "type", "call" and "". The build
// uses it for the pages, and the editor as a program is typed.

const KEYWORDS = {
  tsugi:
    "let var if else for in while return struct union enum extend match use export import trait type typealias self true false nil async await break continue try",
  js:
    "const let var function return if else for of in new true false null undefined async await",
  python: "def return if else for in import from True False None print",
  go: "func var for range if else return map package import",
  rust: "fn let mut return if else for in match",
  swift: "let var func return if else for in true false nil",
  php: "function return if else for foreach as new echo true false null",
  java: "return new if else for int void class public static",
  c: "int return if else for while",
  bash: "",
};
const words = Object.fromEntries(
  Object.entries(KEYWORDS).map((
    [lang, all],
  ) => [lang, new Set(all.split(" "))]),
);
// After one of these a `/` divides; after any other keyword, and after
// anything that is no value, it begins a regular expression.
const VALUES = new Set(["self", "true", "false", "nil"]);

export function pieces(source, lang = "tsugi") {
  const known = words[lang] ?? words.js;
  const hash = lang === "python" || lang === "bash";
  const out = [];
  const add = (what, text) => {
    const last = out[out.length - 1];
    if (last && last[0] === what) last[1] += text;
    else if (text !== "") out.push([what, text]);
  };
  let i = 0;
  let value = false; // whether what came before is a value
  const take = (re) => {
    re.lastIndex = i;
    const m = re.exec(source);
    return m ? m[0] : null;
  };
  // Up to the `}` that closes a template's `${`, or to the end.
  const scan = (inside) => {
    let depth = 0;
    while (i < source.length) {
      const c = source[i];
      let s;
      if (inside && c === "}" && depth === 0) return;
      if ((s = take(hash ? /#.*/y : /\/\/.*/y))) {
        add("comment", s);
        i += s.length;
      } else if (c === "`" && lang !== "bash") {
        template();
        value = true;
      } else if (
        (s = lang === "tsugi"
          ? take(/('''|""")[\s\S]*?(?:\1|$(?![\s\S]))/y)
          : null) ||
        (s = take(/"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?/y))
      ) {
        add("string", s);
        i += s.length;
        value = true;
      } else if (
        lang === "tsugi" && c === "/" && !value &&
        (s = take(/\/(?:[^/\\[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/[a-z]*/y))
      ) {
        add("string", s);
        i += s.length;
        value = true;
      } else if ((s = take(/\d[\dA-Za-z_]*(?:\.\d[\dA-Za-z_]*)?/y))) {
        add("number", s);
        i += s.length;
        value = true;
      } else if ((s = take(/[\p{L}_$][\p{L}\p{M}\p{N}_]*/uy))) {
        const field = source[i - 1] === "." && source[i - 2] !== ".";
        i += s.length;
        // `recursive` is one only before what it says that of.
        const key = !field && (known.has(s) ||
          lang === "tsugi" && s === "recursive" &&
            take(/\s+(?:struct|union|typealias)\b/y) !== null);
        const call = take(/\s*\(/y) !== null;
        add(
          key ? "keyword" : /^\p{Lu}/u.test(s) ? "type" : call ? "call" : "",
          s,
        );
        value = !key || VALUES.has(s);
      } else if ((s = take(/\s+/y))) {
        add("", s);
        i += s.length;
      } else {
        if (c === "{") depth++;
        if (c === "}") depth--;
        add("", c);
        i++;
        value = c === ")" || c === "]" || c === "}" || c === "^";
      }
    }
  };
  const template = () => {
    add("string", "`");
    i++;
    while (i < source.length) {
      const s = take(/(?:[^`\\$]|\\[\s\S]|\$(?!\{))+/y);
      if (s) {
        add("string", s);
        i += s.length;
      } else if (source[i] === "`") {
        add("string", "`");
        i++;
        return;
      } else if (source.startsWith("${", i)) {
        add("", "${");
        i += 2;
        value = false;
        scan(true);
        if (i < source.length) {
          add("", "}");
          i++;
        }
      } else {
        add("string", source[i++]);
      }
    }
  };
  scan(false);
  return out;
}
