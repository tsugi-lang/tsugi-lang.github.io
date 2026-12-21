// What the pages say, in the language of the page: t("Run") is "Run" where
// that is English and "実行" where it is Japanese. Both the build and the
// scripts of a page ask here, by the English; check.js sees that nothing
// they ask for is missing. `{0}` and `{1}` stand for what is given after.
//
// The words of a language are a table in its own directory, src/ja/words.js,
// which the build puts beside this file as words.ja.js.
export const speaker = (table) => (words, ...given) =>
  (table?.[words] ?? words).replace(/\{(\d)\}/g, (_, n) => given[n]);

// For the scripts of a page, whose language is the page's own.
export const language = globalThis.document?.documentElement.lang ?? "en";
export const t = speaker(
  language === "en"
    ? undefined
    : (await import(`./words.${language}.js`)).default,
);
