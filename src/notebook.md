# A notebook for tsugi

Change a cell and press **Shift+Enter** to run it. Each cell sees the cells above it and nothing else: change one, and whatever comes after it starts again from there. So a notebook always means what it says from top to bottom, however you got there.

```tsugi
let fib(n:I64):I64 { n < 2 ? n : fib(n - 1) + fib(n - 2) }
(1...15).map(fib)
```

The last value of a cell is shown under it, and so is whatever the cell prints.

## Counting words

```tsugi
let text = "the quick brown fox jumps over the lazy dog and the cat"
var seen:[Text:I64] = [:]
for word in text.splitted(" ") { seen[word] = (seen[word] ?? 0) + 1 }
seen
```

```tsugi
for word in seen.keys() {
  let n = seen[word] ?? 0
  say(`${word.paddedEnd(6)} ${"█".repeated(n)} ${n}`)
}
```

## A mistake is checked before it runs

A cell is checked as strictly as a whole program. Put `fib(20)` here to mend it.

```tsugi
fib(2.5)
```

## Types of your own

```tsugi
struct Point { .x:F64, .y:F64 }

extend Point {
  let .size:F64 { sqrt(.x * .x + .y * .y) }
}

let points = [Point(3.0, 4.0), Point(5.0, 12.0)]
points.map({ p in p.size })
```

## Modules

[A few modules](https://github.com/dankogai/tsugi/tree/main/modules) come with tsugi: fractions, floating-point numbers of any precision, primes, CSV, version numbers, maps and sets in the order of their keys, and others that are cheap to copy. `1n.over(10)` is the fraction 1/10, and exact. A module from anywhere else is used by its URL.

```tsugi
use rational from './modules/rational.tsugi'

say(0.1 + 0.2)
say(1n.over(10) + 2n.over(10))
```

Cells are interpreted, which is far slower than a compiled program. For speed, use the [tour](https://tsugi-lang.github.io/tour/hello/), whose examples are compiled.
