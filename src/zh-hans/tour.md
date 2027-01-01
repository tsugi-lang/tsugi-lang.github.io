<!-- documents/tour.md of tsugi v0.8.0 -->

# tsugi 语言之旅

tsugi 是一门静态类型、带垃圾回收的编程语言，有代数数据类型、模式匹配和类型推断，编译为 WebAssembly。这趟旅程会用示例带你走一遍。确切的规则请看[参考手册](reference.md)。

要运行一个程序，把它存成 `hello.tsugi`，然后：

```
```

## 你好

```
```

```
```

这就是一个完整的程序：写在文件顶层的语句，从第一条依次执行到最后一条。`say` 输出一个值，或者接连输出几个值，最后换行。注释从 `//` 开始，到行尾结束。

如果文件顶层没有语句，只有声明，程序就从函数 `main` 开始。`main` 不接受参数，也不返回任何东西，或者返回一个 [`Result`](Toplevel.md#try-at-the-top)：

```
```

```
```

声明 `main` 用的是 `let`。凡是有名字的东西，都用 `let` 声明。这趟旅程里的示例大多写成这个样子，其实两种写法都可以。只有交给编译器的那个文件才能在顶层写语句，所以程序如果分成好几个文件，语句或者 `main` 要放在被运行的那个文件里。

## 值与变量

```
let main() {
  let answer = 42            // 推断为 Int64
  let ratio:F64 = 1.5       // 可以写明类型，但很少需要
  let ok = answer > 40 && ratio < 2.0
  let name = "tsugi"

  var count = 0              // `var` 可以赋值，`let` 不行
  count = count + 1

  say("0: ", answer)
  say("1: ", ratio)
  say("2: ", ok)
  say("3: ", name)
  say("4: ", count)
}
```

```
```

每个值前面的 `"0: "` 是标签，用来看出某一行输出来自哪个 `say`。示例里如果不止一个 `say`，就按书写顺序从 0 开始编号。循环里的 `say` 每次都会输出同一个标签。

名字可以用任何文字来写：`値段`、`café` 和 `π` 都是名字，`🍣` 也是。类型的名字以大写字母开头，其他名字则不然。`_` 写在名字的位置上，却不给任何东西命名，例如 `let _ = f()`。其余的见 [names.md](names.md)。

基本类型有 `Int64`、`Float64`、`Bool` 和 `Text`。两种数字类型有更短的名字，`I64` 和 `F64`。另外还有 `Float32`，也就是 `F32`。整数和浮点数从不在同一个运算里混用，详情见 [Integers.md](Integers.md) 和 [FloatingPoint.md](FloatingPoint.md)。

`let` 和 `var` 也可以写在函数外面。这样的变量只创建一次，按它在顶层语句中的位置创建，而且先于 `main` 运行。文件里的每个函数都能使用它：

```
```

```
```

变量从上往下依次创建，所以可以用上面的变量来创建下面的，反过来不行。

## 函数

函数是值。完整的写法用花括号：`{ (x:T, y:U):R in ... }`，依次是接受什么、返回什么、`in`，然后是函数体。

```
let main() {
  let add = { (x:I64, y:I64):I64 in x + y }
  let greet = { (name:Text):() in say("0: ", "hello, " ++ name) }

  greet("tsugi")
  say("1: ", add(1, 2))
  say("2: ", { (x:F64):F64 in x * x }(1.5))     // 当场调用
  say("3: ", typenameOf(add))
  say("4: ", typenameOf(greet))
  say("5: ", typenameOf({ say("Hello") }))
}
```

```
```

函数的类型，写法和函数的开头一样：接受什么，冒号，返回什么。`()` 表示什么都没有，所以 `():()` 是既不接受也不返回任何东西的函数。

`let` 给函数起名字，和给其他值起名字一样，不过函数还有更短的写法：把参数和返回类型移到花括号前面，紧跟在名字后面，`in` 就不需要了。`let add(x:I64, y:I64):I64 { x + y }` 就是上面的 `add`，大多数函数都这样声明：

```
```

```
```

声明里必须写明参数的类型。如果函数什么都不返回，返回类型可以不写。函数的值，是函数体最后一个表达式的值，或者由 `return` 提前返回的值。什么都不返回的函数会丢掉最后那个值。

所以结尾的 `return` 可写可不写，写了也不算错。这趟旅程省略了它，你的程序不必照做：下面每一对函数做的都是同一件事。

```
```

```
```

[return.tsugi](../examples/return.tsugi) 里还有更多这样的例子。

参数相当于 `let`：函数体不能给它赋值，要改就自己另建一个 `var`。声明成 `var` 的参数则是调用者的变量本身，调用时也要写成 `var x`，函数对它做的修改，调用者都看得到：

```
```

```
```

花括号里的函数，凡是从所在位置能知道的，都可以省略：先是类型，然后是圆括号，最后连名字也可以不要，用 `$0`、`$1` 代替。下面四个是同一个函数，一个比一个短：

```
```

```
```

这里是 `apply` 说明了它要什么：一个 `(I64, I64):I64`。第一种写法什么都自己写明了，所以放在哪里都行。花括号函数的更多用法，见[后面的章节](#functions-as-values)。

最后一个参数可以是可变参数，在类型后面加上 `...`。前面的参数取完之后，剩下的不管有多少个，全都放进一个数组，一个都没有也行：

```
```

```
```

`...xs` 把一个序列展开，每个元素成为一个参数。在数组里也一样：`[0, ...xs]`。

参数可以有默认值，调用时就可以省略。有默认值的参数要排在最后。传参时也可以写上参数的名字，这时顺序随意：

```
```

```
```

## 一切都是表达式

`if` 和 `match` 都会产生值，所以能写值的地方就能写它们。只是二选一的 `if`，可以简写成 `cond ? a : b`。单独一对花括号是一个函数，所以如果要用几条语句才能算出一个值，就把它们写成函数，当场调用。

```
```

```
```

语句到行尾就结束。分号的作用相同，只有要在一行里写两条语句时才需要，例如 `say(a); say(b)`。代码块的值是它最后一个表达式的值，但如果后面跟着分号，就没有值：`{ a; b }` 的值是 `b` 的值，`{ a; b; }` 没有值。

一个表达式可以写成好几行，只要除最后一行外，每一行都断在表达式中间。最简单的办法是让行尾停在运算符上：

```
```

```
```

在圆括号和方括号里，换行没有意义。凡是写成列表的东西，最后一项后面都可以加逗号，一行一项的列表因此可以写得很整齐。在括号外面，以 `+`、`-`、`(`、`[` 或 `.` 开头的新行会开始一条新语句，因为它们都可以出现在语句开头。如果某一行的值没有人用，编译器会拒绝，所以写错了会当场被发现，而不会糊里糊涂地运行。

## 循环

`for` 逐个取出数组的元素、`Text` 的字素，或者[区间](Range.md)里的整数。`a ..< b` 不包含 `b`，`a ... b` 包含 `b`。区间也是值，用作下标就能取出一段切片：`xs[1 ..< 3]`。字典、集合以及其他任何[序列](#sequences-and-sets)，都可以这样取出元素。每次循环，循环变量都是一个新的 `let`。

```
```

```
```

只要条件成立，`while` 就一直重复。`break` 跳出循环，`continue` 进入下一次循环。循环可以起名字，这样就能说明要跳出或继续的是哪一个循环。[flowcontrol.md](flowcontrol.md) 把这些都集中在一处。

```
```

```
```

## 联合类型与 `match`

`union` 是这样一种类型：它的值是几个变体中的一个。变体写成一个点加上小写字母开头的名字，还可以带字段。

```
```

```
```

`area` 要的是 `Shape`，所以只写 `.circle(2)` 就够了。如果从别处看不出是哪个联合类型，就要写明：`let s = Shape.circle(2)`。在模式里，只写点总是够的，因为被匹配的值是什么类型早就知道了。完整的说明见 [union.md](union.md)。

`match` 必须覆盖所有情况，漏了哪个，不管藏得多深，编译器都会告诉你：`` `match` does not cover `.some(nil)` ``。模式可以嵌套，里面可以有字面量、用来绑定的名字，以及表示“什么都行”的 `_`。一个分支可以有多个模式，中间用 `|` 隔开，例如 `0 | 1 => "few"`：

```
```

```
```

如果光靠模式还不够，分支可以再加一个守卫：在模式后面写 `if` 和条件，条件里可以使用模式绑定的名字。条件不成立时，就接着尝试下面的分支。带守卫的分支不一定会被选中，所以不带守卫的分支必须覆盖所有情况：

```
```

```
```

如果某个分支永远不会被选中，因为它能匹配的值都被上面的分支拿走了，编译器也会告诉你。

变体的字段可以不靠位置，而是起名字。这时要按名字传值，顺序随意；模式里只写需要的字段就行。有默认值的字段可以省略。

```
```

```
```

## 枚举

`enum` 是只有名字的联合类型。正因为除了名字什么都没有，编译器一开始就知道怎样比较、排序、计算哈希和打印。

```
```

```
```

带字段的联合类型，只要字段都具备这些能力，它也就具备，只有顺序除外。结构体也一样：可以用 `==` 比较，可以当字典的键，`say` 会按创建它时的写法输出。至于顺序，要由程序用扩展来说明怎么排。

## 结构体

`struct` 的值拥有它声明的每一个字段，每个字段都有名字。声明字段时前面加一个点，和在这个类型自己的函数里读取它时一样。

```
struct Point { .x:I64, .y:I64 }

let add(a:Point, b:Point):Point {
  Point(a.x + b.x, a.y + b.y)
}

let main() {
  let p = Point(1, 2)                      // 按声明的顺序
  var q = add(p, Point(y: 20, x: 10))      // 写上名字，顺序随意
  say("0: ", q.x)
  say("1: ", q.y)

  q.x = 0                                  // 可以给字段赋值
  say("2: ", q.x)
}
```

```
```

要创建一个值，直接用类型的名字，和 Swift 一样，没有 `new`：`Point(1, 2)` 调用的是一个函数，也就是 `Point` 的[构造函数](#constructors)。不写标签，就按声明的顺序对应各个字段；写了标签，顺序就随意：`Point(y: 20, x: 10)` 就是 `Point(x: 10, y: 20)`。标签要么全写，要么全不写。泛型结构体的类型参数会从值推断出来，也可以写明：`Pair<I64, I64>(1, 2)`。同样的值还可以写成字面量 `Point { x: 1, y: 2 }`。

在模式里，结构体怎么创建，就怎么拆开。`Point(x: 0, y: y)` 匹配 `x` 为 0 的值，并把它的 `y` 绑定到名字 `y` 上；`Point(x: 0)` 则不看 `y`。

最后一个字段可以是变长的，在类型后面加上 `...`。其他字段不管是怎么给的，排在它们后面、没有名字的值都会放进一个数组；一个也没有，数组就是空的：

```
```

```
```

有名字和没名字的值只有在这里才能同时出现，`Path("a", closed: false)` 是错误。

字段可以有默认值，这样就可以省略。每创建一个值，默认值都会重新计算，所以两个结构体绝不会共用同一个数组。`x += 1` 是 `x = x + 1` 的简写，除了比较以外，每个二元运算符都有这样的形式：`-=`、`*=`、`/=`、`%=`、`**=`、`++=`、`&=`、`|=`、`~=`、`<|=`、`|>=`、`<<=`、`>>=`，还有 `&+=` 等回绕运算符的形式。对于可选值，`x ??= y` 只在 `x` 没有值时才给它赋值。

```
```

```
```

## 元组

元组是圆括号里的两个或更多个值。它本身就是一种类型，不用事先声明。成员按位置读取，从 0 开始数。

```
let divmod(a:I64, b:I64):(I64, I64) { (a / b, a % b) }

let main() {
  let t = (1, "one", 2.5)
  say("0: ", t.0)
  say("1: ", t.1)
  say("2: ", t)

  let (q, r) = divmod(17, 5)       // 给成员起名字
  say("3: ", q)
  say("4: ", r)

  var x = 1
  var y = 2
  (x, y) = (y, x)                  // 交换两个变量
  say("5: ", x)
  say("6: ", y)
}
```

```
```

成员可以起名字，这样就多了一种读取的办法。名字不是类型的一部分：`(name:Text, value:I64)` 就是类型 `(Text, I64)`，其中一个的值也是另一个的值。

```
```

```
```

只要成员都支持，元组就可以打印，可以用 `==` 和 `<` 比较，也可以当字典的键。放在 `var` 里的元组，成员可以赋值，和结构体的字段一样：`t.0 = 5`。

在 `match` 和 `if let` 里，圆括号里的模式可以把元组拆开；`for` 也可以用同样的写法，给每个元素的成员起名字。接收元组的闭包也可以这样拆：`pairs.map { ((a, b)) in a + b }`。想同时对两个值做 `match`，就把它们放进一个元组：

```
```

```
```

## 泛型

类型和函数都可以有类型参数。使用的时候不必写出具体的类型，编译器会推断。

```
```

```
```

## 类型的函数

声明时把类型写在名字前面，就能给类型加上自己的函数、变量和属性：函数和变量用 `let`，属性用 `get`。带点的 `let Point.plus(...)` 在一个值上调用，函数体里的 `self` 就是这个值。带 `::` 的 `let Point::diagonal(...)` 属于类型本身，变量 `let Point::origin` 也是。属性 `get Point.norm:I64 { ... }` 每次读取时都由值计算出来，读起来和字段一样：它不是函数，也不加 `()`。

`extend Point { ... }` 可以一次写好几个，每个都不用再写类型的名字：

```
struct Point { .x:I64, .y:I64 }

extend Point {
  let ::origin = Point(0, 0)

  get .norm:I64 { .x * .x + .y * .y }

  let ::diagonal(n:I64):Point { Point(n, n) }

  let .plus(other:Point):Point {
    Point(.x + other.x, .y + other.y)
  }

  var .double() {
    .x = .x * 2
    .y = .y * 2
  }

  let .isOrigin():Bool { .norm == ::origin.norm }
}

// 单独写一个时，类型放在名字前面。
let Point.scaled(k:I64):Point { Point(.x * k, .y * k) }

let main() {
  let p = Point::diagonal(1)
  var q = p.plus(Point::origin).plus(p)
  q.double()
  say("0: ", q.x)
  say("1: ", q.scaled(2).x)
  say("2: ", q.norm)
  say("3: ", q.isOrigin())
  say("4: ", Point::origin.isOrigin())
}
```

```
```

在这样的函数里，`self` 是调用时的那个值，`.x` 是 `self.x` 的简写：以点开头的名字都属于 `self`。函数也一样，`.plus(other)` 就是 `self.plus(other)`。同理，以 `::` 开头的名字属于类型，这里的 `::origin` 就是 `Point::origin`。

`double` 会修改调用它的那个点，所以声明时用 `var` 而不是 `let`，也只能在 `var` 上调用，`q` 就是一个 `var`。通过 `let` 什么都改不了，不管是用 `double` 这样的函数，用 `push`，还是给字段或元素赋值。在用 `let` 声明的函数里，`self` 也是 `let`。

除了 `get` 还有 `set` 的属性可以赋值。`set` 写赋值时要做什么，赋的值叫什么名字由它自己决定：

```
```

```
```

`value[i]` 是什么意思，由下标来定义。声明时，把方括号连同里面的参数一起放进圆括号。它和属性一样有 `get`，要能赋值就再加上 `set`：

```
```

```
```

一个类型可以有好几个下标，`Week` 就有两个，一个按名字，一个按数字。更多内容见[参考手册](reference.md#subscripts)。

任何类型都可以扩展，内置类型也不例外，次数不限。泛型类型的扩展也是泛型的：

```
```

```
```

标准类型也是这样做出来的，例如 `xs.count`、`xs.push(x)`、`text.splitted(",")`、`Float64::pi`。

可以给类型另起一个名字，也可以问类型叫什么名字：

```
```

```
```

`typealias` 不会产生新的类型：`Path` 就是 `[Point]`，名字也是 `[Point]`。别名可以有自己的类型参数：有了 `typealias Try<T> = Result<T, Text>`，`Try<I64>` 就是 `Result<I64, Text>` 的另一个名字。`Type.name` 以 `Text` 的形式给出类型的名字；在泛型函数里，`T.name` 是 `T` 实际所代表的类型的名字。

## 构造函数

构造函数就是函数，只不过属于某个类型，并且创建这个类型的值。结构体自带一个，接受它的各个字段。任何类型都可以再添加，写成 `let Type::(...):Self`。类型的函数都是这样声明的，只是这里 `::` 后面没有名字，因为调用它用的就是类型自己的名字：

```
struct Point { .x:F64, .y:F64 }

let Point::(radius:F64, angle:F64):Self {
  Self(radius * F64::cos(angle), radius * F64::sin(angle))
}

let Point::(_:F64):Self { Self($0, $0) }

let Text::(stars:I64):Self { "*".repeated(stars) }

let main() {
  say("0: ", Point(3.0, 4.0))                 // 自带的那个
  say("1: ", Point(radius: 2.0, angle: 0.0))
  say("2: ", Point(1.0))
  say("3: ", Text(stars: 5))                  // 内置类型也有
}
```

```
```

`Self` 就是这个构造函数所属的类型。一个类型可以有好几个构造函数，调用时写的参数名字决定用哪一个。其中可以有一个带无名参数 `_` 的：这个参数只按位置给出，在函数体里写作 `$0`；任何函数都可以这样。在 `extend Point { ... }` 里，构造函数写成 `let ::(...):Self`。

`::` 很重要，因为 `Point` 是类型，不是函数。`Point(...)` 始终是在调用构造函数，但 `Point` 本身不是构造函数，也不是别的什么值：不能把它传给函数，也不能放进变量。需要函数的地方，就写一个调用构造函数的函数：

```
```

```
```

构造函数如果不能保证给什么都创建得出值，就返回 `Self?`，也就是[可能没有](#growing-arrays-and-maps)的值。另外，参数名字和全部字段的名字相同的构造函数，会取代结构体自带的那个。所以绝不会有奇数的 `Even`：

```
struct Even { .n:I64 }

let Even::(n:I64):Self? {
  n % 2 == 0 ? Self { n: n } : nil      // 花括号直接填写字段
}

let main() {
  say("0: ", Even(4))
  say("1: ", Even(5))
}
```

```
```

其余的规则见 [struct.md](struct.md#constructors)。

## Trait

trait 列出一组函数，类型可以承诺自己具备这些函数。`extend Type:Trait` 为一个类型兑现承诺，`T:Described` 这样的约束则让泛型函数可以依靠这个承诺。

```
```

```
```

运行哪个 `describe`，在编译时就由值的类型决定了。`List<T>` 的扩展适用于所有元素是 `Described` 的列表；对其他列表调用它，就是编译错误。

trait 也可以要求类型本身的函数，写成 `let ::name`。泛型函数通过类型参数来调用它，例如 `T::zero()`：

```
```

```
```

`Self` 是作出承诺的那个类型：在第一个扩展里是 `Int64`，在第二个扩展里是 `Text`。

扩展里的函数，参数和返回类型必须和 trait 里的完全一致，连 `...` 也包括在内。trait 写的是 `xs:I64...`，扩展就要照样写，写成 `xs:[I64]` 就是错误。

约束可以要求多个 trait，用 `&` 连接；同样，一个 `extend` 也可以兑现多个 trait 的承诺：

```
```

```
```

trait 也可以当作类型。`[Shape]` 里的值可以是不同的类型，只要它们都具备这个 trait：

```
```

```
```

并不是每个 trait 都能当作类型，见 [trait.md](trait.md#a-trait-as-a-type)。如果种类是已知的，联合类型能说明的更多。

### 标准 trait

有三样熟悉的东西，背后是语言自带的三个 trait：

| Trait        | 它的函数                   | 用在哪里                |
| ------------ | -------------------------- | ----------------------- |
| `Equatable`  | `let .equals(b:Self):Bool` | `==` 和 `!=`            |
| `Comparable` | `let .less(b:Self):Bool`   | `<`、`>`、`<=` 和 `>=`  |
| `Textable`   | `let .toText():Text`       | `say`、`print`          |

数字、`Bool`、`Text`、`Bytes`，以及它们的数组，三个都已经实现了。结构体和联合类型，只要字段都是 `Equatable` 和 `Textable`，自己也自动就是；`Comparable` 则要由你来说明怎么比。为自己的类型实现其中任何一个，运算符和 `say` 就会照你写的去做，对这个类型的数组也一样。

```
```

```
```

数字变成文本，用的也是 `toText`：`(42).toText()` 得到 `"42"`，是一个 [Text](Text.md)；`(42).toText(radix: 16)` 得到 `"2a"`。一个类型里，同名的函数只能有一个，所以你自己的 trait 不能要求 `Int64` 再有一个别的 `toText`。

`==` 会去问类型的 `equals`。`===` 什么都不问，只看两个值是不是同一个：数字要每个二进制位都相同，其他的要是同一个对象。`!==` 则相反。

```
```

```
```

## 函数也是值

函数可以传递，可以返回，可以存起来。`{ (x:T, y:U):R in ... }` 里的类型通常不用写，因为从使用它的地方就能知道：`{ x in x + n }`。如果一个名字都不起，参数就是 `$0`、`$1`，以此类推。函数里可以使用外面的 `let` 变量和参数。在需要函数的地方，运算符也是函数：`xs.reduce(0, +)` 就是 `xs.reduce(0, { $0 + $1 })`。

```
let twice(f:(I64):I64):(I64):I64 {
  { x in f(f(x)) }
}

let adder(n:I64):(I64):I64 {
  { (x:I64):I64 in x + n }
}

let double(x:I64):I64 { x * 2 }

let main() {
  let add10 = adder(10)
  say("0: ", add10(5))
  say("1: ", twice(double)(3))          // 有名字的函数也是值
  say("2: ", twice({ x in x - 1 })(0))
  say("3: ", twice({ $0 * $0 })(3))
}
```

```
```

如果调用的最后一个参数是闭包，可以把它写在括号后面；如果它是唯一的参数，连括号都可以省掉：

```
```

```
```

单独一个 `$` 就是它所在的那个函数，所以 `$(...)` 会再调用一次这个函数。没有名字的函数就是这样调用自己的，有名字的函数也可以这样写：

```
```

```
```

名字始终指函数本身，加上圆括号才是调用。标准函数和类型的函数都是这样。写在一个值后面的函数名，得到的是已经拿着这个值的函数。想要一个以这个值为参数的函数，就写闭包：`{ $0.trimmed() }`。只有类型的名字不是函数，不过在它后面加上圆括号，就会调用[它的某个构造函数](#constructors)。

```
let each<T>(xs:[T], f:(T):()) {
  var i = 0
  while i < xs.count {
    f(xs[i])
    i = i + 1
  }
}

let main() {
  each(["a", "b"], say)          // `say` 本身，不是调用
  var seen:[I64] = []
  each([1, 2, 3], seen.push)     // 这个数组的 `push`
  say("0: ", seen)
  seen.push(4)
  say("1: ", ["  x ", " y"].map { $0.trimmed() })
}
```

```
```

## Bytes 与数组

`[T]` 存放任意多个同一类型的值。`Bytes` 就是 `[Byte]`，存放字节，也就是 0 到 255 之间的数：文件的内容，在有人说明它是什么意思之前，就是这样的东西；在 JavaScript 里，会放进 `Uint8Array`。它写在单引号里，可打印的 ASCII 以外的字节都用转义来写。[数组](Array.md)能做的，它都能做。`Bytes` 不是用来放文字的：文字是 [`Text`](Text.md)，写在双引号里，也可以叫 `String`，后面有[专门的一章](#text)。

```
let sum(xs:[I64]):I64 {
  var total = 0
  var i = 0
  while i < xs.count {
    total = total + xs[i]
    i = i + 1
  }
  total
}

let main() {
  var xs = [3, 1, 4, 1, 5]
  say("0: ", xs.count)
  say("1: ", xs[2], " ", xs[-1])  // 从头数，或从末尾数
  say("2: ", sum(xs ++ [9, 2, 6]))
  say("3: ", sum(xs.sliced(1, 3)))

  let squares = array(5) { i in i * i }
  say("4: ", squares[4])

  xs[0] = 100                 // 可以给数组的元素赋值
  say("5: ", sum(xs))

  let png = '\x89PNG\r\n\x1a\n'  // 每个 PNG 文件都这样开头
  say("6: ", png.count)
  say("7: ", png[0].u8)       // 字节的数值，类型是 U8
  say("8: ", png.sliced(1, 4))
  say("9: ", "次".bytes.map { $0.u8 })  // Text 的 UTF-8
  say("10: ", png.sliced(0, 4) == '\x89' ++ 'PNG')
}
```

```
```

数组和结构体都是值：赋给另一个名字，得到的是一份副本，只有其中一份被修改时才真正复制，所以通过一个名字做的修改，从另一个名字看不到。`Text` 则根本不能修改。需要共享的东西，通过[链接](Link.md) `T^` 来持有。

## 会增长的数组，以及字典

`push` 在数组末尾添加元素，`pop` 从末尾取出元素。`[K:V]` 是从键查到值的字典，写法和数组一样，只是每一项里有一个 `:`，读写都用 `[ ]`。

类型的写法和值的写法一致：`[Text]` 是 `Text` 的数组，`[Text:I64]` 是从 `Text` 到 `I64` 的字典。同样，`I64?` 是可能没有的 `I64`，它的值是 `.some(n)` 或 `nil`；在需要 `I64?` 的地方只写 `n`，会自动放进 `.some(...)`。它们的全名是 `Array<Text>`、`Dict<Text, I64>` 和 `Option<I64>`。

```
let main() {
  // 数组在末尾增长。
  var words:[Text] = []
  words.push("one")
  words.push("two")
  words.push("one")
  say("0: ", words)
  say("1: ", words.pop())
  say("2: ", words.count)

  // 字典从键查到值。
  var ages = ["ann": 31, "bob": 27]
  ages["cy"] = 5
  ages["ann"] = 32
  say("3: ", ages)
  say("4: ", ages["bob"])
  say("5: ", ages["zed"])
  match ages["ann"] {
    .some(age) => say("6: ", age + 1),
    nil => say("7: ", "who?"),
  }
  ages.remove("bob")
  say("8: ", ages.keys())
  say("9: ", ages.count)

  // 空字典要写明类型。
  var seen:[I64:Bool] = [:]
  seen[42] = true
  say("10: ", seen.has(42))
}
```

```
```

读取字典得到的是 `Option`，因为键可能不存在。有两种简写，省得每次都写 `match`：`if let` 在有值时把它绑定到名字上，再运行代码块；`a ?? b` 在 `a` 有值时就是那个值，没有就是 `b`。还有两种用来接着处理这个值：`a?.name` 在有值时是它的 `name`，结果仍是可选值；`a!` 是值本身，没有值时程序就会停下。在 `var` 里，两者都可以就地修改：`ages["bob"]! += 1`。

```
```

```
```

`if let` 可以用任何模式，例如 `if let .rect(w, h) = shape { ... }`。只写一个名字是 `.some(name)` 的简写；只写 `_` 是 `.some(_)` 的简写，只问有没有值。`if let (a, b) = pair` 把可选值里的元组拆开，`if let Point(x: x) = found` 则拆开结构体。后面还可以接更多条件，各用逗号隔开，必须全部成立：`if let a = ages["ann"], a > 30 { ... }`。

你自己的函数也可以这样返回可选值：返回那个值，或者返回 `nil`。要让变量成为可选的，可以写明类型，也可以在名字后面加 `?`，这时它就是初始值那个类型的可选值。如果 `e` 里有值，`e.map(f)` 就是对这个值调用 `f` 的结果；如果 `f` 自己返回可选值，就用 `e.flatMap(f)`：

```
```

```
```

其余的内容见 [Optional.md](Optional.md)。

`a <| b` 把两个字典合成一个。如果两边都有同一个键，箭头从哪边出来，就用哪边的值，所以 `a |> b` 用的是 `a` 的。`a.merged(b)` 则接受一个函数，由它把两个值变成一个：

```
```

```
```

字典会记住每个键第一次加入的顺序。凡是 `Hashable` 的都可以当键：数字、`Bool`、`Text`、`Bytes`，由它们组成的数组、集合和元组，以及所有字段都是 `Hashable` 的结构体和联合类型。

## 序列与集合

数组和字典都是序列，也就是可以逐个遍历元素的东西。每个序列都有 `map`、`filter`、`reduce` 和 `flatMap`，它们接受一个函数，返回一个数组，只有 `reduce` 返回的是一个值。集合里每个值只有一份，它也是序列。写法是没有值的字典 `[3:, 1:]`，类型是 `[I64:]`。

```
```

```
```

这四个函数只写了一遍，是为 trait `Sequence` 写的，写在对 trait 本身的扩展 `extend Sequence { ... }` 里。你自己的类型，只要说明怎样遍历，就能用上它们。做法见 [Sequence.md](Sequence.md) 和 [trait.md](trait.md#extending-a-trait)。

## 输入

程序能读三种东西：标准输入、命令行参数和文件。

```
```

```
```

```
```

```
```

```
```

- `input()` 读取标准输入剩下的全部内容，得到的是 `Bytes`，因为没有人说过它是文本。`Text::fromUTF8(data)` 把它变成 `Text`，如果不是 UTF-8，就得到 `nil`。
- `readLine()` 读取下一行，得到不含换行符的 `Bytes?`，没有更多内容时是 `nil`。它只等这一行，所以程序可以来一行答一行：`while let line = readLine() { say(line) }`。`T?` 是 `Option<T>` 的简写，这是一个标准类型，声明为 `union Option<T> { .some(T), nil }`。
- `args()` 以 `[Bytes]` 的形式给出命令行参数，不包括程序自己的名字。文件名是 `Bytes` 或 `Text`。
- `readFile(path)` 返回 `Result<Bytes, FileError>`：读到了是 `.ok(contents)`，读不了是 `.err(why)`。`Result` 是另一个标准类型 `union Result<T, E> { .ok(T), .err(E) }`，[失败](#failures)一章会细讲。`FileError` 是 `.notFound`、`.denied`、`.isDirectory`、`.noSpace` 和 `.other(n)` 中的一个，它的 `toText()` 用文字说明原因。

## 输出

`say` 写到标准输出，`eprint` 写到标准错误，`writeFile` 写出整个文件，`exit` 结束程序，并把退出码交给运行它的一方。`warn` 和 `die` 用来输出消息，并且像 Perl 里的一样，注明消息来自程序的哪一行：`warn(x)` 在 `x` 前面写上 `copy.tsugi line 12: `，后面加换行；`die(status: n, message: m)` 用同样的方式写出 `m`，然后以退出码 `n` 结束程序。

```
```

`exit` 和 `die` 永远不会返回，所以上面的 `.err` 分支虽然应该给出 `Bytes`，却可以用 `die` 收尾。文件已经存在时，`writeFile` 会把它替换掉。写成功了没有什么可返回的，失败了才有原因，所以它返回 `Result<(), FileError>`。文件太大、不能一次读完时，用 [`File`](File.md) 分段读取；数字太多、数组装不下时，放进 [`Buffer`](Buffer.md)。

`print` 是不换行的 `say`，用来一点一点地拼出一行；`eprint` 也一样，只是写到标准错误。

## 失败

`nil` 只说没有值，不说为什么。`Result<T, E>` 会说：它要么是 `.ok(value)`，要么是 `.err(reason)`，原因用什么类型由程序自己决定。

```
```

```
```

- `Result` 和其他联合类型没有两样，用 `match` 或 `if let .ok(n) = ...` 就能拆开。
- `try digit(c)` 在成功时就是那个数字；如果失败，`number` 会立刻把那个 `.err` 返回给自己的调用者。对 `Result` 使用 `try` 的函数，自己也必须返回 `Result`，而且原因的类型要相同。
- `Result` 不会被不小心丢掉：单写一句 `writeFile(path, data)` 就是错误。前面加 `try`，失败会往上传；后面加 `.value!`，失败时程序就停下；前面加 `let _ =`，就是放过这个失败。
- `try` 也可以用在 `Option` 上，只要所在的函数返回的是 `Option`：遇到 `nil` 就往上传。
- `map` 和 `flatMap` 也能用在 `Result` 上，和可选值一样；`mapError` 和 `flatMapError` 则作用于原因。`number(s).mapError(f)` 的原因是 `f` 返回的类型，可以借此凑成 `try` 需要的类型。

有的函数可能失败，成功时却没有什么可返回的，它就返回 `Result<(), E>`。`()` 表示“什么都没有”，不写返回类型的函数，返回的就是它；它唯一的值也写作 `()`：

```
```

单独占一行的 `try` 会丢掉成功的值，只把失败往上传，这里的 `try writeFile(to, data)` 就是这样。

## 等待

用 `async` 声明的函数，可以用 `await` 等待一个还没有到的值；调用它，得到的是返回值的 `Promise`。

```
```

```
```

`sleep(seconds)` 是一个由定时器兑现的 Promise。数组里的两个调用同时在等，因为一个调用只会运行到它的第一个 `await`，然后就返回。在文件的顶层，不用套函数也可以 `await`：语句里可以，给变量求值的表达式里也可以，模块的顶层也一样。其余的内容，包括 `fetch`，见 [Promise.md](Promise.md)。

## 文本

双引号里的是 `Text`：一串字素，读者怎么数就怎么算，不管每个字素是由什么组成的。反引号里的模板也是 `Text`，`${value}` 的位置会换成那个值的文本。

```
```

```
```

位置按字素来数，查找也以完整的字素为单位：一家三口是一个字素，所以在里面找不到那个女人。其余的内容见 [Text.md](Text.md)，模式见 [RegExp.md](RegExp.md)。

还有几个函数可以把 `Text` 拆开或者拼起来：

```
```

```
```

`indexOf` 和 `Int64::parse` 返回的是 `Option`，因为要找的部分可能不存在，文本也可能不是数字。

`Int64::parse` 读的是 [`Bytes`](Bytes.md)，而 `s.bytes` 就是 `Text` 的 UTF-8。反过来用 `Text::fromUTF8(b)`，如果 `b` 不是 UTF-8，就得到 `nil`。

## 模块

每个文件都是一个模块。`use` 引入同一目录下的另一个文件，那个文件用 `export` 声明的东西，前面加上模块名就可以使用。其余的只归那个文件自己所有，例如这里的 `width`。别处的文件，用相对于当前文件的路径来引入，名字由你来起：`use geometry from './lib/shapes.tsugi'`。

`geometry.tsugi`:

```
```

`main.tsugi`:

```
```

```
```

只用点来写的变体不需要模块名：它属于哪个联合类型，从模式所匹配的值，或者从 `area` 接受的参数类型，就能知道。

和 JavaScript 一样，可以挑出模块里的几个名字，不加模块名直接使用，还可以换个名字：

```
```

模块也可以在完全不相干的地方。第一次编译程序时，`bin/tsugi` 会把它取回来，放在程序旁边的 `.tsugi/` 里，并把哈希值写进 `tsugi.lock`。这样，以后编译的和当初编译的就是同一份东西：

```
```

tsugi 仓库里的 [`modules/`](../modules/README.md) 目录有一些现成的模块：分数、任意精度浮点数、素数、CSV、版本号、按键排序的字典和集合，还有副本之间共享相同部分的字典和集合。

如果用 `--js` 编译，程序在 JavaScript 引擎上运行，那么模块还可以是 JavaScript 写的。JavaScript 没有类型，所以要在这边的文件里写明用到的每个函数是什么类型。其余的内容见 [JavaScript.md](JavaScript.md)：

```
```

这样的程序还可以对 JavaScript 求值：可以写 `JSValue::eval("6 * 7")`，也可以用 `JSWorld` 一段一段地求值，每一段声明的东西它都会保留。

访问控制只有 `export` 一种。在 `main.tsugi` 里写 `geometry.width(a, b)` 会报错：`` `geometry.width` is not exported by its module ``。导出的函数，参数和返回值里不能出现没有导出的类型。类型的字段随类型一起导出，`export extend Point { ... }` 则导出其中的函数。

标准库不需要 `use`，它的名字可以直接使用。不过，文件可以声明自己的 `say` 或 `log`，这时用 `STD::say` 和 `STD::log` 仍然能找到标准的那个。`use` 和 `export` 的全部内容见 [module.md](module.md)。

### 给 JavaScript 用的库

反过来也可以：JavaScript 能使用 tsugi 写的文件。文件导出什么，它就得到什么：

`shapes.tsugi`:

```
```

`tsugi build --lib --js shapes.tsugi` 会写出 `shapes.wasm`，并在旁边写出 `shapes.js` 和 `shapes.d.ts`。网页、Deno、Node 和 Bun 都可以像导入其他模块一样导入 `shapes.js`，`shapes.d.ts` 则是给 TypeScript 用的类型：

```
```

数字、`Bool`、`Text`、`Bytes` 和 `BigInt` 可以双向传递，`async` 函数返回 Promise，出错时得到的 `Error` 会说明错在哪里、是什么错。其余的内容见 [library.md](library.md)。

## 接下来

- [reference.md](reference.md) 写明了每一条规则。从这里开始，文档都是英文的。
- 每个标准类型都有自己的一页：[Integers.md](Integers.md)、[BigInt.md](BigInt.md)、[FloatingPoint.md](FloatingPoint.md)、[Bool.md](Bool.md)、[Text.md](Text.md)、[Bytes.md](Bytes.md)、[Array.md](Array.md)、[Dict.md](Dict.md)、[Set.md](Set.md)、[Sequence.md](Sequence.md)、[Optional.md](Optional.md)、[Result.md](Result.md)、[Promise.md](Promise.md) 和 [Tuple.md](Tuple.md)。
- [type.md](type.md) 是类型的地图，也包括 `enum` 和 `typealias`。程序里声明的东西，在 [Function.md](Function.md)、[struct.md](struct.md)、[union.md](union.md) 和 [trait.md](trait.md) 里逐一讲解。
- [flowcontrol.md](flowcontrol.md) 讲解 `if`、`match`、`for`、`while` 以及如何从中离开。
- [literals.md](literals.md) 和 [operators.md](operators.md) 列出了所有的字面量和运算符。
- [TODO.md](../TODO.md) 列出了 tsugi 还没有的东西。
