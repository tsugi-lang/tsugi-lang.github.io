# tsugi のノートブック

セルを書き換えて **Shift+Enter** を押すと実行されます。セルから見えるのは、それより上にあるセルだけです。どれかを書き換えると、その下はそこからやり直しになります。だからノートブックは、どんな順番で書いたとしても、いつも上から下へ読んだとおりの意味になります。

```tsugi
let fib(n:I64):I64 { n < 2 ? n : fib(n - 1) + fib(n - 2) }
(1...15).map(fib)
```

セルの最後の値はその下に表示されます。セルが出力したものも同じです。

## 単語を数える

```tsugi
let text = "すもも も もも も もも の うち"
var seen:[Text:I64] = [:]
for word in text.splitted(" ") { seen[word] = (seen[word] ?? 0) + 1 }
seen
```

```tsugi
for word in seen.keys() {
  let n = seen[word] ?? 0
  say(`${"█".repeated(n)} ${n} ${word}`)
}
```

## 間違いは実行する前に見つかる

セルも、ひとつのプログラムと同じ厳しさで検査されます。`fib(20)` に書き換えると直ります。

```tsugi
fib(2.5)
```

## 自分の型を作る

```tsugi
struct Point { .x:F64, .y:F64 }

extend Point {
  let .size:F64 { sqrt(.x * .x + .y * .y) }
}

let points = [Point(3.0, 4.0), Point(5.0, 12.0)]
points.map({ p in p.size })
```

## モジュール

tsugi には[いくつかのモジュール](https://github.com/dankogai/tsugi/tree/main/modules)が付いています。分数、任意精度の浮動小数点数、素数、CSV、バージョン番号、キーの順に並ぶマップとセット、コピーの軽いマップとセットです。`1n.over(10)` は分数の 1/10 で、誤差がありません。ほかの場所にあるモジュールは、URL で使えます。

```tsugi
use rational from './modules/rational.tsugi'

say(0.1 + 0.2)
say(1n.over(10) + 2n.over(10))
```

セルはインタープリターで実行されるので、コンパイルしたプログラムよりずっと遅くなります。速さが必要なら[ツアー](https://tsugi-lang.github.io/ja/tour/hello/)へどうぞ。そちらの例はコンパイルされます。
