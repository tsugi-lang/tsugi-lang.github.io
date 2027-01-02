<!-- documents/tour.md of tsugi v0.8.2 -->

# tsugi 導覽

tsugi 是一種靜態型別、有垃圾回收的語言，具備代數資料型別、模式比對與型別推論，編譯成 WebAssembly。這份導覽用範例帶你走一遍，精確的規則請見 [reference.md](reference.md)（英文，後面連到的其他文件也是）。

要執行程式，先把它存成 `hello.tsugi`，然後：

```
```

## 第一步

```
```

```
```

這就是一個完整的程式。檔案頂層的陳述式會從第一個執行到最後一個。`say` 印出一個值，或是接連印出好幾個值，最後換行。註解從 `//` 開始，到行尾為止。

如果檔案的頂層沒有陳述式，只有宣告，程式就改從函式 `main` 開始。`main` 不接受任何東西，也不回傳任何東西，或者回傳一個 [`Result`](Toplevel.md#try-at-the-top)：

```
```

```
```

宣告 `main` 用的是 `let`，凡是有名字的東西都用它宣告。這份導覽的範例大多寫成這種形式，不過兩種都可以。只有交給編譯器的那個檔案，頂層才能有陳述式；程式分成好幾個檔案時，陳述式或 `main` 就放在實際執行的那一個裡。

## 值與變數

```
let main() {
  let answer = 42            // 推論為 Int64
  let ratio:F64 = 1.5       // 可以標註型別，但很少需要
  let ok = answer > 40 && ratio < 2.0
  let name = "tsugi"

  var count = 0              // `var` 可以賦值，`let` 不行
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

值前面的 `"0: "` 是標籤，讓你看到一行輸出，就能找到是哪個 `say` 印的。範例裡有兩個以上的 `say` 時，會照撰寫的順序從 0 開始編號。迴圈裡的 `say` 每跑一圈就印一次自己的標籤。

名字可以用任何文字來寫：`値段`、`café` 和 `π` 都是名字，`🍣` 也是。型別的名字以大寫字母開頭，其他名字則不然。`_` 寫在名字的位置上，卻不替任何東西命名，例如 `let _ = f()`。其餘請見 [names.md](names.md)。

基本型別有 `Int64`、`Float64`、`Bool` 和 `Text`。前兩種是數值型別，可以簡寫成 `I64` 和 `F64`。另外還有 `Float32`，也就是 `F32`。整數和浮點數絕不會在同一個運算裡混用，細節請見 [Integers.md](Integers.md) 和 [FloatingPoint.md](FloatingPoint.md)。

`let` 和 `var` 也可以寫在函式外面。這樣的變數只會建立一次，時間點就是它在頂層陳述式之間的位置，而且在 `main` 執行之前。檔案裡的每個函式都能使用它：

```
```

```
```

這些變數由上而下依序建立，所以可以用上面的來建立，但不能用下面的。

## 函式

函式是值。完整的寫法是用大括號：`{ (x:T, y:U):R in ... }`，依序是接受什麼、回傳什麼、`in`，然後是本體。

```
let main() {
  let add = { (x:I64, y:I64):I64 in x + y }
  let greet = { (name:Text):() in say("0: ", "hello, " ++ name) }

  greet("tsugi")
  say("1: ", add(1, 2))
  say("2: ", { (x:F64):F64 in x * x }(1.5))     // 當場呼叫
  say("3: ", typenameOf(add))
  say("4: ", typenameOf(greet))
  say("5: ", typenameOf({ say("Hello") }))
}
```

```
```

函式的型別，寫法和函式的開頭一樣：接受什麼，冒號，回傳什麼。`()` 是「什麼都沒有」，所以 `():()` 是不接受也不回傳任何東西的函式。

`let` 替函式取名字，就和替其他值取名字一樣，但函式還有更短的寫法：把參數和回傳型別移到大括號前面，緊接在名字後面，`in` 就不需要了。`let add(x:I64, y:I64):I64 { x + y }` 就是上面的 `add`，大多數函式都是這樣宣告的：

```
```

```
```

宣告時一定要寫參數的型別。如果函式不回傳任何東西，回傳型別可以省略。函式的值是本體最後一個運算式的值，或是由 `return` 提早交回的值。不回傳任何東西的函式會丟掉最後那個值。

所以結尾的 `return` 可寫可不寫，寫了也不算錯。本導覽省略了它，你的程式不必跟著省：下面每一對函式做的都是同一件事。

```
```

```
```

[return.tsugi](../examples/return.tsugi) 裡還有更多這樣的例子。

參數是 `let`，函式本體不能對它賦值，想改就另外準備自己的 `var`。宣告成 `var` 的參數則是呼叫端的變數本身，呼叫時要寫成 `var x`，函式對它做了什麼，呼叫端都看得到：

```
```

```
```

用大括號寫的函式，凡是從所在的地方就看得出來的，都可以省略：先是型別，再來是小括號，最後連名字也可以不要，用 `$0`、`$1` 代替。以下四個是同一個函式，一個比一個短：

```
```

```
```

這裡是 `apply` 說明了它要什麼：一個 `(I64, I64):I64`。第一種寫法自己把一切都說明了，所以放在哪裡都行。用大括號寫的函式，[後面](#functions-as-values)會再詳談。

最後一個參數可以是可變長度的，在型別後面加上 `...`。前面的參數配完之後，剩下的引數不管有幾個，就算一個都沒有，都會收成一個陣列：

```
```

```
```

`...xs` 會把序列展開，每個元素各成為一個引數。在陣列裡也一樣，例如 `[0, ...xs]`。

參數可以有預設值，呼叫時就能省略。有預設值的參數要放在最後。引數也可以用參數的名字來指定，這時順序不拘：

```
```

```
```

## 一切都是運算式

`if` 和 `match` 都會產生值，所以能放值的地方就能放它們。只是要二選一的 `if`，可以簡寫成 `cond ? a : b`。單獨一對大括號就是一個函式，所以想用幾個陳述式算出一個值時，就寫成函式，當場呼叫。

```
```

```
```

陳述式到行尾就結束。分號也有同樣的作用，不過只有想把兩個陳述式寫在同一行時才需要，像是 `say(a); say(b)`。區塊的值是最後一個運算式的值，除非後面跟著分號：`{ a; b }` 的值是 `b` 的值，`{ a; b; }` 則沒有值。

運算式可以跨好幾行，只要除了最後一行之外，每一行都斷在運算式中間。最簡單的做法就是以運算子結尾：

```
```

```
```

在小括號和中括號裡，換行沒有意義。凡是寫成清單的東西，最後一項後面都可以加逗號，一行一項的清單就能排得很整齊。在括號外面，以 `+`、`-`、`(`、`[` 或 `.` 開頭的新行會開始新的陳述式，因為這些符號都可以放在陳述式開頭。如果有一行的值沒有人使用，編譯器會拒絕，所以不小心寫錯會被抓出來，不會就這樣執行下去。

## 迴圈

`for` 會一個一個取出陣列的元素、`Text` 的字素，或是[範圍](Range.md)裡的整數：`a ..< b` 停在 `b` 之前，`a ... b` 則包含 `b`。範圍也是值，拿來當索引就能取出切片，例如 `xs[1 ..< 3]`。字典、集合和其他任何[序列](#sequences-and-sets)的元素，`for` 也是用同樣的方式取出。迴圈變數在每一圈都是全新的 `let`。

```
```

```
```

`while` 會一直重複，直到條件不再成立。`break` 離開迴圈，`continue` 直接進入下一圈。迴圈可以取名字，這兩者就能指明是哪一個迴圈。[flowcontrol.md](flowcontrol.md) 把這些都集中在一處。

```
```

```
```

## 聯合型別與 `match`

`union` 是一種型別，它的值是幾個選項當中的一個。選項寫成一個點加上小寫開頭的名字，還可以帶有欄位。

```
```

```
```

`area` 要的是 `Shape`，所以在那裡寫 `.circle(2)` 就夠了。如果看不出是哪個聯合型別，就把名字寫出來：`let s = Shape.circle(2)`。在模式裡只寫點一定沒問題，因為要比對的值是什麼型別，編譯器早就知道了。完整的說明在 [union.md](union.md)。

`match` 必須涵蓋每一種情況，少了哪一個，不管藏得多深，編譯器都會告訴你：`` `match` does not cover `.some(nil)` ``。模式可以巢狀，裡面可以放字面值、要繫結的名字，以及代表「什麼都行」的 `_`。一個分支可以有多個模式，中間用 `|` 隔開，例如 `0 | 1 => "few"`：

```
```

```
```

如果光靠模式還不夠，分支可以再加上守衛：在模式後面寫 `if` 和條件，條件裡可以使用模式繫結的名字。條件不成立時，就接著嘗試下面的分支。有守衛的分支不一定會被選中，所以沒有守衛的分支必須涵蓋每一種情況：

```
```

```
```

如果某個分支永遠不會被選中，因為它能比對到的值都被上面的分支拿走了，編譯器也會告訴你。

選項的欄位也可以用名字，而不是用位置來區分。這時要用名字指定，順序不拘，模式裡只需要寫出想要的欄位。有預設值的欄位可以省略。

```
```

```
```

## 列舉

`enum` 是選項只有名字的聯合型別。除了名字什麼都沒有，所以怎麼比較、排序、雜湊和印出來，編譯器早就知道了。

```
```

```
```

帶有欄位的聯合型別，只要欄位都支援，除了排序以外，這些功能也全部自動具備，結構也一樣：兩個值可以用 `==` 比較，可以當成字典的鍵，`say` 會照著建立它的寫法印出來。至於順序，要由程式用擴充來說明怎麼排。

## 結構

`struct` 是一種型別，它的值擁有每一個有名字的欄位。宣告欄位時前面加一個點，和在這個型別自己的函式裡讀取欄位時的寫法一樣。

```
struct Point { .x:I64, .y:I64 }

let add(a:Point, b:Point):Point {
  Point(a.x + b.x, a.y + b.y)
}

let main() {
  let p = Point(1, 2)                      // 照宣告的順序
  var q = add(p, Point(y: 20, x: 10))      // 加上名字，順序不拘
  say("0: ", q.x)
  say("1: ", q.y)

  q.x = 0                                  // 欄位可以賦值
  say("2: ", q.x)
}
```

```
```

和 Swift 一樣，型別的名字就是用來建立值的，沒有 `new`：`Point(1, 2)` 呼叫的是一個函式，也就是 `Point` 的[建構函式](#constructors)。不加標籤時，值會照宣告的順序放進各個欄位；加上標籤，順序就不拘，`Point(y: 20, x: 10)` 就是 `Point(x: 10, y: 20)`。標籤要嘛每個欄位都加，要嘛都不加。泛型結構的型別引數會從值推論出來，也可以自己寫明：`Pair<I64, I64>(1, 2)`。同一個值也可以寫成字面值 `Point { x: 1, y: 2 }`。

在模式裡，結構怎麼建立，就怎麼拆開。`Point(x: 0, y: y)` 比對 `x` 為 0 的值，並把它的 `y` 繫結到名字 `y`；`Point(x: 0)` 則不看 `y`。

最後一個欄位可以是可變長度的，在型別後面加上 `...`。不管其他欄位是怎麼給的，後面接著的那些沒有名字的值會收成一個陣列；如果一個都沒有，就是空陣列：

```
```

```
```

只有在這裡，有名字和沒名字的值才能並存，`Path("a", closed: false)` 是錯誤。

欄位可以有預設值，這時就能省略。每建立一個值，預設值都會重新計算，所以兩個結構絕不會共用同一個陣列。`x += 1` 是 `x = x + 1` 的簡寫。只要不是比較，每個二元運算子都有自己的這種形式：`-=`、`*=`、`/=`、`%=`、`**=`、`++=`、`&=`、`|=`、`~=`、`<|=`、`|>=`、`<<=` 和 `>>=`，會繞回的運算子也有 `&+=` 等等。對可選值來說，`x ??= y` 只在 `x` 沒有值時才賦值給它。

```
```

```
```

## 元組

元組就是用小括號括起來的兩個以上的值，本身就是一種型別，不必事先宣告。成員用位置取得，從 0 開始算。

```
let divmod(a:I64, b:I64):(I64, I64) { (a / b, a % b) }

let main() {
  let t = (1, "one", 2.5)
  say("0: ", t.0)
  say("1: ", t.1)
  say("2: ", t)

  let (q, r) = divmod(17, 5)       // 替成員取名字
  say("3: ", q)
  say("4: ", r)

  var x = 1
  var y = 2
  (x, y) = (y, x)                  // 兩者互換
  say("5: ", x)
  say("6: ", y)
}
```

```
```

成員也可以取名字，多一種取得的方式。名字不屬於型別的一部分：`(name:Text, value:I64)` 就是型別 `(Text, I64)`，其中一種的值也就是另一種的值。

```
```

```
```

只要成員都支援，元組就可以印出來、用 `==` 和 `<` 比較，也可以當成字典的鍵。放在 `var` 裡的元組，成員可以賦值，和結構的欄位一樣：`t.0 = 5`。

用小括號寫的模式可以在 `match` 和 `if let` 裡把元組拆開，`for` 也用同樣的方式替每個元素的成員取名字。接收元組的閉包也可以這樣拆開：`pairs.map { ((a, b)) in a + b }`。想同時對兩個值做 `match`，把它們放進元組就行了：

```
```

```
```

## 泛型

型別和函式都可以有型別參數。使用時不必寫型別引數，編譯器會推論出來。

```
```

```
```

## 型別的函式

宣告時把型別寫在名字前面，就能替那個型別加上自己的函式、變數和屬性：函式和變數用 `let`，屬性用 `get`。`let Point.plus(...)` 用的是點，要在值上呼叫，那個值在函式本體裡就是 `self`。`let Point::diagonal(...)` 用的是 `::`，屬於型別本身，變數 `let Point::origin` 也是。屬性 `get Point.norm:I64 { ... }` 在每次讀取時由值算出來，讀起來就像欄位：它不是函式，也不加 `()`。

`extend Point { ... }` 可以一次放進好幾個，每個都不必再寫型別的名字：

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

// 單獨寫一個時，型別寫在名字前面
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

在這種函式裡，`self` 就是呼叫它的那個值，`.x` 是 `self.x` 的簡寫：以點開頭的名字都屬於 `self`。函式也一樣，所以 `.plus(other)` 就是 `self.plus(other)`。同樣地，以 `::` 開頭的名字屬於型別：在這裡 `::origin` 就是 `Point::origin`。

`double` 會改變呼叫它的那個點，所以用 `var` 而不是 `let` 宣告，也只能在 `var` 上呼叫，`q` 就是 `var`。透過 `let` 什麼都改不了，不管是用 `double` 這樣的函式、用 `push`，還是對欄位或元素賦值。在用 `let` 宣告的函式裡，`self` 也是 `let`。

除了 `get` 還有 `set` 的屬性可以賦值。`set` 說明賦值時該做什麼，傳進來的值叫什麼名字由它自己決定：

```
```

```
```

下標決定 `value[i]` 是什麼意思。宣告時把中括號連同裡面要放的東西，一起包在小括號裡。和屬性一樣，它有 `get`，要能賦值就再加上 `set`：

```
```

```
```

一個型別可以有好幾個下標，像 `Week` 就有一個用名字查、一個用數字查。更多內容請見[參考手冊](reference.md#subscripts)。

任何型別都可以擴充，內建的也包括在內，想擴充幾次都行。泛型型別的擴充也是泛型：

```
```

```
```

標準型別的用法也一樣：`xs.count`、`xs.push(x)`、`text.splitted(",")`、`Float64::pi`。

型別可以取別名，也可以問它叫什麼名字：

```
```

```
```

`typealias` 不會產生新的型別：`Path` 就是 `[Point]`，名字也是這個。別名可以有自己的型別參數：有了 `typealias Try<T> = Result<T, Text>`，`Try<I64>` 就是 `Result<I64, Text>` 的另一個名字。`Type.name` 是型別的名字，以 `Text` 表示；在泛型函式裡，`T.name` 就是 `T` 實際所代表的型別的名字。

## 建構函式

建構函式就只是函式，它屬於某個型別，並建立那個型別的值。結構本來就有一個，接受它的各個欄位。任何型別都可以再加，寫成 `let Type::(...):Self`。型別的函式都是這樣宣告的，只是這裡 `::` 後面沒有名字，因為呼叫它用的就是型別自己的名字：

```
struct Point { .x:F64, .y:F64 }

let Point::(radius:F64, angle:F64):Self {
  Self(radius * F64::cos(angle), radius * F64::sin(angle))
}

let Point::(_:F64):Self { Self($0, $0) }

let Text::(stars:I64):Self { "*".repeated(stars) }

let main() {
  say("0: ", Point(3.0, 4.0))                 // 本來就有的那個
  say("1: ", Point(radius: 2.0, angle: 0.0))
  say("2: ", Point(1.0))
  say("3: ", Text(stars: 5))                  // 內建型別也有
}
```

```
```

`Self` 就是這個建構函式所屬的型別。一個型別可以有好幾個建構函式，呼叫時寫的參數名字決定用哪一個。其中可以有一個帶無名參數 `_` 的：這個參數只按位置給出，在函式本體裡寫作 `$0`；任何函式都可以這樣。在 `extend Point { ... }` 裡，建構函式寫成 `let ::(...):Self`。

`::` 很重要，因為 `Point` 是型別，不是函式。`Point(...)` 永遠是在呼叫建構函式，但 `Point` 本身不是建構函式，也不是別種值：不能拿來傳遞，也不能放進變數。需要函式的地方，就寫一個呼叫建構函式的函式：

```
```

```
```

建構函式如果不能保證給什麼都建立得出值，就回傳 `Self?`，也就是[可能不存在](#growing-arrays-and-maps)的值。另外，參數名字和所有欄位的名字相同的建構函式，會取代結構本來就有的那個。所以絕不會有奇數的 `Even`：

```
struct Even { .n:I64 }

let Even::(n:I64):Self? {
  n % 2 == 0 ? Self { n: n } : nil      // 大括號直接填入欄位
}

let main() {
  say("0: ", Even(4))
  say("1: ", Even(5))
}
```

```
```

其餘的規則見 [struct.md](struct.md#constructors)。

## 特徵

特徵（trait）列出型別可以承諾提供的函式。`extend Type:Trait` 替一個型別履行承諾，而 `T:Described` 這樣的限制條件，則讓泛型函式可以仰賴這個承諾。

```
```

```
```

執行的是哪一個 `describe`，在編譯程式時就由值的型別決定了。`List<T>` 的擴充涵蓋所有元素為 `Described` 的串列，對其他串列呼叫就是編譯錯誤。

特徵也可以要求型別本身的函式，寫成 `let ::name`。泛型函式透過型別參數來使用它，也就是 `T::zero()`：

```
```

```
```

`Self` 是做出承諾的那個型別：在第一個擴充裡是 `Int64`，在第二個裡是 `Text`。

擴充的函式，參數和回傳型別都必須和特徵完全相同，連 `...` 也不例外：特徵寫 `xs:I64...`，擴充就要照寫，寫成 `xs:[I64]` 是錯誤。

限制條件可以要求好幾個特徵，用 `&` 連接；同樣地，一個 `extend` 也可以履行好幾個特徵的承諾：

```
```

```
```

特徵也可以當成型別。`[Shape]` 裡的值可以是不同的型別，只要它們都有這個特徵：

```
```

```
```

不是每個特徵都能當成型別，請見 [trait.md](trait.md#a-trait-as-a-type)。如果有哪些種類是已知的，聯合型別能說明的更多。

### 標準特徵

有三件你熟悉的事，背後是語言內建的三個特徵：

| 特徵         | 它的函式                          | 支撐的功能              |
| ------------ | --------------------------------- | ----------------------- |
| `Equatable`  | `let .equals(b:Self):Bool`        | `==` 和 `!=`            |
| `Comparable` | `let .less(b:Self):Bool`          | `<`、`>`、`<=` 和 `>=`  |
| `Textable`   | `let .toText():Text`              | `say`、`print`          |

數字、`Bool`、`Text`、`Bytes`，以及它們的陣列，三個都已經實作好了。結構和聯合型別只要欄位都支援，不必多說就是 `Equatable` 和 `Textable`；`Comparable` 則要你說明怎麼比才有。替自己的型別實作其中任何一個，運算子和 `say` 就會照你寫的去做，對這個型別的陣列也一樣。

```
```

```
```

數字變成文字，靠的也是 `toText`：`(42).toText()` 是 `"42"`，一個 [Text](Text.md)，而 `(42).toText(radix: 16)` 是 `"2a"`。一個型別裡，同一個名字的函式只能有一個，所以你自己的特徵不能要求 `Int64` 再有另一個 `toText`。

`==` 會去問型別的 `equals`。`===` 則完全不問型別，它回答的是兩個值是不是同一個：數字要每個位元都相同，其他的則要正好是同一個物件。`!==` 則相反。

```
```

```
```

## 把函式當成值

函式可以傳遞、回傳，也可以存起來。`{ (x:T, y:U):R in ... }` 裡的型別通常不必寫，因為從使用的地方就看得出來：`{ x in x + n }`。如果完全不取名字，參數就是 `$0`、`$1`，依此類推。它可以使用周圍的 `let` 變數和參數。在需要函式的地方，運算子也是函式：`xs.reduce(0, +)` 就是 `xs.reduce(0, { $0 + $1 })`。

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
  say("1: ", twice(double)(3))          // 有名字的函式也是值
  say("2: ", twice({ x in x - 1 })(0))
  say("3: ", twice({ $0 * $0 })(3))
}
```

```
```

呼叫的最後一個引數如果是閉包，可以寫在呼叫後面；如果它是唯一的引數，連小括號都可以省略：

```
```

```
```

單獨一個 `$` 就是它所在的那個函式，所以 `$(...)` 會再呼叫自己一次。沒有名字的函式就是這樣呼叫自己的，有宣告名字的函式也可以這麼做：

```
```

```
```

名字永遠代表函式本身，小括號才是呼叫。標準函式如此，型別的函式也是如此：寫在值的後面時，名字代表的是已經帶著那個值的函式。想要一個以那個值為引數的函式，就寫閉包：`{ $0.trimmed() }`。只有型別的名字不是函式，不過在後面加上小括號，就會呼叫[它的某個建構函式](#constructors)。

```
let each<T>(xs:[T], f:(T):()) {
  var i = 0
  while i < xs.count {
    f(xs[i])
    i = i + 1
  }
}

let main() {
  each(["a", "b"], say)          // 是 `say` 本身，不是呼叫它
  var seen:[I64] = []
  each([1, 2, 3], seen.push)     // 這個陣列的 `push`
  say("0: ", seen)
  seen.push(4)
  say("1: ", ["  x ", " y"].map { $0.trimmed() })
}
```

```
```

## Bytes 與陣列

`[T]` 可以裝任意多個同一型別的值。`Bytes` 就是 `[Byte]`，裝的是位元組，也就是 0 到 255 的數字：檔案的內容在還沒有人說明是什麼意思之前就是它，在 JavaScript 裡會放進 `Uint8Array` 的也是它。它寫在單引號裡，可印出的 ASCII 以外的內容，都寫成跳脫序列。[陣列](Array.md)能做的，它都能做。`Bytes` 不是用來裝文字的，文字要用 [`Text`](Text.md)，寫在雙引號裡，也可以叫做 `String`，後面有[專門的一章](#text)。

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
  say("1: ", xs[2], " ", xs[-1])  // 從頭數，或從末尾數
  say("2: ", sum(xs ++ [9, 2, 6]))
  say("3: ", sum(xs.sliced(1, 3)))

  let squares = array(5) { i in i * i }
  say("4: ", squares[4])

  xs[0] = 100                 // 陣列的元素可以賦值
  say("5: ", sum(xs))

  let png = '\x89PNG\r\n\x1a\n'  // 每個 PNG 檔都是這樣開頭
  say("6: ", png.count)
  say("7: ", png[0].u8)       // 位元組的數值，型別是 U8
  say("8: ", png.sliced(1, 4))
  say("9: ", "次".bytes.map { $0.u8 })  // Text 的 UTF-8
  say("10: ", png.sliced(0, 4) == '\x89' ++ 'PNG')
}
```

```
```

陣列和結構都是值：賦值給另一個名字就會得到一份複本，不過要等其中一方被修改時才真的複製。所以透過一個名字做的修改，從另一個名字看不到。`Text` 則根本不會改變。想共用的東西，要透過[連結](Link.md) `T^` 持有。

## 會長大的陣列，以及字典

`push` 在陣列尾端加入元素，`pop` 從尾端取出。`[K:V]` 是用鍵查值的字典；寫法和陣列一樣，只是每一項裡都有 `:`，讀寫都用 `[ ]`。

型別的寫法和值的寫法相同：`[Text]` 是 `Text` 的陣列，`[Text:I64]` 是從 `Text` 到 `I64` 的字典。同樣的道理，`I64?` 是可能不存在的 `I64`，值是 `.some(n)` 或 `nil`；在需要它的地方只寫 `n`，會自動包成 `.some(...)`。它們的全名分別是 `Array<Text>`、`Dict<Text, I64>` 和 `Option<I64>`。

```
let main() {
  // 陣列從尾端長大
  var words:[Text] = []
  words.push("one")
  words.push("two")
  words.push("one")
  say("0: ", words)
  say("1: ", words.pop())
  say("2: ", words.count)

  // 字典用鍵查值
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

  // 空字典要寫明型別
  var seen:[I64:Bool] = [:]
  seen[42] = true
  say("10: ", seen.has(42))
}
```

```
```

讀取字典得到的是 `Option`，因為鍵可能不存在。有兩種簡短的寫法，省得每次都寫 `match`：`if let` 在有值時把它繫結到名字，再執行區塊；`a ?? b` 在 `a` 有值時就是那個值，沒有的話就是 `b`。另外兩種則是用來操作那個值：`a?.name` 在有值時是它的 `name`，結果是可選值；`a!` 就是那個值本身，沒有值的話程式會停下來。如果是 `var`，這兩種都可以就地修改：`ages["bob"]! += 1`。

```
```

```
```

`if let` 接受任何模式，例如 `if let .rect(w, h) = shape { ... }`。只寫一個名字是 `.some(name)` 的簡寫，只寫 `_` 是 `.some(_)` 的簡寫，只問有沒有值。`if let (a, b) = pair` 把可選值裡的元組拆開，`if let Point(x: x) = found` 則拆開結構。後面還可以接更多條件，各以逗號隔開，必須全部成立：`if let a = ages["ann"], a > 30 { ... }`。

自己寫的函式要給出可選值，做法也一樣：回傳值，或是 `nil`。變數要變成可選值，可以靠它的型別，也可以在名字後面加 `?`，這時它就是初始值那個型別的可選值。如果 `e` 裡有值，`e.map(f)` 就是把 `f` 套用在那個值上的結果；如果 `f` 本身就會給出可選值，則用 `e.flatMap(f)`：

```
```

```
```

其餘的請見 [Optional.md](Optional.md)。

`a <| b` 把兩個字典合成一個。兩邊都有的鍵，箭頭從哪一邊來，就用哪一邊的值，所以要用 `a` 的值就寫 `a |> b`。`a.merged(b)` 則接受一個函式，由它把兩個值變成一個：

```
```

```
```

字典會記住鍵第一次放進來的順序。只要是 `Hashable` 就能當鍵：數字、`Bool`、`Text`、`Bytes`，由它們組成的陣列、集合或元組，以及欄位全都是 `Hashable` 的結構或聯合型別。

## 序列與集合

陣列和字典都是序列，也就是可以逐一走訪元素的東西。每個序列都有 `map`、`filter`、`reduce` 和 `flatMap`，它們接受一個函式，給出一個陣列，`reduce` 給出的則是單一的值。集合裡同樣的值只會有一個，它也是序列。寫法就像沒有值的字典，`[3:, 1:]`，型別是 `[I64:]`。

```
```

```
```

這四個函式只寫了一次，是為特徵 `Sequence` 寫的，放在對特徵本身的擴充 `extend Sequence { ... }` 裡。你自己的型別只要說明怎麼走訪，就能全部擁有。做法請見 [Sequence.md](Sequence.md) 和 [trait.md](trait.md#extending-a-trait)。

## 輸入

程式會讀取三種東西：標準輸入、命令列和檔案。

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

- `input()` 是標準輸入剩下的所有內容，型別是 `Bytes`，因為沒有人說過它是文字。`Text::fromUTF8(data)` 會把它變成 `Text`，如果不是 UTF-8 就是 `nil`。
- `readLine()` 是標準輸入的下一行，型別是 `Bytes?`，不含換行字元，沒有下一行時就是 `nil`。它只等那一行，所以程式可以來一行就回應一行：`while let line = readLine() { say(line) }`。`T?` 是 `Option<T>` 的簡寫，這個標準型別的宣告是 `union Option<T> { .some(T), nil }`。
- `args()` 是命令列，型別是 `[Bytes]`，不包含程式自己的名字。檔名是 `Bytes` 或 `Text`。
- `readFile(path)` 是 `Result<Bytes, FileError>`：讀得到就是 `.ok(contents)`，讀不到就是 `.err(why)`。`Result` 也是標準型別，`union Result<T, E> { .ok(T), .err(E) }`，在[失敗](#failures)那一章會再詳談。`FileError` 是 `.notFound`、`.denied`、`.isDirectory`、`.noSpace` 和 `.other(n)` 其中之一，它的 `toText()` 會用文字說明原因。

## 輸出

`say` 寫到標準輸出，`eprint` 寫到標準錯誤。`writeFile` 寫入整個檔案，`exit` 結束程式，並把狀態碼交給執行它的人。`warn` 和 `die` 用來印出會說明自己來自程式哪裡的訊息，和 Perl 的一樣：`warn(x)` 會先寫 `copy.tsugi line 12: `，再寫 `x` 和換行；`die(status: n, message: m)` 用同樣的方式寫出 `m`，再以狀態碼 `n` 結束程式。

```
```

`exit` 和 `die` 永遠不會返回，所以上面的 `.err` 分支可以用它結尾，即使那裡要的是 `Bytes`。`writeFile` 會取代已經存在的檔案。它成功時沒有東西可以交回，只有失敗時才有原因，所以回傳 `Result<(), FileError>`。檔案太大、不能一次讀完時，用 [`File`](File.md) 分段讀取；數字太多、陣列裝不下時，放進 [`Buffer`](Buffer.md)。

`print` 是不換行的 `say`，用在一點一點拼起來的輸出；`eprint` 也一樣，只是寫到標準錯誤。

## 失敗

`nil` 告訴你沒有值，但不說為什麼。`Result<T, E>` 會說：它是 `.ok(value)`，或是帶著原因的 `.err(reason)`，原因是什麼型別由程式自己決定。

```
```

```
```

- `Result` 和其他聯合型別沒有兩樣，用 `match` 和 `if let .ok(n) = ...` 就能拆開。
- 如果是數字，`try digit(c)` 就是那個數字。如果不是，`number` 會立刻把那個 `.err` 回傳給自己的呼叫端。對 `Result` 使用 `try` 的函式，自己也必須回傳原因型別相同的 `Result`。
- `Result` 不會被不小心丟掉：單獨寫一句 `writeFile(path, data)` 就是錯誤。前面加上 `try`，失敗會往上傳；後面加上 `.value!`，失敗時程式就停下來；前面加上 `let _ =`，就是放過這個失敗。
- `try` 也可以用在 `Option` 上，前提是函式回傳的是 `Option`：遇到 `nil` 就往上傳。
- `map` 和 `flatMap` 用在 `Result` 上，就和用在可選值上一樣；`mapError` 和 `flatMapError` 則用在原因上。`number(s).mapError(f)` 的原因是 `f` 所給出的型別，可以用來配合 `try` 的要求。

可能失敗、但成功時沒有東西可以回傳的函式，回傳的是 `Result<(), E>`。`()` 是「什麼都沒有」的型別，沒寫回傳型別的函式就是這個型別，它唯一的值也寫作 `()`：

```
```

單獨一行的 `try`，成功時不留下任何東西，失敗時就往上傳，這裡的 `try writeFile(to, data)` 就是如此。

## 等待

用 `async` 宣告的函式可以用 `await` 等待還沒到的值，而呼叫它得到的是它回傳值的 `Promise`。

```
```

```
```

`sleep(seconds)` 是由計時器完成的 Promise。陣列裡的兩個呼叫是同時在等的，因為呼叫只會執行到第一個 `await` 就返回。檔案的頂層也可以直接 `await`，不必包在函式裡：可以寫在陳述式裡，也可以寫在建立變數的運算式裡，模組的也行。其餘的內容，包括 `fetch`，請見 [Promise.md](Promise.md)。

## 文字

雙引號之間是 `Text`：一連串的字素，照讀者的數法來數，不管它們是由什麼組成的。反引號之間的樣板也是 `Text`，`${value}` 的位置會放進那個值的文字。

```
```

```
```

位置以字素計算，搜尋的也是完整的字素：那一家人是一個字素，所以在裡面找不到那位女性。其餘的請見 [Text.md](Text.md)，正規表示式則請見 [RegExp.md](RegExp.md)。

有幾個函式可以把 `Text` 拆開，再組合起來：

```
```

```
```

`indexOf` 和 `Int64::parse` 回答的是 `Option`，因為要找的部分可能不在，文字也可能不是數字。

`Int64::parse` 讀的是 [`Bytes`](Bytes.md)，而 `s.bytes` 是 `Text` 的 UTF-8。`Text::fromUTF8(b)` 方向相反，如果 `b` 不是 UTF-8 就是 `nil`。

## 模組

每個檔案都是一個模組。`use` 會引入同一個目錄裡的另一個檔案，那個檔案用 `export` 宣告的東西，前面加上模組名稱就能使用。其餘的只屬於那個檔案自己，像這裡的 `width`。放在別處的檔案，就寫出從目前這個檔案過去的路徑，並取一個名字：`use geometry from './lib/shapes.tsugi'`。

`geometry.tsugi`:

```
```

`main.tsugi`:

```
```

```
```

只用點來寫的選項不需要模組名稱：從模式要比對的值，或是從 `area` 接受的型別，就能知道它屬於哪個聯合型別。

和 JavaScript 一樣，也可以挑出模組裡的幾個名字直接使用，用原來的名字或換一個都行：

```
```

模組也可以在完全不同的地方。第一次建置程式時，`bin/tsugi` 會去把它抓回來，存在程式旁邊的 `.tsugi/` 裡，並把雜湊值寫進 `tsugi.lock`，這樣以後建置出來的，就和當時建置的一樣：

```
```

tsugi 儲存庫的 [`modules/`](../modules/README.md) 資料夾裡有一些現成的模組可以先用：分數、任意精度浮點數、質數、CSV、版本號、依鍵的順序排列的字典與集合，還有複本之間共用相同部分的字典與集合。

用 `--js` 建置、給 JavaScript 引擎執行的程式，模組也可以是 JavaScript。JavaScript 沒有型別，所以要在檔案裡寫明用到的每個函式是什麼型別，其餘的請見 [JavaScript.md](JavaScript.md)：

```
```

這樣的程式也可以對 JavaScript 求值：可以寫 `JSValue::eval("6 * 7")`，也可以用 `JSWorld` 一段一段地求值，每一段宣告的東西它都會保留。

存取控制只有 `export` 這一種。在 `main.tsugi` 裡寫 `geometry.width(a, b)` 是錯誤，訊息是 `` `geometry.width` is not exported by its module ``；匯出的函式也不能接受或給出沒有匯出的型別。型別走到哪裡，欄位就跟到哪裡，而 `export extend Point { ... }` 會匯出裡面的函式。

標準函式庫不需要 `use`，名字可以直接使用。不過檔案也可以宣告自己的 `say` 或 `log`，這時用 `STD::say` 和 `STD::log` 還是找得到標準的那一個。`use` 和 `export` 的一切都在 [module.md](module.md) 裡。

### 給 JavaScript 用的函式庫

反過來也行：JavaScript 可以使用 tsugi 寫的檔案。檔案匯出什麼，它就得到什麼：

`shapes.tsugi`:

```
```

`tsugi build --lib --js shapes.tsugi` 會寫出 `shapes.wasm`，並在旁邊寫出 `shapes.js` 和 `shapes.d.ts`。網頁、Deno、Node 和 Bun 都可以像匯入其他模組一樣匯入 `shapes.js`，`shapes.d.ts` 則是給 TypeScript 用的型別：

```
```

數字、`Bool`、`Text`、`Bytes` 和 `BigInt` 可以雙向傳遞，`async` 函式會回傳 Promise，出錯時得到的 `Error` 會說明是什麼錯、錯在哪裡。其餘的請見 [library.md](library.md)。

## 接下來

- [reference.md](reference.md) 寫明了每一條規則。
- 每個標準型別都有自己的一頁：[Integers.md](Integers.md)、[BigInt.md](BigInt.md)、[FloatingPoint.md](FloatingPoint.md)、[Bool.md](Bool.md)、[Text.md](Text.md)、[Bytes.md](Bytes.md)、[Array.md](Array.md)、[Dict.md](Dict.md)、[Set.md](Set.md)、[Sequence.md](Sequence.md)、[Optional.md](Optional.md)、[Result.md](Result.md)、[Promise.md](Promise.md) 和 [Tuple.md](Tuple.md)。
- [type.md](type.md) 是型別的地圖，包括 `enum` 和 `typealias`；[Function.md](Function.md)、[struct.md](struct.md)、[union.md](union.md) 和 [trait.md](trait.md) 逐一說明程式可以宣告的東西。
- [flowcontrol.md](flowcontrol.md) 說明 `if`、`match`、`for`、`while` 以及如何從中離開。
- [literals.md](literals.md) 和 [operators.md](operators.md) 列出所有的字面值與運算子。
- [TODO.md](../TODO.md) 列出 tsugi 目前還沒有的功能。
