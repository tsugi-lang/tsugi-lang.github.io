# tsugi 筆記本

修改儲存格，再按 **Shift+Enter** 執行。每一格只看得到它上面的儲存格；改了其中一格，下面的就全部從那裡重新來過。所以不管你是照什麼順序寫的，筆記本的意思永遠就是從上讀到下的意思。

```tsugi
let fib(n:I64):I64 { n < 2 ? n : fib(n - 1) + fib(n - 2) }
(1...15).map(fib)
```

儲存格最後的值會顯示在下方，儲存格印出的內容也是。

## 數一數詞彙

```tsugi
let text = "吃 葡萄 不 吐 葡萄 皮 不 吃 葡萄 倒 吐 葡萄 皮"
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

## 執行前就先抓出錯誤

儲存格的檢查和完整的程式一樣嚴格。把這裡改成 `fib(20)` 就好了。

```tsugi
fib(2.5)
```

## 自訂型別

```tsugi
struct Point { .x:F64, .y:F64 }

extend Point {
  let .size:F64 { sqrt(.x * .x + .y * .y) }
}

let points = [Point(3.0, 4.0), Point(5.0, 12.0)]
points.map({ p in p.size })
```

## 模組

tsugi 附有[幾個模組](https://github.com/dankogai/tsugi/tree/main/modules)：分數、任意精度浮點數、質數、CSV、版本號、依鍵的順序排列的字典與集合，還有複製成本很低的字典與集合。`1n.over(10)` 是分數 1/10，沒有誤差。放在其他地方的模組，用 URL 就能使用。

```tsugi
use rational from './modules/rational.tsugi'

say(0.1 + 0.2)
say(1n.over(10) + 2n.over(10))
```

儲存格是由直譯器執行的，比編譯過的程式慢得多。想要速度，請到[導覽](https://tsugi-lang.github.io/zh-hant/tour/hello/)，那裡的範例都會編譯。
