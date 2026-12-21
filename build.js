// Makes the site in _site/ from src/ and a checkout of tsugi:
//
//   deno run -A build.js [CHECKOUT]     ../tsugi unless it says
//
// From the checkout come the tour, documents/tour.md, a page for each of its
// chapters; the compiler; the host that runs a program; and the pictures.
// The second tour, on Bytes and Text, is src/bytes-and-text.md, made into
// pages as the first is. The pages in another of src/languages.js are under
// its own directory, /ja/, at the addresses that the English ones have, and
// their words are in the same one of src/.
import { blocks, escapeHtml, html, inline, slug } from "./lib/markdown.js";
import { paired } from "./lib/pair.js";
import { pieces } from "./src/highlight.js";
import { languages } from "./src/languages.js";
import { speaker } from "./src/words.js";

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
// The release of tsugi the site is made from, under the mark of the
// front page: `v0.4.0`, its tag, or the first digits of a commit.
function version(ref) {
  const tag = /^v\d/.test(ref);
  const href = tag ? `${REPO}/releases/tag/${ref}` : `${REPO}/tree/${ref}`;
  return `<p class="version"><a href="${href}">tsugi ${
    tag ? ref : ref.slice(0, 7)
  }</a></p>`;
}

function figure({ name, code, expected, given = {}, runs, wide }, t) {
  const field = given.args === undefined ? "" : `
<label>${t("Arguments")} <input class="args" type="text" value="${
    escapeHtml(given.args)
  }" spellcheck="false" autocapitalize="off" autocorrect="off"></label>`;
  const input = given.input === undefined ? "" : `
<label>${
    t("Standard input")
  } <textarea class="input" rows="2" spellcheck="false">${
    escapeHtml(given.input)
  }</textarea></label>`;
  return `<figure class="joint${wide ? " wide" : ""}">
<div class="code"><figcaption>${escapeHtml(name)}` +
    `<button class="reset" type="button" hidden>${
      t("Reset")
    }</button></figcaption>
<pre class="program" data-name="${escapeHtml(name)}"><code>${
      colored(code, "tsugi")
    }\n</code></pre></div>` + (!runs ? "" : `
<div class="output">${field}${input}
<button class="run" type="button" hidden>${t("Run")}</button>
<pre tabindex="0" aria-label="${t("Output")}">${
      escapeHtml(expected ?? "")
    }</pre>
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

const render = (b, link, t) =>
  b.kind === "program"
    ? figure(b, t)
    : b.kind === "code"
    ? snippet(b)
    : html(b, link);

// The chapters of a tour: { name, slug, blocks }.
function chapters(all) {
  const out = [];
  for (const b of all) {
    if (b.kind === "heading" && b.level === 2) {
      out.push({ name: b.text, slug: b.id ?? slug(b.text), blocks: [] });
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
// their programs, for check.js. Each of `others` is a language, with the
// words of all three in it.
export function site({ tour, lessons, front }, ref, others) {
  return [
    ...pagesIn(
      languages[0],
      blocks(tour),
      blocks(lessons),
      blocks(front),
      ref,
    ),
    ...others.flatMap((of) =>
      pagesIn(
        of,
        paired(of.tour, tour, `src${of.base}/tour.md`),
        paired(of.lessons, lessons, `src${of.base}/bytes-and-text.md`),
        paired(of.front, front, `src${of.base}/front.md`),
        ref,
      )
    ),
  ];
}

function pagesIn(lang, tour, lessons, front, ref) {
  const { base } = lang;
  const t = speaker(lang.words);
  // An address as it is written in a page. `places` is what each #name of
  // the tour that the page is of stands on.
  const linkIn = (places) => (to) => {
    if (to.startsWith("/")) {
      if (!there.has(to)) throw new Error("no page called " + to);
      return base + to;
    }
    if (/^https?:/.test(to)) return to;
    if (to.startsWith("#")) {
      const at = places.get(to.slice(1));
      if (!at) throw new Error("no place in the tour called " + to);
      return at;
    }
    const path = new URL(to, "http://x/documents/");
    return `${REPO}/blob/${ref}${path.pathname}${path.hash}`;
  };
  // A tour under the address `at`: its chapters, and what is before them.
  const guided = (at, words) => {
    const all = chapters(words);
    const places = new Map();
    for (const c of all) {
      places.set(c.slug, `${base}${at}/${c.slug}/`);
      for (const b of c.blocks) {
        if (b.kind === "heading") {
          const id = b.id ?? slug(b.text);
          places.set(id, `${base}${at}/${c.slug}/#${id}`);
        }
      }
    }
    const first = words.findIndex((b) => b.kind === "heading" && b.level === 2);
    return {
      at,
      name: words.find((b) => b.kind === "heading").text,
      intro: words.slice(0, first).filter((b) => b.kind === "paragraph"),
      all,
      link: linkIn(places),
    };
  };
  const whole = guided("/tour", tour);
  const other = guided("/bytes-and-text", lessons);
  const there = new Set(["/notebook/"]);
  for (const { at, all } of [whole, other]) {
    for (const c of all) there.add(`${at}/${c.slug}/`);
  }
  const link = whole.link;
  const pages = [];

  // The front page.
  const f = gather(front);
  // Its parts: the peeves, where to learn it, and how to get it.
  const [peeves, learn, get] = f.flatMap((b, i) =>
    b.kind === "heading" && b.level === 2 ? [i] : []
  );
  const hero = f.slice(0, peeves);
  const list = [];
  for (const b of f.slice(peeves + 1, learn)) {
    if (b.kind === "heading") list.push([b]);
    else list[list.length - 1].push(b);
  }
  const contents = ({ at, all, link }, here) =>
    `<ol class="chapters">\n${
      all.map((c) =>
        `<li><a href="${base}${at}/${c.slug}/"${
          c.slug === here ? ' aria-current="page"' : ""
        }>${inline(c.name, link)}</a></li>`
      ).join("\n")
    }\n</ol>`;
  const program = hero.find((b) => b.kind === "program");
  pages.push({
    lang,
    path: base + "/",
    title: t("tsugi, a programming language"),
    about: t(
      "A statically typed, garbage-collected language with unions and pattern matching, compiled to WebAssembly. Try it in the page.",
    ),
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
<p class="go"><a class="first" href="${base}/tour/${whole.all[0].slug}/">${
      t("Take the tour")
    }</a>
<a href="${REPO}">${t("Get it on GitHub")}</a></p>
</div>
<div class="brand">
<img class="mark" src="/a/tsugi-icon.svg" alt="" width="240" height="240">
${version(ref)}
</div>
${figure({ ...program, wide: true }, t)}
</section>
<section class="peeves">
<h2 class="unseen">${t("What tsugi fixes")}</h2>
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
${ours.map((b) => figure(b, t)).join("\n")}
</article>`;
      }).join("\n")
    }
</section>
<section class="learn">
${f.slice(learn, get).map((b) => render(b, link, t)).join("\n")}
${contents(whole)}
<h3>${inline(other.name, link)}</h3>
${other.intro.map((b) => html(b, link)).join("\n")}
${contents(other)}
</section>
<section class="get">
${f.slice(get).map((b) => render(b, link, t)).join("\n")}
</section>
</main>`,
  });

  // A tour. Its title, what it is about and what it is called are said in
  // the words given.
  const chaptersOf = (guide, title, about, label, summary, next) => {
    const { at, all, link } = guide;
    // The chapters, and the way to the other tour.
    const list = (here) =>
      `<div class="contents">${contents(guide, here)}
<p><a href="${base}${next.at}/${
        next.all[0].slug
      }/">${next.words}</a></p></div>`;
    all.forEach((c, i) => {
      const [before, after] = [all[i - 1], all[i + 1]];
      const name = c.name.replace(/`/g, "");
      pages.push({
        lang,
        path: `${base}${at}/${c.slug}/`,
        title: title(name),
        about: about(name),
        programs: c.blocks.filter((b) => b.kind === "program"),
        body: `<div class="tour">
<nav aria-label="${label}"><details><summary>${
          summary(inline(c.name, link))
        }</summary>
${list(c.slug)}
</details>
${list(c.slug)}</nav>
<main>
<h1>${inline(c.name, link)}</h1>
${c.blocks.map((b) => render(b, link, t)).join("\n")}
<nav class="pager" aria-label="${t("Chapters")}">${
          before
            ? `<a rel="prev" href="${base}${at}/${before.slug}/"><span>${
              t("Before")
            }</span> ${inline(before.name, link)}</a>`
            : "<span></span>"
        }${
          after
            ? `<a rel="next" href="${base}${at}/${after.slug}/"><span>${
              t("Next")
            }</span> ${inline(after.name, link)}</a>`
            : ""
        }</nav>
</main>
</div>`,
      });
    });
  };
  chaptersOf(
    whole,
    (name) => t("{0} · A tour of tsugi", name),
    (name) =>
      t(
        "{0}: a chapter of the tour of tsugi, whose examples run in the page.",
        name,
      ),
    t("The tour"),
    (name) => t("The tour: {0}", name),
    { ...other, words: t("Another tour: Bytes and Text") },
  );
  chaptersOf(
    other,
    (name) => t("{0} · Bytes and Text · tsugi", name),
    (name) =>
      t(
        "{0}: a lesson on the difference between bytes and text, whose examples run in the page.",
        name,
      ),
    t("Bytes and Text"),
    (name) => t("Bytes and Text: {0}", name),
    { ...whole, words: t("The tour of tsugi") },
  );
  pages.push({
    lang,
    path: base + "/notebook/",
    title: t("Notebook · tsugi"),
    about: t(
      "A notebook for tsugi, in the page: cells of code and of words, each of which sees the cells above it.",
    ),
    script: "notebook.js",
    programs: [],
    body: `<main class="notebook">
<div class="tools" role="toolbar" aria-label="${t("Notebook")}">
<button type="button" class="all">${t("Run all")}</button>
<button type="button" class="share">${t("Copy a link")}</button>
<button type="button" class="save">${t("Download")}</button>
<button type="button" class="open">${t("Open…")}</button>
<button type="button" class="new">${t("New")}</button>
<button type="button" class="over">${t("Start over")}</button>
<input type="file" accept=".md,.markdown,.tsugi,text/markdown,text/plain" hidden>
</div>
<p class="said" role="status"></p>
<div class="lent" hidden></div>
<div class="cells"></div>
<noscript><p>${
      t(
        "The notebook needs JavaScript. The {0} can be read without it.",
        `<a href="${base}/tour/hello/">${t("tour")}</a>`,
      )
    }</p></noscript>
</main>`,
  });
  return pages;
}

// A page of each language links to the same one in the others.
function whole(page, assets) {
  const { lang } = page;
  const t = speaker(lang.words);
  const { base } = lang;
  const path = page.path.slice(base.length);
  const tsugi = "<i>tsugi</i>";
  const lone = page.path.endsWith(".html"); // 404.html, the one for all
  return `<!DOCTYPE html>
<html lang="${lang.code}"${lang.dir ? ` dir="${lang.dir}"` : ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(page.title)}</title>
<meta name="description" content="${escapeHtml(page.about)}">
<meta property="og:title" content="${escapeHtml(page.title)}">
<meta property="og:description" content="${escapeHtml(page.about)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${lang.locale}">
<meta property="og:url" content="${SITE}${page.path}">
<meta property="og:image" content="${SITE}${assets}social.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${SITE}${page.path}">${
    lone ? "" : [...languages, { code: "x-default", base: "" }].map((l) => `
<link rel="alternate" hreflang="${l.code}" href="${SITE}${l.base}${path}">`)
      .join("")
  }
<link rel="icon" type="image/svg+xml" href="/a/tsugi-icon.svg">
<link rel="stylesheet" href="/a/style.css">${
    lang.words
      ? `
<link rel="modulepreload" href="/a/words.${lang.code}.js">`
      : ""
  }
<script type="module" src="/a/${page.script ?? "page.js"}"></script>
</head>
<body>
<header class="top">
<a class="name" href="${base}/"><img src="/a/tsugi-icon.svg" alt="" width="28" height="28">tsugi<b>.</b></a>
<nav aria-label="${t("Site")}"><a href="${base}/tour/hello/">${t("Tour")}</a>
<a href="${base}/notebook/">${t("Notebook")}</a>
<a href="${REPO}/tree/main/documents">${t("Documents")}</a>
<a href="${REPO}">GitHub</a></nav>
<details class="languages"><summary aria-label="${
    t("Language")
  }: ${lang.name}">${lang.name}</summary>
<ul>
${
    languages.map((l) =>
      `<li><a href="${l.base}${
        lone ? "/" : path
      }" lang="${l.code}" hreflang="${l.code}"${
        l.code === lang.code ? ' aria-current="true"' : ""
      }><bdi>${l.name}</bdi></a></li>`
    ).join("\n")
  }
</ul></details>
</header>
${page.body}
<footer>${
    lang.reviewed ? "" : `<p class="unread">${
      t(
        "No native reader has reviewed this translation yet. {0}",
        `<a href="https://github.com/tsugi-lang/tsugi-lang.github.io/issues">${
          t("Tell us what to mend.")
        }</a>`,
      )
    }</p>
`
  }<p>${
    t(
      "次 is read {0}, and means “next”. 継ぎ is read {0} too, and means “a join”.",
      tsugi,
    )
  }</p>
<p>${
    t(
      "tsugi is free software, under the {0}.",
      `<a href="${REPO}/blob/main/LICENSE">${t("MIT License")}</a>`,
    )
  }</p></footer>
</body>
</html>
`.replaceAll('"/a/', `"${assets}`);
}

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

// The modules of the checkout's modules/, a text for each name.
export const modules = (tsugi) =>
  Object.fromEntries(
    [...Deno.readDirSync(tsugi + "modules")].map((f) => f.name)
      .filter((name) => name.endsWith(".tsugi")).sort()
      .map((name) => [name, Deno.readTextFileSync(tsugi + "modules/" + name)]),
  );

// The words of the site in every language but English.
export const translations = () =>
  Promise.all(
    languages.slice(1).map(async (l) => {
      const at = (name) => new URL(`src${l.base}/${name}`, import.meta.url);
      const read = (name) => Deno.readTextFileSync(at(name));
      return {
        ...l,
        words: (await import(at("words.js").href)).default,
        tour: read("tour.md"),
        lessons: read("bytes-and-text.md"),
        front: read("front.md"),
        notebook: read("notebook.md"),
      };
    }),
  );

// The same in English, where the tour is the checkout's.
export const english = (tsugi) => {
  const read = (name) =>
    Deno.readTextFileSync(new URL("src/" + name, import.meta.url));
  return {
    tour: Deno.readTextFileSync(tsugi + "documents/tour.md"),
    lessons: read("bytes-and-text.md"),
    front: read("front.md"),
    notebook: read("notebook.md"),
  };
};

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
  const others = await translations();
  const pages = site(english(tsugi), ref, others);
  const files = new Map();
  for (
    const name of [
      "editor.js",
      "highlight.js",
      "kernel.js",
      "menu.js",
      "modules.js",
      "notebook.js",
      "page.js",
      "style.css",
      "words.js",
      "worker.js",
    ]
  ) files.set(name, Deno.readFileSync(here + "src/" + name));
  files.set(
    "modules.json",
    new TextEncoder().encode(JSON.stringify(modules(tsugi))),
  );
  files.set("markdown.js", Deno.readFileSync(here + "lib/markdown.js"));
  files.set("notebook.en.md", Deno.readFileSync(here + "src/notebook.md"));
  for (const { code, base } of others) {
    files.set(
      `notebook.${code}.md`,
      Deno.readFileSync(`${here}src${base}/notebook.md`),
    );
    files.set(
      `words.${code}.js`,
      Deno.readFileSync(`${here}src${base}/words.js`),
    );
  }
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
  for (const { base, words } of [languages[0], ...others]) {
    const t = speaker(words);
    for (
      const [at, first, name] of [
        ["/tour", "hello", t("The tour")],
        ["/bytes-and-text", "one-byte-one-letter", t("Bytes and Text")],
      ]
    ) {
      const url = `${base}${at}/${first}/`;
      Deno.writeTextFileSync(
        out + base + at + "/index.html",
        `<!DOCTYPE html><meta charset="utf-8"><title>${name}</title>` +
          `<meta http-equiv="refresh" content="0; url=${url}">` +
          `<a href="${url}">${name}</a>\n`,
      );
    }
  }
  Deno.writeTextFileSync(
    out + "/404.html",
    whole({
      lang: languages[0],
      path: "/404.html",
      title: "Not found · tsugi",
      about: "There is no such page.",
      body: `<main class="lost"><h1>There is no such page</h1>
<p>It may have moved. The <a href="/">front page</a> and the <a href="/tour/hello/">tour</a> are still here.</p>
${
        others.map((l) =>
          `<p lang="${l.code}"${l.dir ? ` dir="${l.dir}"` : ""}>${
            l.lost.replace(/\[(.*)\]/, `<a href="${l.base}/">$1</a>`)
          }</p>`
        ).join("\n")
      }</main>`,
    }, assets),
  );
  console.log(
    `${pages.length} pages, ${
      pages.flatMap((p) => p.programs).length
    } programs, assets ${hash}`,
  );
}
