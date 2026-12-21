// The languages of the site. English is first, and the others are made from
// it: the words of each are in src/, in the directory its `base` names. A
// language is added by an entry here, and that directory.
//
// `code` is what HTML calls it, and `locale` what Open Graph does. `reviewed`
// is whether somebody whose language it is has read it through: until then
// each page says so. `dir` is "rtl" for one read from right to left, and left
// out for the rest. `lost` is what 404.html says in it, with the link in [].
export const languages = [
  {
    code: "en",
    base: "",
    name: "English",
    locale: "en_US",
    reviewed: true,
  },
  {
    code: "ja",
    base: "/ja",
    name: "日本語",
    locale: "ja_JP",
    reviewed: true,
    lost:
      "お探しのページは見つかりませんでした。[日本語のトップページ]からどうぞ。",
  },
  {
    code: "zh-Hans",
    base: "/zh-hans",
    name: "简体中文",
    locale: "zh_CN",
    reviewed: false,
    lost: "找不到这个页面。请从[简体中文首页]重新开始。",
  },
  {
    code: "zh-Hant",
    base: "/zh-hant",
    name: "繁體中文",
    locale: "zh_TW",
    reviewed: false,
    lost: "找不到這個頁面。請從[繁體中文首頁]重新開始。",
  },
  {
    code: "ko",
    base: "/ko",
    name: "한국어",
    locale: "ko_KR",
    reviewed: false,
    lost:
      "페이지를 찾을 수 없습니다. [한국어 첫 페이지]에서 다시 시작해 주세요.",
  },
  {
    code: "es",
    base: "/es",
    name: "Español",
    locale: "es_ES",
    reviewed: false,
    lost:
      "No hemos encontrado esta página. Vuelve a empezar desde la [portada en español].",
  },
  {
    code: "pt-BR",
    base: "/pt-br",
    name: "Português (Brasil)",
    locale: "pt_BR",
    reviewed: false,
    lost:
      "Não encontramos esta página. Recomece pela [página inicial em português].",
  },
  {
    code: "fr",
    base: "/fr",
    name: "Français",
    locale: "fr_FR",
    reviewed: false,
    lost:
      "Cette page est introuvable. Repartez de la [page d’accueil en français].",
  },
  {
    code: "ar",
    base: "/ar",
    name: "العربية",
    locale: "ar_AR",
    dir: "rtl",
    reviewed: false,
    lost: "لم نجد هذه الصفحة. ابدأ من جديد من [الصفحة الأولى بالعربية].",
  },
];
