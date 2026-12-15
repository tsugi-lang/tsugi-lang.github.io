// Makes the site in _site/ from src/ and a checkout of tsugi:
//
//   deno run -A build.js [CHECKOUT]     ../tsugi unless it says
//
// From the checkout come the tour, documents/tour.md, a page for each of its
// chapters; the compiler; the host that runs a program; and the pictures.
import { blocks, escapeHtml, html, inline, slug } from "./lib/markdown.js";
import { pieces } from "./src/highlight.js";

const REPO = "https://github.com/dankogai/tsugi";
const SITE = "https://tsugi-lang.github.io";

// What the examples of a chapter are given to read, in their order.
const GIVEN = {
  input: [{ input: "a\nb\n", args: "" }],
  output: [{ args: "" }],
};

const colored = (code, lang) =>
  pieces(code, lang).map(([what, text]) =>
    what ? `<span class="${what}">${escapeHtml(text)}</span>` : escapeHtml(text)
  ).join("");

// A program and what it prints. `expected` is undefined where nobody says.
function figure({ name, code, expected, given = {}, runs, wide }) {
  const field = given.args === undefined ? "" : `
<label>Arguments <input class="args" type="text" value="${
    escapeHtml(given.args)
  }" spellcheck="false" autocapitalize="off" autocorrect="off"></label>`;
  const input = given.input === undefined ? "" : `
<label>Standard input <textarea class="input" rows="2" spellcheck="false">${
    escapeHtml(given.input)
  }</textarea></label>`;
  return `<figure class="joint${wide ? " wide" : ""}">
<div class="code"><figcaption>${escapeHtml(name)}` +
    `<button class="reset" type="button" hidden>Reset</button></figcaption>
<pre class="program" data-name="${escapeHtml(name)}"><code>${
      colored(code, "tsugi")
    }\n</code></pre></div>` + (!runs ? "" : `
<div class="output">${field}${input}
<button class="run" type="button" hidden>Run</button>
<pre tabindex="0" aria-label="Output">${escapeHtml(expected ?? "")}</pre>
<p class="said" role="status"></p></div>`) + `
</figure>`;
}

const snippet = ({ lang, info, code }) => {
  const title = info.match(/title="([^"]*)"/)?.[1];
  return `<div class="snippet">${
    title ? `<div class="title">${escapeHtml(title)}</div>` : ""
  }<pre><code>${
    lang === "text" || lang === "" ? escapeHtml(code) : colored(code, lang)
  }</code></pre></div>`;
};

// Puts each program among `all` with what follows it: a block of text right
// after a program is what it prints. A paragraph that is the name of a file
// and a colon names the program after it.
function gather(all, given = []) {
  const out = [];
  let count = 0;
  for (let i = 0; i < all.length; i++) {
    const b = all[i];
    const named = b.kind === "paragraph" &&
      b.text.match(/^`([\w/]+\.tsugi)`:$/);
    const code = named ? all[i + 1] : b;
    const program = code?.kind === "code" &&
      ["tsugi", "ts", "typescript"].includes(code.lang) &&
      // One that uses what is not here is only to read.
      !/ from '(https?:|[^']*\.js')/.test(code.code);
    if (!program) {
      out.push(b);
      continue;
    }
    if (named) i++;
    const after = all[i + 1];
    const printed = after?.kind === "code" && ["", "text"].includes(after.lang);
    if (printed) i++;
    const name = named ? named[1] : "main.tsugi";
    out.push({
      kind: "program",
      name,
      code: code.code,
      expected: printed ? after.code : undefined,
      runs: name === "main.tsugi",
      given: name === "main.tsugi" ? given[count++] : undefined,
    });
  }
  return out;
}

const render = (b, link) =>
  b.kind === "program"
    ? figure(b)
    : b.kind === "code"
    ? snippet(b)
    : html(b, link);

// The chapters of the tour: { name, slug, blocks }.
function chapters(tour) {
  const all = blocks(tour);
  const out = [];
  for (const b of all) {
    if (b.kind === "heading" && b.level === 2) {
      out.push({ name: b.text, slug: slug(b.text), blocks: [] });
    } else if (out.length > 0) {
      out[out.length - 1].blocks.push(
        b.kind === "heading" ? { ...b, level: b.level - 1 } : b,
      );
    }
  }
  for (const c of out) c.blocks = gather(c.blocks, GIVEN[c.slug]);
  return out;
}

// The site: its pages by path, each the HTML that stands in <main>, and
// their programs, for check.js.
export function site(tour, front, ref) {
  const all = chapters(tour);
  const places = new Map(); // what each #name of the tour is on
  for (const c of all) {
    places.set(c.slug, `/tour/${c.slug}/`);
    for (const b of c.blocks) {
      if (b.kind === "heading") {
        places.set(slug(b.text), `/tour/${c.slug}/#${slug(b.text)}`);
      }
    }
  }
  const link = (to) => {
    if (/^(https?:|\/)/.test(to)) return to;
    if (to.startsWith("#")) {
      const at = places.get(to.slice(1));
      if (!at) throw new Error("no place in the tour called " + to);
      return at;
    }
    const path = new URL(to, "http://x/documents/");
    return `${REPO}/blob/${ref}${path.pathname}${path.hash}`;
  };
  const pages = [];

  // The front page.
  const f = gather(blocks(front));
  const at = (name) => {
    const i = f.findIndex((b) => b.kind === "heading" && b.text === name);
    if (i < 0) throw new Error("front.md has no " + name);
    return i;
  };
  const [peeves, learn, get] = [
    at("The peeves"),
    at("Learn it here"),
    at("Run it on your machine"),
  ];
  const hero = f.slice(0, peeves);
  const list = [];
  for (const b of f.slice(peeves + 1, learn)) {
    if (b.kind === "heading") list.push([b]);
    else list[list.length - 1].push(b);
  }
  const contents = (here) =>
    `<ol class="chapters">\n${
      all.map((c) =>
        `<li><a href="/tour/${c.slug}/"${
          c.slug === here ? ' aria-current="page"' : ""
        }>${inline(c.name, link)}</a></li>`
      ).join("\n")
    }\n</ol>`;
  const program = hero.find((b) => b.kind === "program");
  pages.push({
    path: "/",
    title: "tsugi, a programming language",
    about:
      "A statically typed, garbage-collected language with unions and pattern matching, compiled to WebAssembly. Try it in the page.",
    programs: f.filter((b) => b.kind === "program"),
    body: `<main class="front">
<section class="hero">
<div class="words">
${html(hero[0], link)}
${
      hero.slice(1).filter((b) => b.kind === "paragraph").map((b) =>
        html(b, link)
      ).join("\n")
    }
<p class="go"><a class="first" href="/tour/${all[0].slug}/">Take the tour</a>
<a href="${REPO}">Get it on GitHub</a></p>
</div>
<img class="mark" src="/a/tsugi-icon.svg" alt="" width="240" height="240">
${figure({ ...program, wide: true })}
</section>
<section class="peeves">
<h2 class="unseen">What tsugi fixes</h2>
${
      list.map((part) => {
        const theirs = part.filter((b) => b.kind === "code");
        const ours = part.filter((b) => b.kind === "program");
        const words = part.filter((b) =>
          b.kind === "heading" || b.kind === "paragraph"
        );
        return `<article>
<div class="theirs">
${words.map((b) => html(b, link)).join("\n")}
${theirs.map(snippet).join("\n")}
</div>
${ours.map(figure).join("\n")}
</article>`;
      }).join("\n")
    }
</section>
<section class="learn">
${f.slice(learn, get).map((b) => render(b, link)).join("\n")}
${contents()}
</section>
<section class="get">
${f.slice(get).map((b) => render(b, link)).join("\n")}
</section>
</main>`,
  });

  // The tour.
  all.forEach((c, i) => {
    const [before, after] = [all[i - 1], all[i + 1]];
    pages.push({
      path: `/tour/${c.slug}/`,
      title: `${c.name.replace(/`/g, "")} · A tour of tsugi`,
      about: `${
        c.name.replace(/`/g, "")
      }: a chapter of the tour of tsugi, whose examples run in the page.`,
      programs: c.blocks.filter((b) => b.kind === "program"),
      body: `<div class="tour">
<nav aria-label="The tour"><details><summary>The tour: ${
        inline(c.name, link)
      }</summary>
${contents(c.slug)}
</details>
${contents(c.slug)}</nav>
<main>
<h1>${inline(c.name, link)}</h1>
${c.blocks.map((b) => render(b, link)).join("\n")}
<nav class="pager" aria-label="Chapters">${
        before
          ? `<a rel="prev" href="/tour/${before.slug}/"><span>Before</span> ${
            inline(before.name, link)
          }</a>`
          : "<span></span>"
      }${
        after
          ? `<a rel="next" href="/tour/${after.slug}/"><span>Next</span> ${
            inline(after.name, link)
          }</a>`
          : ""
      }</nav>
</main>
</div>`,
    });
  });
  pages.push({
    path: "/notebook/",
    title: "Notebook · tsugi",
    about:
      "A notebook for tsugi, in the page: cells of code and of words, each of which sees the cells above it.",
    script: "notebook.js",
    programs: [],
    body: `<main class="notebook">
<div class="tools" role="toolbar" aria-label="Notebook">
<button type="button" class="all">Run all</button>
<button type="button" class="share">Copy a link</button>
<button type="button" class="save">Download</button>
<button type="button" class="open">Open…</button>
<button type="button" class="new">New</button>
<button type="button" class="over">Start over</button>
<input type="file" accept=".md,.markdown,.tsugi,text/markdown,text/plain" hidden>
</div>
<p class="said" role="status"></p>
<div class="lent" hidden></div>
<div class="cells"></div>
<noscript><p>The notebook needs JavaScript. The <a href="/tour/hello/">tour</a> can be read without it.</p></noscript>
</main>`,
  });
  return pages;
}

const whole = (page, assets) =>
  `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(page.title)}</title>
<meta name="description" content="${escapeHtml(page.about)}">
<meta property="og:title" content="${escapeHtml(page.title)}">
<meta property="og:description" content="${escapeHtml(page.about)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${page.path}">
<meta property="og:image" content="${SITE}${assets}social.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${SITE}${page.path}">
<link rel="icon" type="image/svg+xml" href="/a/tsugi-icon.svg">
<link rel="stylesheet" href="/a/style.css">
<script type="module" src="/a/${page.script ?? "page.js"}"></script>
</head>
<body>
<header class="top">
<a class="name" href="/"><img src="/a/tsugi-icon.svg" alt="" width="28" height="28">tsugi<b>.</b></a>
<nav aria-label="Site"><a href="/tour/hello/">Tour</a>
<a href="/notebook/">Notebook</a>
<a href="${REPO}/tree/main/documents">Documents</a>
<a href="${REPO}">GitHub</a></nav>
</header>
${page.body}
<footer><p>次 is read <i>tsugi</i>, and means “next”. 継ぎ is read <i>tsugi</i> too, and means “a join”.</p>
<p>tsugi is free software, under the <a href="${REPO}/blob/main/LICENSE">MIT License</a>.</p></footer>
</body>
</html>
`.replaceAll('"/a/', `"${assets}`);

// The program that runs a notebook's cells, built by the checkout's compiler.
export async function kernel(tsugi) {
  const host = await import(
    new URL("file://" + await Deno.realPath(tsugi + "host/tsugi.js")).href
  );
  const source = Deno.readFileSync(
    new URL("src/kernel.tsugi", import.meta.url),
  );
  let said = "";
  const wasm = await host.buildAsync(
    await WebAssembly.compile(
      Deno.readFileSync(tsugi + "bootstrap/tsugi.wasm"),
    ),
    "kernel.tsugi",
    host.memoryHost({
      files: new Map([["kernel.tsugi", source]]),
      error: (bytes) => said += new TextDecoder().decode(bytes),
    }),
    true,
  );
  if (!wasm) throw new Error(said);
  return wasm;
}

async function gzip(bytes) {
  const stream = new Blob([bytes]).stream()
    .pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

if (import.meta.main) {
  const here = new URL(".", import.meta.url).pathname;
  const tsugi = (Deno.args[0] ?? here + "../tsugi").replace(/\/?$/, "/");
  const out = here + "_site";
  const ref = Deno.readTextFileSync(here + "tsugi.ref").trim();
  const pages = site(
    Deno.readTextFileSync(tsugi + "documents/tour.md"),
    Deno.readTextFileSync(here + "src/front.md"),
    ref,
  );
  const files = new Map();
  for (
    const name of [
      "editor.js",
      "highlight.js",
      "kernel.js",
      "notebook.js",
      "page.js",
      "style.css",
      "worker.js",
    ]
  ) files.set(name, Deno.readFileSync(here + "src/" + name));
  files.set("markdown.js", Deno.readFileSync(here + "lib/markdown.js"));
  files.set("notebook.md", Deno.readFileSync(here + "src/notebook.md"));
  files.set("social.png", Deno.readFileSync(here + "src/social.png"));
  files.set("tsugi.js", Deno.readFileSync(tsugi + "host/tsugi.js"));
  files.set(
    "tsugi-icon.svg",
    Deno.readFileSync(tsugi + "assets/tsugi-icon.svg"),
  );
  files.set(
    "tsugi.wasm.gz",
    await gzip(Deno.readFileSync(tsugi + "bootstrap/tsugi.wasm")),
  );
  files.set("kernel.wasm.gz", await gzip(await kernel(tsugi)));
  // They stand in a directory named by what they hold, so that a page never
  // has some of them new and some old.
  const held = new Uint8Array(
    await new Blob([...files].flat()).arrayBuffer(),
  );
  const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", held))]
    .slice(0, 5).map((b) => b.toString(16).padStart(2, "0")).join("");
  const assets = `/a/${hash}/`;
  try {
    Deno.removeSync(out, { recursive: true });
  } catch (e) {
    if (!(e instanceof Deno.errors.NotFound)) throw e;
  }
  Deno.mkdirSync(out + assets, { recursive: true });
  for (const [name, bytes] of files) {
    Deno.writeFileSync(out + assets + name, bytes);
  }
  for (const page of pages) {
    Deno.mkdirSync(out + page.path, { recursive: true });
    Deno.writeTextFileSync(
      out + page.path + "index.html",
      whole(page, assets),
    );
  }
  const first = pages[1].path;
  Deno.writeTextFileSync(
    out + "/tour/index.html",
    `<!DOCTYPE html><meta charset="utf-8"><title>A tour of tsugi</title>` +
      `<meta http-equiv="refresh" content="0; url=${first}">` +
      `<a href="${first}">The tour</a>\n`,
  );
  Deno.writeTextFileSync(
    out + "/404.html",
    whole({
      path: "/404.html",
      title: "Not found · tsugi",
      about: "There is no such page.",
      body: `<main class="lost"><h1>There is no such page</h1>
<p>It may have moved. The <a href="/">front page</a> and the <a href="${first}">tour</a> are still here.</p></main>`,
    }, assets),
  );
  console.log(
    `${pages.length} pages, ${
      pages.flatMap((p) => p.programs).length
    } programs, assets ${hash}`,
  );
}
