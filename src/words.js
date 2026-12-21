// What the pages say, in the language of the page: t("Run") is "Run" where
// that is English and "実行" where it is Japanese. Both the build and the
// scripts of a page ask here, by the English; check.js sees that nothing
// they ask for is missing. `{0}` and `{1}` stand for what is given after.
const JA = {
  // The examples
  "Run": "実行",
  "Stop": "停止",
  "Reset": "元に戻す",
  "Output": "出力",
  "Arguments": "引数",
  "Standard input": "標準入力",
  "Stopped.": "停止しました。",
  "Fetching the compiler…": "コンパイラーを取得しています…",
  "Fetching {0}…": "{0} を取得しています…",
  "The modules of tsugi could not be fetched.":
    "tsugi のモジュールを取得できませんでした。",
  "{0} could not be fetched: its server says {1}.":
    "{0} を取得できませんでした。サーバーの応答は {1} です。",
  "{0} could not be fetched: its server cannot be reached, or does not let a page read it.":
    "{0} を取得できませんでした。サーバーにつながらないか、ウェブページからの読み取りが許可されていません。",
  "Building…": "ビルドしています…",
  "Running…": "実行しています…",
  "It does not compile.": "コンパイルできません。",
  "Built in {0}, ran in {1}.": "ビルド {0}、実行 {1}。",
  "Built in {0}, ran in {1}, and ended with status {2}.":
    "ビルド {0}、実行 {1}。ステータス {2} で終了しました。",
  "The worker failed.": "ワーカーが異常終了しました。",
  "It wrote more than this page shows.":
    "このページに表示できる量を超えて出力しました。",
  "This browser is too old for this: it needs {0}, or later.":
    "このブラウザーでは動きません。{0}以降が必要です。",
  "WebAssembly GC, as in Chrome 119, Firefox 120 and Safari 18.2":
    "WebAssembly GC に対応した Chrome 119、Firefox 120、Safari 18.2 ",
  "WebAssembly exceptions, as in Chrome 137, Firefox 131 and Safari 18.4":
    "WebAssembly の例外処理に対応した Chrome 137、Firefox 131、Safari 18.4 ",
  "The program could not be fetched: {0}.":
    "プログラムを取得できませんでした: {0}",
  "the server says {0}": "サーバーの応答は {0}",

  // The notebook
  "Code": "コード",
  "Words, in Markdown": "文章（Markdown）",
  "Edit": "編集",
  "Done": "完了",
  "Nothing is written here yet.": "まだ何も書かれていません。",
  "Put it back": "元に戻す",
  "The cell is deleted. ": "セルを削除しました。",
  "Move the cell up": "セルを上へ",
  "Move the cell down": "セルを下へ",
  "Delete": "削除",
  "Delete the cell": "セルを削除",
  "+ Code": "+ コード",
  "+ Words": "+ 文章",
  "Fetching what runs the cells…": "セルの実行環境を取得しています…",
  "The notebook's program ended.": "ノートブックのプログラムが終了しました。",
  "This browser keeps nothing here: download the notebook.":
    "このブラウザーには保存できません。ノートブックをダウンロードしてください。",
  "This notebook came by a link, and nothing in it has run. Your own is as you left it. ":
    "リンクで届いたノートブックです。まだ何も実行していません。あなたのノートブックは元のまま残っています。",
  "Keep this one instead of mine": "自分のものをこれに置き換える",
  "Go to mine": "自分のノートブックに戻る",
  "It is yours now.": "あなたのノートブックになりました。",
  "The link is broken, so here is your own notebook.":
    "リンクが壊れているため、あなたのノートブックを開きました。",
  "The link is copied. The notebook is in the link itself.":
    "リンクをコピーしました。ノートブックはリンクそのものに入っています。",
  "The link": "リンク",
  "Copy this link: ": "このリンクをコピーしてください: ",
  "This takes the place of your own notebook, not only of this one.":
    "いま開いているものだけでなく、あなた自身のノートブックも置き換わります。よろしいですか？",
  "This takes the place of the notebook you have here.":
    "いまのノートブックが置き換わります。よろしいですか？",
  "{0} is open.": "{0} を開きました。",
  "The first notebook could not be fetched, so nothing changed.":
    "最初のノートブックを取得できなかったので、何も変えていません。",
  "This is the notebook as it first was.":
    "ノートブックを最初の状態に戻しました。",
  "Notebook": "ノートブック",
  "Run all": "すべて実行",
  "Copy a link": "リンクをコピー",
  "Download": "ダウンロード",
  "Open…": "開く…",
  "New": "新規",
  "Start over": "最初に戻す",
  "Notebook · tsugi": "ノートブック · tsugi",
  "A notebook for tsugi, in the page: cells of code and of words, each of which sees the cells above it.":
    "ブラウザーで動く tsugi のノートブック。コードと文章のセルを並べ、どのセルからもその上のセルが見えます。",
  "The notebook needs JavaScript. The {0} can be read without it.":
    "ノートブックには JavaScript が必要です。{0}は JavaScript なしでも読めます。",

  // Every page, the front one and the tour
  "Site": "サイト",
  "Tour": "ツアー",
  "tour": "ツアー",
  "Documents": "ドキュメント",
  "tsugi, a programming language": "プログラミング言語 tsugi",
  "A statically typed, garbage-collected language with unions and pattern matching, compiled to WebAssembly. Try it in the page.":
    "静的型付けで GC 付き、ユニオンとパターンマッチを備え、WebAssembly にコンパイルされる言語です。このページで試せます。",
  "Take the tour": "ツアーを始める",
  "Get it on GitHub": "GitHub で入手",
  "What tsugi fixes": "tsugi が直すもの",
  "{0} · A tour of tsugi": "{0} · tsugi ツアー",
  "{0}: a chapter of the tour of tsugi, whose examples run in the page.":
    "{0}: tsugi ツアーの一章。例はどれもページの中で動きます。",
  "The tour": "ツアー",
  "The tour: {0}": "ツアー: {0}",
  "Another tour: Bytes and Text": "もうひとつのツアー: バイト列とテキスト",
  "The tour of tsugi": "tsugi ツアー",
  "Bytes and Text": "バイト列とテキスト",
  "Bytes and Text: {0}": "バイト列とテキスト: {0}",
  "{0} · Bytes and Text · tsugi": "{0} · バイト列とテキスト · tsugi",
  "{0}: a lesson on the difference between bytes and text, whose examples run in the page.":
    "{0}: バイト列とテキストの違いを学ぶレッスン。例はどれもページの中で動きます。",
  "Chapters": "章",
  "Before": "前へ",
  "Next": "次へ",
  "次 is read {0}, and means “next”. 継ぎ is read {0} too, and means “a join”.":
    "{0} は「次」であり、「継ぎ」でもあります。",
  "tsugi is free software, under the {0}.":
    "tsugi は {0}で配布されるフリーソフトウェアです。",
  "MIT License": "MIT ライセンス",
};

export const speaker = (lang) => (words, ...given) =>
  (lang === "ja" ? JA[words] ?? words : words)
    .replace(/\{(\d)\}/g, (_, n) => given[n]);

// For the scripts of a page, whose language is the page's own.
export const language = globalThis.document?.documentElement.lang ?? "en";
export const t = speaker(language);
export const known = (words) => words in JA;
