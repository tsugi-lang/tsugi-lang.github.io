<!-- documents/tour.md of tsugi v0.8.0 -->

# Un recorrido por tsugi

tsugi es un lenguaje de tipado estático y con recolección de basura, con tipos de datos algebraicos, coincidencia de patrones e inferencia de tipos, que se compila a WebAssembly. Este recorrido lo presenta con ejemplos. Las reglas exactas están en [reference.md](reference.md).

Para ejecutar un programa, guárdalo como `hello.tsugi` y escribe:

```
```

## Hola

```
```

```
```

Eso ya es un programa completo: las sentencias del nivel superior de un archivo se ejecutan de la primera a la última. `say` escribe un valor y un salto de línea, o varios valores seguidos. Los comentarios van desde `//` hasta el final de la línea.

Un archivo que solo declara cosas, sin ninguna sentencia en el nivel superior, empieza por su función `main`, que no recibe nada y no devuelve nada, o devuelve un [`Result`](Toplevel.md#try-at-the-top):

```
```

```
```

La declara `let`, que declara todo lo que tiene nombre. Casi todo este recorrido está escrito así, pero valen las dos formas. Solo el archivo que se le da al compilador puede tener sentencias en el nivel superior, de modo que, en un programa repartido en varios archivos, las sentencias, o el `main`, van en el que se ejecuta.

## Valores y variables

```
let main() {
  let answer = 42            // Int64, inferido
  let ratio:F64 = 1.5       // se puede anotar el tipo, pero rara vez hace falta
  let ok = answer > 40 && ratio < 2.0
  let name = "tsugi"

  var count = 0              // a un `var` se le puede asignar; a un `let`, no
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

El `"0: "` que precede a cada valor es una etiqueta, para saber qué `say` escribió cada línea de la salida: los ejemplos con más de un `say` los numeran desde 0, en el orden en que están escritos. Un `say` dentro de un bucle escribe su etiqueta en cada vuelta.

Un nombre puede estar en cualquier escritura: `値段`, `café` y `π` son nombres, y `🍣` también. El de un tipo empieza por mayúscula, y ningún otro lo hace. `_` va donde iría un nombre y no nombra nada: `let _ = f()`. El resto está en [names.md](names.md).

Los tipos básicos son `Int64`, `Float64`, `Bool` y `Text`. `I64` y `F64` son los nombres cortos de los dos numéricos, y también existe `Float32`, o `F32`. En una misma operación nunca se mezclan enteros y números de coma flotante. Lo que hacen está en [Integers.md](Integers.md) y [FloatingPoint.md](FloatingPoint.md).

`let` y `var` también se pueden usar fuera de las funciones. Una variable así se crea una sola vez, en el lugar que le toca entre las sentencias del nivel superior y antes de que se ejecute `main`, y la puede usar cualquier función del archivo:

```
```

```
```

Se crean de arriba abajo, así que una puede construirse a partir de las que tiene encima, pero no de las que tiene debajo.

## Funciones

Una función es un valor. En su forma completa, va entre llaves, `{ (x:T, y:U):R in ... }`: lo que recibe, lo que devuelve, `in` y su cuerpo.

```
let main() {
  let add = { (x:I64, y:I64):I64 in x + y }
  let greet = { (name:Text):() in say("0: ", "hello, " ++ name) }

  greet("tsugi")
  say("1: ", add(1, 2))
  say("2: ", { (x:F64):F64 in x * x }(1.5))     // llamada en el acto
  say("3: ", typenameOf(add))
  say("4: ", typenameOf(greet))
  say("5: ", typenameOf({ say("Hello") }))
}
```

```
```

El tipo de una función se escribe igual que el comienzo de la función: lo que recibe, dos puntos y lo que devuelve. `()` representa la nada, así que `():()` es una función que no recibe nada ni devuelve nada.

`let` da nombre a una función como a cualquier otro valor, y tiene una forma más corta de hacerlo. Los parámetros y el tipo de retorno pasan delante de la llave, justo después del nombre, y `in` ya no hace falta. `let add(x:I64, y:I64):I64 { x + y }` es la misma `add` de arriba, y así se declaran casi todas las funciones:

```
```

```
```

Una declaración lleva siempre los tipos de sus parámetros. El tipo de retorno se puede omitir si la función no devuelve nada. El valor de una función es el de la última expresión de su cuerpo, o el que un `return` devuelva antes. Una función que no devuelve nada descarta ese valor.

Así que un `return` al final es opcional, no un error. Este recorrido lo omite, pero tus programas no tienen por qué: las dos funciones de cada pareja hacen lo mismo.

```
```

```
```

En [return.tsugi](../examples/return.tsugi) hay más parejas como estas.

Un parámetro es un `let`: el cuerpo no puede asignarle nada, y si quiere cambiarlo trabaja con un `var` propio. En cambio, un parámetro declarado con `var` es la propia variable de quien llama. La llamada la pasa como `var x`, y quien llama ve lo que se hace con ella:

```
```

```
```

Una función entre llaves puede omitir lo que ya se sabe por el lugar donde está: los tipos, luego los paréntesis y, por último, también los nombres, con `$0` y `$1` en su lugar. Estas cuatro son la misma función, escrita cada vez más corta:

```
```

```
```

Aquí es `apply` quien dice lo que quiere, un `(I64, I64):I64`. La primera sirve en cualquier lugar, porque lo dice todo ella misma. Más sobre las funciones entre llaves, [más adelante](#functions-as-values).

El último parámetro puede ser variádico, con `...` después de su tipo. Es un array con todos los argumentos que siguen a los demás, aunque no haya ninguno:

```
```

```
```

`...xs` expande una secuencia: cada uno de sus elementos es un argumento. En un array hace lo mismo: `[0, ...xs]`.

Un parámetro puede tener un valor por defecto, y entonces la llamada puede omitirlo. Los que lo tienen van al final. Un argumento también se puede dar con el nombre de su parámetro, y entonces el orden da igual:

```
```

```
```

## Todo es una expresión

`if` y `match` producen valores, así que pueden ir donde pueda ir un valor; `cond ? a : b` es la forma corta de un `if` que elige entre dos. Unas llaves sueltas son una función, de modo que, para calcular un valor con unas cuantas sentencias, se escriben como función y se la llama en el acto.

```
```

```
```

Una sentencia termina con su línea. El punto y coma hace lo mismo, y solo hace falta para poner dos sentencias en una línea: `say(a); say(b)`. El valor de un bloque es el de su última expresión, salvo que la siga un punto y coma: `{ a; b }` vale lo que `b`, y `{ a; b; }` no tiene valor.

Una expresión puede ocupar varias líneas si todas menos la última acaban con ella a medias; lo más sencillo es acabarlas en un operador:

```
```

```
```

Dentro de paréntesis y corchetes, los saltos de línea no significan nada, y el último elemento de cualquier lista puede llevar una coma detrás, lo que mantiene ordenadas las listas de un elemento por línea. Fuera de ellos, una línea que empieza por `+`, `-`, `(`, `[` o `.` comienza una sentencia nueva, ya que con cualquiera de esos signos puede comenzar una. El compilador rechaza una línea cuyo valor no usa nadie, así que el descuido se detecta en lugar de ejecutarse.

## Bucles

`for` toma uno por uno los elementos de un array, los grafemas de un `Text` o los enteros de un [rango](Range.md): `a ..< b` se detiene antes de `b`, y `a ... b` lo incluye. Un rango también es un valor, y usado como índice toma una porción: `xs[1 ..< 3]`. `for` recorre igual los elementos de un mapa, de un conjunto o de cualquier otra [secuencia](#sequences-and-sets). La variable del bucle es un `let` nuevo en cada vuelta.

```
```

```
```

`while` repite mientras se cumpla una condición. `break` sale de un bucle y `continue` pasa a la vuelta siguiente. A un bucle se le puede poner nombre, y entonces cualquiera de los dos puede decir a qué bucle se refiere. En [flowcontrol.md](flowcontrol.md) está todo esto en un solo lugar.

```
```

```
```

## Uniones y `match`

Una `union` es un tipo cuyos valores son una de varias variantes. Una variante se escribe con un punto y un nombre que empieza en minúscula, y puede tener campos.

```
```

```
```

`area` espera un `Shape`, así que ahí basta con `.circle(2)`. Donde nada dice de qué unión se trata, hay que nombrarla: `let s = Shape.circle(2)`. En un patrón basta siempre con el punto, porque el tipo de lo que se compara ya se conoce. La historia completa está en [union.md](union.md).

`match` tiene que cubrir todos los casos, y el compilador dice cuál falta, por hondo que esté: `` `match` does not cover `.some(nil)` ``. Los patrones se anidan, y pueden contener literales, nombres que toman un valor, y `_` para “cualquier cosa”. Si una rama tiene varios, se separan con `|`, `0 | 1 => "few"`:

```
```

```
```

Una rama puede pedir más de lo que dice su patrón, con una guarda: `if` y una condición después del patrón, que puede usar los nombres que este introduce. Si la condición es falsa, se prueban las ramas de abajo. Una guarda no promete nada, así que las ramas que no la tienen deben cubrir por sí solas todos los casos:

```
```

```
```

El compilador también avisa si a una rama no se puede llegar nunca, porque las de arriba se quedan con todo lo que encaja en ella.

Los campos de una variante pueden tener nombres en lugar de posiciones. Entonces se dan por su nombre, en cualquier orden, y un patrón nombra solo los que le interesan. Un campo con valor por defecto se puede omitir.

```
```

```
```

## Enumeraciones

Un `enum` es una unión cuyas variantes son solo nombres. Como no hay nada más en ellas, el compilador ya sabe compararlas, ordenarlas, calcular su hash e imprimirlas.

```
```

```
```

Una unión con campos tiene todo eso menos el orden, siempre que lo tengan sus campos, y una estructura también: dos de ellas se pueden comparar con `==`, una puede ser clave de un mapa, y `say` la escribe tal como se crea. El orden lo tiene cuando el programa dice cuál es, con una extensión.

## Estructuras

Una `struct` es un tipo cuyos valores tienen todos los campos que declara, cada uno con su nombre. Un campo se declara con un punto, igual que se lee dentro de las funciones del propio tipo.

```
struct Point { .x:I64, .y:I64 }

let add(a:Point, b:Point):Point {
  Point(a.x + b.x, a.y + b.y)
}

let main() {
  let p = Point(1, 2)                      // en el orden declarado
  var q = add(p, Point(y: 20, x: 10))      // por nombre, en cualquier orden
  say("0: ", q.x)
  say("1: ", q.y)

  q.x = 0                                  // a los campos se les puede asignar
  say("2: ", q.x)
}
```

```
```

El nombre de un tipo es lo que crea sus valores, como en Swift, y no hay `new`: `Point(1, 2)` llama a una función, el [constructor](#constructors) de `Point`. Sin etiquetas, los valores son los campos en el orden en que se declararon. Con ellas, el orden es libre: `Point(y: 20, x: 10)` es `Point(x: 10, y: 20)`. O se nombran todos los campos o no se nombra ninguno. En una estructura genérica, los argumentos de tipo se deducen de los valores, o se escriben: `Pair<I64, I64>(1, 2)`. El mismo valor se puede escribir como literal: `Point { x: 1, y: 2 }`.

Un patrón desarma una estructura tal como se crea. `Point(x: 0, y: y)` encaja con una cuyo `x` es 0 y da nombre a su `y`, y `Point(x: 0)` no mira `y`.

El último campo puede ser variádico, con `...` después de su tipo. Es un array de los valores que vienen, sin nombre, después de los demás, se dieran estos como se dieran, y queda vacío si no viene ninguno:

```
```

```
```

Es el único lugar donde conviven valores con nombre y sin él: `Path("a", closed: false)` es un error.

Un campo puede tener un valor por defecto, y entonces se puede omitir. Ese valor se calcula de nuevo para cada estructura que se crea, así que dos nunca comparten un mismo array. `x += 1` es la forma corta de `x = x + 1`, y todos los demás operadores binarios que no son comparaciones tienen la suya: `-=`, `*=`, `/=`, `%=`, `**=`, `++=`, `&=`, `|=`, `~=`, `<|=`, `|>=`, `<<=` y `>>=`, además de `&+=` y los otros operadores que dan la vuelta al desbordarse. Con un opcional, `x ??= y` solo da un valor a `x` si no tiene ninguno.

```
```

```
```

## Tuplas

Una tupla son dos o más valores entre paréntesis, y es un tipo por sí misma: no hace falta declararla antes. A sus miembros se llega por su posición, contando desde cero.

```
let divmod(a:I64, b:I64):(I64, I64) { (a / b, a % b) }

let main() {
  let t = (1, "one", 2.5)
  say("0: ", t.0)
  say("1: ", t.1)
  say("2: ", t)

  let (q, r) = divmod(17, 5)       // nombres para los miembros
  say("3: ", q)
  say("4: ", r)

  var x = 1
  var y = 2
  (x, y) = (y, x)                  // intercambia los dos
  say("5: ", x)
  say("6: ", y)
}
```

```
```

A los miembros se les puede poner nombre, y eso da otra manera de llegar a ellos. Los nombres no forman parte del tipo: `(name:Text, value:I64)` es el tipo `(Text, I64)`, y un valor de uno lo es del otro.

```
```

```
```

Una tupla se imprime, se compara con `==` y `<` y puede ser clave de un mapa siempre que sus miembros puedan. Si está en una `var`, se puede asignar a sus miembros, como a los campos de una estructura: `t.0 = 5`.

Un patrón entre paréntesis desarma una tupla, en `match` y en `if let`, y `for` nombra de la misma manera los miembros de cada elemento. Lo mismo hace una clausura que recibe una: `pairs.map { ((a, b)) in a + b }`. Para hacer `match` con dos valores a la vez, ponlos en una tupla:

```
```

```
```

## Genéricos

Los tipos y las funciones pueden tener parámetros de tipo. Al usarlos no hace falta escribir los argumentos de tipo: se infieren.

```
```

```
```

## Las funciones de un tipo

A un tipo se le dan funciones y variables propias con `let`, y propiedades con `get`, escribiendo el tipo delante del nombre. `let Point.plus(...)`, con un punto, se llama sobre un valor, que en el cuerpo es `self`. `let Point::diagonal(...)`, con `::`, pertenece al tipo mismo, igual que una variable `let Point::origin`. Una propiedad, `get Point.norm:I64 { ... }`, se calcula a partir del valor cada vez que se lee, y se lee como un campo: no es una función ni lleva `()`.

`extend Point { ... }` reúne varias de una vez, cada una escrita sin el nombre del tipo:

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

// De una en una, el tipo va delante del nombre.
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

Dentro de una función así, `self` es el valor sobre el que se la llamó, y `.x` es la forma corta de `self.x`: un nombre que empieza por un punto pertenece a `self`. Vale también para sus funciones: `.plus(other)` es `self.plus(other)`. Del mismo modo, un nombre que empieza por `::` pertenece al tipo: aquí, `::origin` es `Point::origin`.

`double` cambia el punto sobre el que se la llama, así que se declara con `var` y no con `let`, y solo se puede llamar sobre un `var`, como lo es `q`. A través de un `let` no cambia nada, ni con una función como `double`, ni con `push`, ni asignando a un campo o a un elemento. En una función declarada con `let`, `self` también es un `let`.

A una propiedad también se le puede asignar si tiene un `set` junto a su `get`. El `set` dice qué hacer con el valor que recibe, y elige su nombre:

```
```

```
```

Un subíndice dice qué es `value[i]`. Se declara entre paréntesis, con los corchetes dentro y, en ellos, lo que se escribirá al usarlo. Como una propiedad, tiene un `get`, y también un `set` si se le puede asignar:

```
```

```
```

Un tipo puede tener varios, como `Week`, que tiene uno para un nombre y otro para un número; hay [más en la referencia](reference.md#subscripts).

Cualquier tipo se puede extender, también los que trae el lenguaje, y tantas veces como quieras. En un tipo genérico, la extensión también es genérica:

```
```

```
```

Los tipos estándar funcionan igual: `xs.count`, `xs.push(x)`, `text.splitted(",")`, `Float64::pi`.

A un tipo se le puede dar otro nombre, y preguntarle el suyo:

```
```

```
```

`typealias` no crea un tipo nuevo: un `Path` es un `[Point]`, y ese es su nombre. Un alias puede tener sus propios parámetros de tipo: con `typealias Try<T> = Result<T, Text>`, `Try<I64>` es otro nombre de `Result<I64, Text>`. `Type.name` es el nombre de un tipo, en forma de `Text`; dentro de una función genérica, `T.name` es el nombre de lo que `T` sea en ese momento.

## Constructores

Un constructor no es más que una función: una que pertenece a un tipo y crea un valor de ese tipo. Una estructura ya trae uno, que recibe sus campos. A cualquier tipo se le pueden dar más, con `let Type::(...):Self`. Así se declaran todas las funciones de un tipo, solo que aquí no hay ningún nombre después de `::`, porque lo que lo llama es el nombre del propio tipo:

```
struct Point { .x:F64, .y:F64 }

let Point::(radius:F64, angle:F64):Self {
  Self(radius * F64::cos(angle), radius * F64::sin(angle))
}

let Point::(_:F64):Self { Self($0, $0) }

let Text::(stars:I64):Self { "*".repeated(stars) }

let main() {
  say("0: ", Point(3.0, 4.0))                 // el que ya trae
  say("1: ", Point(radius: 2.0, angle: 0.0))
  say("2: ", Point(1.0))
  say("3: ", Text(stars: 5))                  // también en los integrados
}
```

```
```

`Self` es el tipo al que pertenece el constructor. Un tipo puede tener varios, y los nombres de los parámetros indican en la llamada cuál es. Uno de ellos puede tener un parámetro sin nombre, `_`, que se da solo por su posición y que en el cuerpo se escribe `$0`; cualquier función puede tenerlo. Dentro de `extend Point { ... }`, un constructor se declara como `let ::(...):Self`.

El `::` importa, porque `Point` es un tipo y no una función. `Point(...)` llama siempre a un constructor, pero `Point` a solas no es un constructor, ni un valor de ninguna otra clase: no se puede pasar como argumento ni guardar en una variable. Donde haga falta una función, escribe una que llame al constructor:

```
```

```
```

Un constructor que no siempre puede crear un valor con lo que se le da devuelve un `Self?`, un valor que [puede faltar](#growing-arrays-and-maps). Y uno cuyos parámetros tienen los nombres de todos los campos ocupa el lugar del que la estructura ya trae. Así, ningún `Even` es impar:

```
struct Even { .n:I64 }

let Even::(n:I64):Self? {
  n % 2 == 0 ? Self { n: n } : nil      // las llaves rellenan los campos sin más
}

let main() {
  say("0: ", Even(4))
  say("1: ", Even(5))
}
```

```
```

El resto de las reglas está en [struct.md](struct.md#constructors).

## Traits

Un trait nombra funciones que un tipo puede comprometerse a tener. `extend Type:Trait` cumple el compromiso para un tipo, y una restricción como `T:Described` permite que una función genérica cuente con él.

```
```

```
```

Qué `describe` se ejecuta lo decide el tipo del valor al compilar el programa. La extensión de `List<T>` abarca todas las listas cuyos elementos son `Described`; pedírselo a una lista de otra cosa es un error de compilación.

Un trait también puede pedir una función del tipo mismo, `let ::name`. Una función genérica llega a ella por medio de su parámetro de tipo, `T::zero()`:

```
```

```
```

`Self` es el tipo que asume el compromiso: `Int64` en la primera extensión, `Text` en la segunda.

La función de una extensión tiene exactamente los parámetros y el resultado que dice el trait, `...` incluido: donde el trait escribe `xs:I64...`, la extensión también, y `xs:[I64]` ahí es un error.

Una restricción puede pedir varios traits, unidos con `&`, y del mismo modo un solo `extend` puede cumplir los compromisos de varios:

```
```

```
```

Un trait también puede ser un tipo. Un `[Shape]` contiene valores de tipos distintos, todos con ese trait:

```
```

```
```

No todos los traits pueden serlo: véase [trait.md](trait.md#a-trait-as-a-type). Donde los casos se conocen, una unión dice más.

### Los traits estándar

Tres cosas conocidas se apoyan en tres traits que vienen con el lenguaje:

| Trait        | Su función                        | Está detrás de          |
| ------------ | --------------------------------- | ----------------------- |
| `Equatable`  | `let .equals(b:Self):Bool`        | `==` y `!=`             |
| `Comparable` | `let .less(b:Self):Bool`          | `<`, `>`, `<=` y `>=`   |
| `Textable`   | `let .toText():Text`              | `say`, `print`          |

Los números, `Bool`, `Text`, `Bytes` y los arrays de todos ellos ya implementan los tres. Una estructura o una unión es `Equatable` y `Textable` sin que haya que decirlo, si lo son sus campos, y `Comparable` solo si dices cómo. Implementa cualquiera de ellos para un tipo tuyo, y los operadores y `say` harán lo que hayas escrito, con él y con sus arrays.

```
```

```
```

`toText` es también la manera de convertir un número en texto: `(42).toText()` es `"42"`, un [Text](Text.md), y `(42).toText(radix: 16)` es `"2a"`. Un tipo solo puede tener una función con un mismo nombre, así que un trait tuyo no puede pedirle a `Int64` otro `toText`.

`==` le pregunta al `equals` del tipo. `===` no le pregunta nada al tipo: dice si dos valores son idénticos, el mismo número bit a bit o exactamente el mismo objeto, y `!==`, que no lo son.

```
```

```
```

## Las funciones como valores

Las funciones se pueden pasar, devolver y guardar. En `{ (x:T, y:U):R in ... }` se suelen omitir los tipos, porque se deducen del lugar donde se usa la función: `{ x in x + n }`. Si no se da ningún nombre, los parámetros son `$0`, `$1` y así sucesivamente. Una función así puede usar las variables `let` y los parámetros que la rodean. Un operador también es una función donde se espera una: `xs.reduce(0, +)` es `xs.reduce(0, { $0 + $1 })`.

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
  say("1: ", twice(double)(3))          // también vale una función con nombre
  say("2: ", twice({ x in x - 1 })(0))
  say("3: ", twice({ $0 * $0 })(3))
}
```

```
```

Una clausura que es el último argumento de una llamada se puede escribir después de ella, y si es el único, los paréntesis sobran:

```
```

```
```

`$` a solas es la función en la que está escrito, de modo que `$(...)` la llama otra vez. Así se llama a sí misma una función sin nombre, y una declarada puede hacer lo mismo:

```
```

```
```

Un nombre es siempre la función misma, y lo que la llama son los paréntesis. Vale para las funciones estándar y para las de un tipo: detrás de un valor, el nombre da la función con ese valor ya incorporado. Para recibir el valor como argumento está la clausura, `{ $0.trimmed() }`. La única excepción es el nombre de un tipo: no es una función, aunque con paréntesis detrás llama a [uno de sus constructores](#constructors).

```
let each<T>(xs:[T], f:(T):()) {
  var i = 0
  while i < xs.count {
    f(xs[i])
    i = i + 1
  }
}

let main() {
  each(["a", "b"], say)          // el propio `say`, no una llamada
  var seen:[I64] = []
  each([1, 2, 3], seen.push)     // el `push` de este array
  say("0: ", seen)
  seen.push(4)
  say("1: ", ["  x ", " y"].map { $0.trimmed() })
}
```

```
```

## Bytes y arrays

`[T]` contiene cualquier cantidad de valores de un tipo. `Bytes` es un `[Byte]` y contiene bytes, números del 0 al 255: lo que hay en un archivo antes de que alguien diga qué significa, y lo que JavaScript guardaría en un `Uint8Array`. Se escribe entre comillas simples, y todo lo que no sea ASCII imprimible va como secuencia de escape. Tiene además todo lo que tiene un [array](Array.md). `Bytes` no es para palabras: para eso está [`Text`](Text.md), entre comillas dobles, que también se llama `String` y tiene [su propio capítulo](#text).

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
  say("1: ", xs[2], " ", xs[-1])  // desde el principio, o desde el final
  say("2: ", sum(xs ++ [9, 2, 6]))
  say("3: ", sum(xs.sliced(1, 3)))

  let squares = array(5) { i in i * i }
  say("4: ", squares[4])

  xs[0] = 100                 // en un array se puede escribir
  say("5: ", sum(xs))

  let png = '\x89PNG\r\n\x1a\n'  // así empieza todo archivo PNG
  say("6: ", png.count)
  say("7: ", png[0].u8)       // el número de un byte, un U8
  say("8: ", png.sliced(1, 4))
  say("9: ", "次".bytes.map { $0.u8 })  // el UTF-8 de un Text
  say("10: ", png.sliced(0, 4) == '\x89' ++ 'PNG')
}
```

```
```

Los arrays y las estructuras son valores: asignar uno a otro nombre da una copia, que solo se hace cuando uno de los dos cambia, así que un cambio hecho a través de un nombre no se ve desde el otro. Un `Text` no cambia nunca. Lo que se quiere compartir se guarda detrás de un [enlace](Link.md), `T^`.

## Arrays que crecen, y mapas

`push` añade al final de un array y `pop` quita de él. Un `[K:V]` lleva de claves a valores: se escribe como un array con un `:` en cada entrada, y se lee y se modifica con `[ ]`.

Los tipos se escriben igual que sus valores: `[Text]` es un array de `Text`, y `[Text:I64]`, un mapa de `Text` a `I64`. Con la misma idea, `I64?` es un `I64` que puede faltar, `.some(n)` o `nil`; donde se espera uno, un simple `n` se mete solo en `.some(...)`. Sus nombres completos son `Array<Text>`, `Dict<Text, I64>` y `Option<I64>`.

```
let main() {
  // Un array crece por el final.
  var words:[Text] = []
  words.push("one")
  words.push("two")
  words.push("one")
  say("0: ", words)
  say("1: ", words.pop())
  say("2: ", words.count)

  // Un mapa lleva de claves a valores.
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

  // Un mapa vacío necesita que se diga su tipo.
  var seen:[I64:Bool] = [:]
  seen[42] = true
  say("10: ", seen.has(42))
}
```

```
```

Leer un mapa da un `Option`, porque puede que la clave no esté. Dos formas cortas ahorran escribir un `match` cada vez: `if let` ejecuta su bloque cuando hay un valor, y le pone el nombre que digas; `a ?? b` es el valor de `a` si lo tiene, y `b` si no. Otras dos son para hacer algo con él: `a?.name` es el `name` del valor si lo hay, como opcional, y `a!` es el valor mismo, y detiene el programa si no hay ninguno. En un `var`, ambas lo cambian donde está: `ages["bob"]! += 1`.

```
```

```
```

`if let` acepta cualquier patrón, `if let .rect(w, h) = shape { ... }`. Un nombre a solas es la forma corta de `.some(name)`, y un `_` a solas, la de `.some(_)`, que solo pregunta si hay un valor. `if let (a, b) = pair` desarma una tupla que está en un opcional, e `if let Point(x: x) = found`, una estructura. Pueden seguir más condiciones, cada una tras una coma, y todas tienen que cumplirse: `if let a = ages["ann"], a > 30 { ... }`.

Una función tuya da un opcional de la misma manera: devuelve el valor, o `nil`. Una variable es opcional por su tipo, o por un `?` detrás de su nombre, que la hace opcional de lo que sea el valor. `e.map(f)` es `f` aplicada al valor de `e`, si lo hay, y `e.flatMap(f)` es para una `f` que ya da un opcional:

```
```

```
```

El resto está en [Optional.md](Optional.md).

`a <| b` hace de dos mapas uno. Cuando una clave está en los dos, la flecha sale del mapa cuyo valor se queda, así que `a |> b` conserva el de `a`. Y `a.merged(b)` recibe una función que hace de los dos valores uno:

```
```

```
```

Un mapa recuerda el orden en que se pusieron sus claves por primera vez. Una clave puede ser cualquier cosa `Hashable`: un número, un `Bool`, un `Text`, un `Bytes`, un array, un conjunto o una tupla de todo eso, y una estructura o una unión cuyos campos lo sean todos.

## Secuencias y conjuntos

Los arrays y los mapas son secuencias: cosas cuyos elementos se pueden recorrer. Toda secuencia tiene `map`, `filter`, `reduce` y `flatMap`, que reciben una función y dan un array o, en el caso de `reduce`, un solo valor. Un conjunto contiene cada valor una sola vez, y también es una secuencia. Se escribe como un mapa sin los valores, `[3:, 1:]`, y su tipo es `[I64:]`.

```
```

```
```

Esas cuatro funciones están escritas una sola vez, para el trait `Sequence`, en una extensión del propio trait: `extend Sequence { ... }`. Un tipo tuyo las tiene en cuanto dice cómo recorrerlo. En [Sequence.md](Sequence.md) y [trait.md](trait.md#extending-a-trait) se explica cómo.

## Entrada

Un programa lee tres cosas: la entrada estándar, su línea de comandos y archivos.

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

- `input()` es todo lo que queda en la entrada estándar, como `Bytes`, ya que nadie ha dicho que sea texto. `Text::fromUTF8(data)` es el `Text` que contiene, o `nil` si no es UTF-8.
- `readLine()` es la línea siguiente, como un `Bytes?` sin el salto de línea, y `nil` cuando no quedan más. Solo espera esa línea, así que un programa puede responder a cada una a medida que llega: `while let line = readLine() { say(line) }`. `T?` es la forma corta de `Option<T>`, un tipo estándar declarado como `union Option<T> { .some(T), nil }`.
- `args()` es la línea de comandos como un `[Bytes]`, sin el nombre del propio programa. El nombre de un archivo es `Bytes` o un `Text`.
- `readFile(path)` es un `Result<Bytes, FileError>`: `.ok(contents)`, o `.err(why)` si el archivo no se puede leer. `Result` es otro tipo estándar, `union Result<T, E> { .ok(T), .err(E) }`, del que se dice más en [Fallos](#failures). Un `FileError` es `.notFound`, `.denied`, `.isDirectory`, `.noSpace` u `.other(n)`, y su `toText()` es el motivo en palabras.

## Salida

`say` escribe en la salida estándar y `eprint` en la de errores, `writeFile` escribe un archivo entero, y `exit` termina el programa con un código de salida para quien lo ejecutó. `warn` y `die` son para mensajes que dicen de qué lugar del programa vienen, como los de Perl: `warn(x)` escribe `copy.tsugi line 12: ` antes de `x` y un salto de línea después, y `die(status: n, message: m)` escribe `m` de la misma manera y luego termina el programa con el código de salida `n`.

```
```

`exit` y `die` nunca regresan, y por eso la rama `.err` de arriba puede acabar en uno de ellos donde se espera un `Bytes`. `writeFile` reemplaza el archivo si ya existe. Cuando funciona no tiene nada que devolver, y cuando no, solo un motivo, así que devuelve un `Result<(), FileError>`. Un archivo demasiado grande para leerlo entero es un [`File`](File.md), que se lee por partes, y los números que no caben en un array van en un [`Buffer`](Buffer.md).

`print` es `say` sin el salto de línea, para una salida que se va armando poco a poco, y `eprint` es lo mismo en la salida de errores.

## Fallos

`nil` dice que no hay valor, pero no por qué. `Result<T, E>` sí: es `.ok(value)`, o `.err(reason)`, con un motivo del tipo que el programa quiera.

```
```

```
```

- `Result` es una unión como cualquier otra: `match` e `if let .ok(n) = ...` la desarman.
- `try digit(c)` es el dígito, si lo hay. Si no, `number` devuelve ese `.err` de inmediato a quien la llamó. Una función que usa `try` con un `Result` debe devolver también un `Result`, con el mismo tipo de motivo.
- Un `Result` no se descarta por descuido: `writeFile(path, data)` a solas es un error. `try` delante pasa hacia arriba un fallo, `.value!` detrás detiene el programa si hay un fallo, y `let _ =` delante lo deja pasar.
- `try` también funciona con un `Option`, en una función que devuelve uno: un `nil` se pasa hacia arriba.
- `map` y `flatMap` funcionan con un `Result` como con un opcional, y `mapError` y `flatMapError`, con su motivo: en `number(s).mapError(f)`, el motivo es del tipo que da `f`, que puede ser justo lo que `try` necesita.

Una función que puede fallar, pero que no tiene nada que devolver cuando no falla, devuelve un `Result<(), E>`. `()` es el tipo de la nada, el que tiene una función sin tipo de retorno, y se escribe igual que su único valor:

```
```

Un `try` en su propia línea no conserva nada de un éxito y pasa hacia arriba un fallo, como aquí `try writeFile(to, data)`.

## Esperar

Una función declarada con `async` puede esperar, con `await`, un valor que todavía no está, y llamarla da la `Promise` de lo que devuelve.

```
```

```
```

`sleep(seconds)` es una Promise que resuelve un temporizador. Las dos llamadas del array esperan al mismo tiempo: una llamada avanza hasta su primer `await` y regresa. Un archivo puede usar `await` en su nivel superior, sin ninguna función alrededor: entre sus sentencias y en aquello de lo que se hacen sus variables, incluso en un módulo. El resto, y también `fetch`, está en [Promise.md](Promise.md).

## Texto

Entre comillas dobles hay un `Text`: grafemas, tal como los cuenta quien lee, estén hechos de lo que estén hechos. Una plantilla, entre acentos graves, también es un `Text`, con el texto de un valor en el lugar de `${value}`.

```
```

```
```

Las posiciones se cuentan en grafemas, y lo que se busca son grafemas enteros: la familia es uno solo, así que dentro no se encuentra ninguna mujer. El resto está en [Text.md](Text.md), y los patrones, en [RegExp.md](RegExp.md).

Unas cuantas funciones desarman un `Text` y lo vuelven a armar:

```
```

```
```

`indexOf` e `Int64::parse` responden con un `Option`, porque puede que lo buscado no esté y que el texto no sea un número.

`Int64::parse` lee [`Bytes`](Bytes.md), y `s.bytes` es el UTF-8 de un `Text`. `Text::fromUTF8(b)` va en sentido contrario, y es `nil` cuando `b` no es UTF-8.

## Módulos

Cada archivo es un módulo. `use` trae otro archivo del mismo directorio, y lo que ese archivo declara con `export` se escribe con el nombre del módulo delante. Lo demás es solo suyo, como aquí `width`. Un archivo que está en otro sitio se usa por su ruta desde el archivo que lo pide, con un nombre elegido ahí mismo: `use geometry from './lib/shapes.tsugi'`.

`geometry.tsugi`:

```
```

`main.tsugi`:

```
```

```
```

Una variante escrita solo con el punto no necesita el nombre del módulo: la unión a la que pertenece se conoce por el valor del patrón, o por lo que recibe `area`.

Algunos nombres de un módulo se pueden usar sin nada delante, como en JavaScript, cada uno con su propio nombre o con otro:

```
```

Un módulo puede estar en un sitio completamente distinto. `bin/tsugi` lo descarga la primera vez que se compila el programa, lo guarda en `.tsugi/`, junto al programa, y escribe su hash en `tsugi.lock`, para que lo que se compile después sea lo mismo que se compiló entonces:

```
```

La carpeta [`modules/`](../modules/README.md) del repositorio de tsugi tiene unos cuantos para empezar: fracciones, números de coma flotante de cualquier precisión, primos, CSV, números de versión, mapas y conjuntos ordenados por sus claves, y otros cuyas copias comparten lo que tienen en común.

Y en un programa compilado con `--js`, para un motor de JavaScript, un módulo puede ser JavaScript. Como no tiene tipos, es el archivo el que dice de qué tipo es cada función que usa. El resto está en [JavaScript.md](JavaScript.md):

```
```

Un programa así también puede evaluar JavaScript: con `JSValue::eval("6 * 7")`, o trozo a trozo en un `JSWorld`, que conserva lo que declara cada trozo.

`export` es el único control de acceso. En `main.tsugi`, `geometry.width(a, b)` es un error, `` `geometry.width` is not exported by its module ``, y una función exportada no puede recibir ni dar un tipo que no lo esté. Los campos de un tipo van adonde va el tipo, y `export extend Point { ... }` exporta las funciones que contiene.

La biblioteca estándar no necesita `use`. Sus nombres se usan sin nada delante, pero un archivo puede declarar su propio `say` o su propio `log`, y con `STD::say` y `STD::log` se sigue llegando a los estándar. Todo sobre `use` y `export`, en [module.md](module.md).

### Una biblioteca para JavaScript

También funciona al revés: JavaScript puede usar un archivo de tsugi. Lo que el archivo exporta es lo que recibe:

`shapes.tsugi`:

```
```

`tsugi build --lib --js shapes.tsugi` escribe `shapes.wasm` y, a su lado, `shapes.js`, que una página, Deno, Node y Bun importan como cualquier otro módulo, y `shapes.d.ts`, con los tipos para TypeScript:

```
```

Los números, `Bool`, `Text`, `Bytes` y `BigInt` pasan en ambos sentidos, una función `async` da una Promise, y un fallo es un `Error` que dice qué ha ido mal y dónde. El resto está en [library.md](library.md).

## Por dónde seguir

- [reference.md](reference.md) recoge todas las reglas. De aquí en adelante, la documentación está en inglés.
- Cada tipo estándar tiene su propia página: [Integers.md](Integers.md), [BigInt.md](BigInt.md), [FloatingPoint.md](FloatingPoint.md), [Bool.md](Bool.md), [Text.md](Text.md), [Bytes.md](Bytes.md), [Array.md](Array.md), [Dict.md](Dict.md), [Set.md](Set.md), [Sequence.md](Sequence.md), [Optional.md](Optional.md), [Result.md](Result.md), [Promise.md](Promise.md) y [Tuple.md](Tuple.md).
- [type.md](type.md) es el mapa de los tipos, con `enum` y `typealias`; [Function.md](Function.md), [struct.md](struct.md), [union.md](union.md) y [trait.md](trait.md) repasan lo que declara un programa.
- [flowcontrol.md](flowcontrol.md) recorre `if`, `match`, `for`, `while` y lo que sale de ellos.
- [literals.md](literals.md) y [operators.md](operators.md) enumeran todos los literales y operadores.
- [TODO.md](../TODO.md) enumera lo que tsugi todavía no tiene.
