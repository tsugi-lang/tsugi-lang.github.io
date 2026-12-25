# دفتر للغة tsugi

غيّر خلية واضغط **Shift+Enter** لتنفيذها. ترى كل خلية ما فوقها من الخلايا ولا ترى غيره: غيّر واحدة، فيبدأ كل ما بعدها من جديد من عندها. فالدفتر يعني دائمًا ما تقرؤه فيه من أعلاه إلى أسفله، أيًّا كان الطريق الذي أوصلك إليه.

```tsugi
let fib(n:I64):I64 { n < 2 ? n : fib(n - 1) + fib(n - 2) }
(1...15).map(fib)
```

تظهر آخر قيمة في الخلية تحتها، وكذلك كل ما تطبعه الخلية.

## عدّ الكلمات

```tsugi
let text = "خيط حرير على حيط خليل خيط حرير على حيط"
var seen:[Text:I64] = [:]
for word in text.splitted(" ") { seen[word] = (seen[word] ?? 0) + 1 }
seen.count
```

```tsugi
for word in seen.keys() {
  let n = seen[word] ?? 0
  say(`${n} ${"█".repeated(n).paddedEnd(3)} ${word}`)
}
```

## الخطأ يُكشف قبل التنفيذ

تُفحص الخلية بالصرامة التي يُفحص بها برنامج كامل. اكتب `fib(20)` هنا لإصلاحها.

```tsugi
fib(2.5)
```

## أنواع من عندك

```tsugi
struct Point { .x:F64, .y:F64 }

extend Point {
  get .size:F64 { sqrt(.x * .x + .y * .y) }
}

let points = [Point(3.0, 4.0), Point(5.0, 12.0)]
points.map({ p in p.size })
```

## الوحدات

تأتي مع tsugi [بعض الوحدات](https://github.com/dankogai/tsugi/tree/main/modules): الكسور، وأعداد الفاصلة العائمة بأي دقة، والأعداد الأولية، وCSV، وأرقام الإصدارات، وقواميس ومجموعات مرتّبة بحسب مفاتيحها، وأخرى رخيصة النسخ. و`1n.over(10)` هو الكسر 1/10 بالضبط. أما الوحدة من أي مكان آخر فتُستعمل بعنوان URL الخاص بها.

```tsugi
use rational from './modules/rational.tsugi'

say(0.1 + 0.2)
say(1n.over(10) + 2n.over(10))
```

تُفسَّر الخلايا تفسيرًا، وهذا أبطأ بكثير من برنامج مترجَم. فإن أردت السرعة فعليك بـ[الجولة](https://tsugi-lang.github.io/ar/tour/hello/)، فأمثلتها مترجَمة.
