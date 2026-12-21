# tsugi-lang.github.io

The site of [tsugi](https://github.com/dankogai/tsugi), a programming
language: <https://tsugi-lang.github.io>. Its examples are programs to change
and run in the page: the compiler, itself a WebAssembly module, runs in the
browser, and nothing is sent anywhere.

## Build it

With [Deno](https://deno.com), and a checkout of tsugi beside this one:

```bash
deno run -A check.js                     # run every example, and compare
deno run -A build.js                     # write _site/
python3 -m http.server -d _site 8000     # then open http://localhost:8000/
```

A checkout somewhere else is named after either script.

## What is where

| | |
| --- | --- |
| `src/front.md` | the words and the examples of the front page |
| `src/style.css` | how it looks |
| `src/page.js` | the examples: Run, Stop and Reset |
| `src/worker.js` | builds a program and runs it, away from the page |
| `src/modules.js` | finds the modules a program uses: those of tsugi's `modules/`, as `./modules/rational.tsugi`, and any by its URL |
| `src/editor.js` | the editor of both |
| `src/menu.js` | closes the list of languages |
| `src/notebook.js`, `src/notebook.md` | the notebook, and the one a visitor begins with |
| `src/kernel.tsugi`, `src/kernel.js` | runs the cells of a notebook: a program in tsugi that evaluates them in a [`World`](https://github.com/dankogai/tsugi/blob/main/documents/World.md), and the worker it runs in |
| `src/bytes-and-text.md` | the second tour, on the difference between bytes and text: a page for each of its chapters |
| `src/languages.js` | the languages of the site |
| `src/ja/`, `src/zh-hans/`, `src/zh-hant/`, `src/ko/`, `src/es/`, `src/pt-br/`, `src/fr/`, `src/ar/` | the words of the front page, the tours and the notebook in each, and in `words.js` those of the buttons and the notices |
| `src/words.js` | finds those of the page's language |
| `src/highlight.js` | the colors of code, for the build and the editor |
| `build.js`, `lib/markdown.js`, `lib/pair.js` | makes the pages |
| `check.js` | runs the examples as a page does |
| `tsugi.ref` | the release of tsugi that the published site is made from, by its tag |

The tour is not here: it is
[`documents/tour.md`](https://github.com/dankogai/tsugi/blob/main/documents/tour.md)
of tsugi, a page for each chapter. A block of text right after a program is
what it prints. To publish a newer tour or compiler, put the tag
of its release, or a commit, in `tsugi.ref`.

The pages in Japanese are under `/ja/`, at the addresses of the English ones,
and so with every other language. A file in `src/ja/` follows the English page
heading by heading and example by example, or the build fails. An empty block of
code there is the one that stands in the same place in English; one that is
written out may have comments of its own, and one marked `own`, as in
` ```tsugi own `, is another example altogether. The first line of
`src/ja/tour.md` says which release of the tour it was made from, and
`check.js` gives a note when the site is of another.

A language is added by an entry in `src/languages.js` and a directory with the
same five files as `src/ja/`. Its pages say that no native reader has reviewed
them, until the entry says `reviewed: true`.

A notebook is a Markdown file whose `tsugi` blocks are its cells. It is kept
in the browser, and a link to one has the whole of it after the `#`, which a
browser does not send.

A push to `main` runs the examples, and publishes the site if all are right.

[MIT License](LICENSE).
