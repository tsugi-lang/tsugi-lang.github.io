# tsugi-lang.github.io

The site of [tsugi](https://github.com/dankogai/tsugi), a programming
language: <https://tsugi-lang.github.io>.

`public/` is the site. Each push to `main` publishes it, by
[`.github/workflows/pages.yml`](.github/workflows/pages.yml). To see it here:

```bash
python3 -m http.server -d public 8000   # then open http://localhost:8000/
```

It is a placeholder now. A tutorial whose programs can be edited and run in
the page, and a notebook, are to come.

[MIT License](LICENSE).
