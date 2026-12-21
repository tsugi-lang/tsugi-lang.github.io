// What the pages say, in Arabic: see src/words.js. \u2068 and \u2069 keep
// what stands between them, a name in Latin letters, in one piece.
export default {
  // The examples
  "Run": "تنفيذ",
  "Stop": "إيقاف",
  "Reset": "استعادة الأصل",
  "Output": "الخرج",
  "Arguments": "الوسائط",
  "Standard input": "الدخل القياسي",
  "Stopped.": "توقّف التنفيذ.",
  "Fetching the compiler…": "جارٍ جلب المترجم…",
  "Fetching {0}…": "جارٍ جلب \u2068{0}\u2069…",
  "The modules of tsugi could not be fetched.": "تعذّر جلب وحدات tsugi.",
  "{0} could not be fetched: its server says {1}.":
    "تعذّر جلب \u2068{0}\u2069: ردّ الخادم بالرمز {1}.",
  "{0} could not be fetched: its server cannot be reached, or does not let a page read it.":
    "تعذّر جلب \u2068{0}\u2069: لا يمكن الوصول إلى الخادم، أو أنه لا يسمح لصفحات الويب بقراءة الملف.",
  "Building…": "جارٍ ترجمة البرنامج…",
  "Running…": "جارٍ التنفيذ…",
  "It does not compile.": "في البرنامج خطأ يمنع ترجمته.",
  "Built in {0}, ran in {1}.": "تُرجم في {0} ونُفّذ في {1}.",
  "Built in {0}, ran in {1}, and ended with status {2}.":
    "تُرجم في {0} ونُفّذ في {1}، وانتهى برمز الخروج {2}.",
  "The worker failed.": "توقّف الـworker بسبب خطأ.",
  "It wrote more than this page shows.":
    "الخرج أطول من أن تعرضه هذه الصفحة كاملًا.",
  "This browser is too old for this: it needs {0}, or later.":
    "هذا المتصفح قديم: يلزم {0} أو أحدث.",
  "WebAssembly GC, as in Chrome 119, Firefox 120 and Safari 18.2":
    "دعم WebAssembly GC، أي Chrome 119 أو Firefox 120 أو Safari 18.2",
  "WebAssembly exceptions, as in Chrome 137, Firefox 131 and Safari 18.4":
    "دعم استثناءات WebAssembly، أي Chrome 137 أو Firefox 131 أو Safari 18.4",
  "The program could not be fetched: {0}.": "تعذّر جلب البرنامج: {0}.",
  "the server says {0}": "ردّ الخادم بالرمز {0}",

  // The notebook
  "From before. ": "نتيجة سابقة. ",
  "Code": "شيفرة",
  "Words, in Markdown": "نص، بصيغة Markdown",
  "Edit": "تحرير",
  "Done": "تم",
  "Nothing is written here yet.": "لم يُكتب شيء هنا بعد.",
  "Put it back": "إرجاعها",
  "The cell is deleted. ": "حُذفت الخلية. ",
  "Move the cell up": "نقل الخلية إلى أعلى",
  "Move the cell down": "نقل الخلية إلى أسفل",
  "Delete": "حذف",
  "Delete the cell": "حذف الخلية",
  "+ Code": "+ شيفرة",
  "+ Words": "+ نص",
  "Fetching what runs the cells…": "جارٍ جلب ما ينفّذ الخلايا…",
  "The notebook's program ended.": "انتهى برنامج الدفتر.",
  "This browser keeps nothing here: download the notebook.":
    "هذا المتصفح لا يحفظ شيئًا هنا: نزّل الدفتر.",
  "This notebook came by a link, and nothing in it has run. Your own is as you left it. ":
    "وصل هذا الدفتر عبر رابط، ولم يُنفَّذ شيء مما فيه. ودفترك باقٍ كما تركته. ",
  "Keep this one instead of mine": "الاحتفاظ بهذا بدلًا من دفتري",
  "Go to mine": "الذهاب إلى دفتري",
  "It is yours now.": "صار الدفتر لك.",
  "The link is broken, so here is your own notebook.":
    "الرابط تالف، فإليك دفترك أنت.",
  "The link is copied. The notebook is in the link itself.":
    "نُسخ الرابط. والدفتر كله في الرابط نفسه.",
  "The link": "الرابط",
  "Copy this link: ": "انسخ هذا الرابط: ",
  "This takes the place of your own notebook, not only of this one.":
    "سيحلّ هذا محلّ دفترك أنت، لا محلّ المفتوح هنا فقط. هل تريد المتابعة؟",
  "This takes the place of the notebook you have here.":
    "سيحلّ هذا محلّ الدفتر المفتوح هنا. هل تريد المتابعة؟",
  "{0} is open.": "فُتح \u2068{0}\u2069.",
  "The first notebook could not be fetched, so nothing changed.":
    "تعذّر جلب الدفتر الأصلي، فلم يتغيّر شيء.",
  "This is the notebook as it first was.": "عاد الدفتر كما كان أول مرة.",
  "Notebook": "الدفتر",
  "Run all": "تنفيذ الكل",
  "Copy a link": "نسخ الرابط",
  "Download": "تنزيل",
  "Open…": "فتح…",
  "New": "جديد",
  "Start over": "البدء من الأصل",
  "Notebook · tsugi": "دفتر · tsugi",
  "A notebook for tsugi, in the page: cells of code and of words, each of which sees the cells above it.":
    "دفتر للغة tsugi داخل الصفحة: خلايا من الشيفرة والنص، ترى كل خلية ما فوقها.",
  "The notebook needs JavaScript. The {0} can be read without it.":
    "يحتاج الدفتر إلى JavaScript. أما {0} فتُقرأ من دون ذلك.",

  // Every page, the front one and the tour
  "Site": "الموقع",
  "Language": "اللغة",
  "No native reader has reviewed this translation yet. {0}":
    "لم يراجع هذه الترجمة بعدُ قارئ لغته الأم العربية. {0}",
  "Tell us what to mend.": "أخبرنا بما ينبغي تصحيحه.",
  "Tour": "الجولة",
  "tour": "الجولة",
  "Documents": "التوثيق",
  "tsugi, a programming language": "لغة البرمجة tsugi",
  "A statically typed, garbage-collected language with unions and pattern matching, compiled to WebAssembly. Try it in the page.":
    "لغة ساكنة الأنواع ذات جامع مهملات، فيها اتحادات ومطابقة أنماط، وتُترجَم إلى WebAssembly. جرّبها في الصفحة نفسها.",
  "Take the tour": "ابدأ الجولة",
  "Get it on GitHub": "احصل عليها من GitHub",
  "What tsugi fixes": "ما تصلحه tsugi",
  "{0} · A tour of tsugi": "{0} · جولة في tsugi",
  "{0}: a chapter of the tour of tsugi, whose examples run in the page.":
    "{0}: فصل من الجولة في tsugi، تُنفَّذ أمثلته في الصفحة نفسها.",
  "The tour": "الجولة",
  "The tour: {0}": "الجولة: {0}",
  "Another tour: Bytes and Text": "جولة أخرى: البايتات والنص",
  "The tour of tsugi": "الجولة في tsugi",
  "Bytes and Text": "البايتات والنص",
  "Bytes and Text: {0}": "البايتات والنص: {0}",
  "{0} · Bytes and Text · tsugi": "{0} · البايتات والنص · tsugi",
  "{0}: a lesson on the difference between bytes and text, whose examples run in the page.":
    "{0}: درس في الفرق بين البايتات والنص، تُنفَّذ أمثلته في الصفحة نفسها.",
  "Chapters": "الفصول",
  "Before": "السابق",
  "Next": "التالي",
  "次 is read {0}, and means “next”. 継ぎ is read {0} too, and means “a join”.":
    "في اليابانية تُقرأ 次 هكذا: {0}، ومعناها «التالي». وتُقرأ 継ぎ مثلها: {0}، ومعناها «الوصلة».",
  "tsugi is free software, under the {0}.": "tsugi برمجية حرّة، تُوزَّع وفق {0}.",
  "MIT License": "رخصة MIT",
};
