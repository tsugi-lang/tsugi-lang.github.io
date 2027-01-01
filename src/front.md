# Pet peeves, fixed one at a time.

tsugi is a statically typed, garbage-collected language with unions and pattern matching. It compiles to WebAssembly, so it runs right here: change the program and press Run.

```tsugi
union Shape {
  .circle(F64),
  .box(F64, F64),
}

let area(s:Shape):F64 {
  match s {
    .circle(r) => F64::pi * r * r,
    .box(w, h) => w * h,
  }
}

let shapes = [Shape.box(3.0, 4.0), .circle(1.5), .box(1.0, 1.0)]
let areas = shapes.map(area)

say(`Areas: ${areas}`)
say(`The largest is ${areas.max ?? 0.0}`)
```

```text
Areas: [12.0, 7.0685834705770345, 1.0]
The largest is 12.0
```

## The peeves

### An emoji is four long

A `Text` counts what a reader counts. Code points and bytes are views of it, asked for by name. [Eleven lessons](/bytes-and-text/one-byte-one-letter/) say why.

```js title="JavaScript"
"👍🏽".length  // 4
```

```python title="Python"
len("👍🏽")  # 2
```

```tsugi
let s = "👍🏽"
say(s.count)
say(s.codePoints.count)
say(s.bytes.count)
```

```text
1
2
8
```

### A regex that cuts a grapheme in half

A regular expression matches the same graphemes that `Text` counts, never part of one.

```js title="JavaScript"
"👍🏽!".replace(/./u, "X")
// "X🏽!"
```

```tsugi
say(/./.replace("👍🏽!", with: "X"))
```

```text
X!
```

### Unicode, but only in quotes

A name may be in any script, as text is, and an emoji is a name too.

```python title="Python"
値段 = 300
🍣 = 300
# SyntaxError: invalid character
```

```tsugi
let 値段 = ["寿司": 300]
let 🍣 = 値段["寿司"]!
let 円(額:I64):Text { `${額}円` }
say(円(額: 🍣 * 2))
```

```text
600円
```

### undefined is not a function

A key that may be missing gives an optional, and the compiler won't let you forget it. Take out the `?? 0` to see.

```js title="JavaScript"
const ages = { ann: 31 }
ages.cat + 1   // NaN
```

```tsugi
let ages = ["ann": 31, "bob": 42]
say(ages["ann"])
say(ages["cat"])
say((ages["cat"] ?? 0) + 1)
```

```text
some(31)
nil
1
```

### A lambda is half a function

A function is a value, written in full as `{ (x:T, y:U):R in ... }`: types, statements and all. `let mul(...)` is a shorter way to give one a name.

```python title="Python"
add = lambda x, y: x + y
# no types, and one expression.
# For more, def and a name
```

```tsugi
let add = { (x:I64, y:I64):I64 in x + y }
let mul(x:I64, y:I64):I64 { x * y }

say(add(6, 7))
say(mul(6, 7))
say({ (x:F64):F64 in x * x }(1.5))
say(typenameOf(add))
say(typenameOf({ say("Hello") }))
```

```text
13
42
2.25
(Int64, Int64):Int64
():()
```

### A class that calls itself a function

A constructor is just a function of its type, declared as `let Point::(...)`, and a type can have several. `Point(...)` always calls one, but `Point` itself is a type, not a function.

```js title="JavaScript"
class Point {
  constructor(x, y) { /* ... */ }
  // and no second constructor
}
typeof Point  // "function"
Point(3, 4)   // TypeError: no 'new'
```

```tsugi
struct Point { .x:F64, .y:F64 }

let Point::(radius:F64, angle:F64):Self {
  Self(radius * F64::cos(angle),
       radius * F64::sin(angle))
}

say(Point(3.0, 4.0))
say(Point(radius: 2.0, angle: 0.0))
```

```text
Point(x: 3.0, y: 4.0)
Point(x: 2.0, y: 0.0)
```

### A set is spelled as an array

A set is written as a map with no values, `[3:, 1:]`, and its type as `[I64:]`. `[:]` is an empty one. It needs nothing that a map literal doesn't already have, so any language with one could write sets this way too.

```python title="Python"
{3, 1, 4, 5}
{}  # a dict, not a set
set([3, 1, 4, 5])
# a set of one list?
```

```swift title="Swift; JavaScript has new Set([...])"
let s: Set = [3, 1, 4, 5]
// without ": Set", an array
```

```tsugi
let primes = [2:, 3:, 5:, 7:]
var seen:[I64:] = [:]
seen.push(3)
seen.push(4)
say(primes)
say(seen)
say(primes & seen)
```

```text
[2:, 3:, 5:, 7:]
[3:, 4:]
[3:]
```

### An array that is a map in disguise

An array's index is an `Int64` from 0, below its `count`. One of another type is an error, and one out of range traps. Change `a[1]` to `a[1.5]` to see.

```js title="JavaScript"
const a = [10, 20, 30]
a[1.5] = "in between"
a.length        // 3
Object.keys(a)  // [..., "2", "1.5"]
```

```php title="PHP"
$a = [10, 20, 30];
$a[1.5] = "in between";
// 1.5 is cut to 1: 20 is gone
```

```tsugi
var a = [10, 20, 30]
a[1] = 25
say(a, " ", a.count)
```

```text
[10, 25, 30] 3
```

### Keys that must be strings

A key is anything `Hashable`: a number, a text, an array, a set, a tuple. The type is `Dict`, and may also be written `Map`, `Dictionary` or `Hash`, by the names other languages know it by.

```js title="JavaScript"
const o = {}
o[[192, 168, 0, 1]] = "router"
Object.keys(o)  // ["192,168,0,1"]
const m = new Map()
m.set([192, 168, 0, 1], "router")
m.get([192, 168, 0, 1])  // undefined
```

```python title="Python"
{[192, 168, 0, 1]: "router"}
# TypeError: unhashable type: 'list'
```

```tsugi
var hosts:Hash<[U8], Text> = [
  [192, 168, 0, 1]: "router",
  [10, 0, 0, 1]: "gateway"
]
say(hosts[[10,0,0,1]])
say(hosts)
```

```text
some("gateway")
[[192, 168, 0, 1]: "router", [10, 0, 0, 1]: "gateway"]
```

### I changed b, and a changed

Arrays, maps and structs are values, copied only when one of them changes. Sharing is written: `b^` is a link to `b`.

```python title="Python"
a = [1, 2, 3]
b = a
b.append(4)
print(a)  # [1, 2, 3, 4]
```

```tsugi
let main() {
  let a = [1, 2, 3]
  var b = a
  b.push(4)
  let link = b^
  link^.push(5)
  say(a)
  say(b)
}
```

```text
[1, 2, 3]
[1, 2, 3, 4, 5]
```

### Overflow wraps around in silence

A sum that doesn't fit stops the program and says where. Wrapping is there when you mean it, as `&+`.

```c title="C; Java and Go wrap too"
INT64_MAX + 1
// INT64_MIN, or worse
```

```tsugi
say(I64::max &+ 1)
say(I64::max.plusChecked(1))
say(I64::max + 1)
```

```text
-9223372036854775808
err(overflow)
main.tsugi line 3: integer overflow
```

### Compiled means no eval

A `World` holds the compiler's own checker and an interpreter. A mistake in what it runs comes back as a value.

```js title="JavaScript"
const double = n => n * 2
eval("double(1.5)")  // 3
// and nothing checked
```

```tsugi
var w = World()
say(w.eval("let double(n:I64):I64 { n * 2 }"))
say(w.eval("double(21)"))
say(w.eval("double(1.5)"))
say(w.eval("[1, 2][2]"))
```

```text
ok(())
ok(42)
err("1:8: argument 1 of `double` must be Int64, found Float64")
err("1:1: index out of range")
```

## Learn it here

Every example in the tour is a program you can change and run in the page. Start anywhere.

Or open a [notebook](/notebook/) and write your own.

## Run it on your machine

The compiler is itself a WebAssembly program, kept built in the repository. All it needs is [wasmtime](https://wasmtime.dev) 47 or later.

```bash
git clone https://github.com/dankogai/tsugi
cd tsugi
echo 'say("hello, world")' > hello.tsugi
bin/tsugi run hello.tsugi
```

The [reference](reference.md) states every rule, and [the documents](README.md) have a page for each standard type.
