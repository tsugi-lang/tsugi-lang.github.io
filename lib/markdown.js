// The Markdown that the documents of tsugi are written in, made into HTML:
// headings, paragraphs, lists, tables, quotes, fenced code, and inside a
// line `code`, [links](to), **strong** and *emphasis*. What it does not
// know it leaves as text, and check.js looks for what was left.

export const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// The name GitHub gives a heading to link to.
export const slug = (heading) =>
  heading.replace(/`/g, "").toLowerCase().replace(/[^\p{L}\p{N}\- ]/gu, "")
    .trim().replace(/ /g, "-");

// One line or paragraph; `link` gives the address to write for an address.
export function inline(text, link) {
  const kept = [];
  const keep = (html) => `\uE000${kept.push(html) - 1}\uE000`;
  const s = escapeHtml(
    text.replaceAll("\uE000", "").replace(
      /(`+)([\s\S]*?[^`])\1(?!`)/g,
      (_, _ticks, code) => {
        const bare = /^ .*\S.* $/s.test(code) ? code.slice(1, -1) : code;
        return keep(`<code>${escapeHtml(bare.replace(/\n/g, " "))}</code>`);
      },
    ),
  )
    .replace(
      /\[([^\]]+)\]\(([^)\s]+)\)/g,
      (_, words, to) => `<a href="${link(to)}">${words}</a>`,
    )
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*\s][^*]*)\*/g, "<em>$1</em>")
    // A line may end between 、 and `.name`, which a dot would forbid.
    .replace(/([、。])(?=\uE000)/g, "$1<wbr>");
  return s.replace(/\uE000(\d+)\uE000/g, (_, n) => kept[n]);
}

// The blocks of `text`, in order: { kind: "code", lang, info, code },
// { kind: "heading", level, text }, and "paragraph", "list", "table".
export function blocks(text) {
  const out = [];
  const lines = text.split("\n");
  let i = 0;
  const starts = /^(```|#{1,6} |- |\d+\. |\||<!--)/;
  while (i < lines.length) {
    const line = lines[i];
    const fence = line.match(/^```(\S*)\s*(.*)$/);
    const head = line.match(/^(#{1,6}) (.*)$/);
    if (line.trim() === "") {
      i++;
    } else if (fence) {
      const code = [];
      for (i++; i < lines.length && !lines[i].startsWith("```"); i++) {
        code.push(lines[i]);
      }
      i++;
      out.push({
        kind: "code",
        lang: fence[1],
        info: fence[2],
        code: code.join("\n"),
      });
    } else if (head) {
      out.push({ kind: "heading", level: head[1].length, text: head[2] });
      i++;
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = !line.startsWith("- ");
      const items = [];
      while (i < lines.length) {
        const item = lines[i].match(/^(?:- |\d+\. )(.*)$/);
        if (item) items.push(item[1]);
        else if (/^ {2,}\S/.test(lines[i])) {
          items.push(
            items.pop() + "\n" + lines[i].trim(),
          );
        } else break;
        i++;
      }
      out.push({ kind: "list", ordered, items });
    } else if (line.startsWith("|")) {
      const rows = [];
      for (; i < lines.length && lines[i].startsWith("|"); i++) {
        rows.push(
          lines[i].replace(/^\||\|\s*$/g, "").split(/(?<!\\)\|/)
            .map((cell) => cell.trim().replace(/\\\|/g, "|")),
        );
      }
      out.push({ kind: "table", head: rows[0], rows: rows.slice(2) });
    } else if (line.startsWith("<!--")) {
      const words = [line];
      while (!lines[i].includes("-->") && i + 1 < lines.length) {
        words.push(lines[++i]);
      }
      i++;
      out.push({ kind: "comment", text: words.join("\n").slice(4, -3).trim() });
    } else {
      const words = [line];
      for (
        i++;
        i < lines.length && lines[i].trim() !== "" && !starts.test(lines[i]);
        i++
      ) words.push(lines[i]);
      out.push({ kind: "paragraph", text: words.join("\n") });
    }
  }
  return out;
}

// The HTML of a block that is no code.
export function html(block, link) {
  const line = (s) => inline(s, link);
  switch (block.kind) {
    case "heading": {
      const h = `h${block.level}`;
      return `<${h} id="${block.id ?? slug(block.text)}">${
        line(block.text)
      }</${h}>`;
    }
    case "paragraph":
      return `<p>${line(block.text)}</p>`;
    case "list": {
      const l = block.ordered ? "ol" : "ul";
      const items = block.items.map((x) => `<li>${line(x)}</li>`).join("\n");
      return `<${l}>\n${items}\n</${l}>`;
    }
    case "table": {
      const row = (cells, c) =>
        `<tr>${cells.map((x) => `<${c}>${line(x)}</${c}>`).join("")}</tr>`;
      return `<div class="table"><table>\n<thead>${row(block.head, "th")}` +
        `</thead>\n<tbody>\n${
          block.rows.map((r) => row(r, "td")).join("\n")
        }\n</tbody></table></div>`;
    }
    case "comment":
      return "";
  }
  throw new Error("no HTML for " + block.kind);
}
