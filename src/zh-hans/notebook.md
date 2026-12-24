# tsugi 笔记本

修改单元格，按 **Shift+Enter** 运行。每个单元格只能用到它上面的单元格：改了其中一个，它后面的就全部从那里重新开始。所以不管你是按什么顺序写的，笔记本的含义始终和从上往下读到的一样。

```tsugi
let fib(n:I64):I64 { n < 2 ? n : fib(n - 1) + fib(n - 2) }
(1...15).map(fib)
```

单元格最后一个值会显示在它下面，它打印的内容也是。

## 数一数每个词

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

## 运行之前先查错

单元格的检查和完整的程序一样严格。改成 `fib(20)` 就好了。

```tsugi
fib(2.5)
```

## 定义自己的类型

```tsugi
struct Point { .x:F64, .y:F64 }

extend Point {
  let .size:F64 { sqrt(.x * .x + .y * .y) }
}

let points = [Point(3.0, 4.0), Point(5.0, 12.0)]
points.map({ p in p.size })
```

## 模块

tsugi 自带[一些模块](https://github.com/dankogai/tsugi/tree/main/modules)：分数、任意精度浮点数、素数、CSV、版本号、按键排序的字典和集合，还有复制开销很小的字典和集合。`1n.over(10)` 就是分数 1/10，没有误差。其他地方的模块，写上 URL 就能用。

```tsugi
use rational from './modules/rational.tsugi'

say(0.1 + 0.2)
say(1n.over(10) + 2n.over(10))
```

单元格是解释执行的，比编译后的程序慢得多。想要速度，请去[语言之旅](https://tsugi-lang.github.io/zh-hans/tour/hello/)，那里的示例都是编译后运行的。
