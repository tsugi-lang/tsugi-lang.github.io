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
| `src/page.js` | the editor, Run and Stop |
| `src/worker.js` | builds a program and runs it, away from the page |
| `src/highlight.js` | the colors of code, for the build and the editor |
| `build.js`, `lib/markdown.js` | makes the pages |
| `check.js` | runs the examples as a page does |
| `tsugi.ref` | the commit of tsugi that the published site is made from |

The tour is not here: it is
[`documents/tour.md`](https://github.com/dankogai/tsugi/blob/main/documents/tour.md)
of tsugi, a page for each chapter. A block of text right after a program is
what it prints. To publish a newer tour or compiler, put the commit in
`tsugi.ref`.

A push to `main` runs the examples, and publishes the site if all are right.

[MIT License](LICENSE).
