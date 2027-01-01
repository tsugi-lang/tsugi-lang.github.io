<!-- documents/tour.md of tsugi v0.8.1 -->

# Um tour pelo tsugi

tsugi é uma linguagem de tipagem estática, com coleta de lixo, tipos de dados algébricos, pattern matching e inferência de tipos, compilada para WebAssembly. Este tour passa por ela com exemplos. As regras exatas estão em [reference.md](reference.md).

Para executar um programa, salve-o como `hello.tsugi` e digite:

```
```

## Olá

```
```

```
```

Isso é um programa inteiro: as instruções no nível mais alto de um arquivo são executadas da primeira à última. `say` escreve um valor e uma quebra de linha, ou vários valores, um depois do outro. Os comentários vão de `//` até o fim da linha.

Um arquivo que só faz declarações, sem nenhuma instrução no nível mais alto, começa pela função `main`, que não recebe nada e não devolve nada, ou devolve um [`Result`](Toplevel.md#try-at-the-top):

```
```

```
```

`let` declara `main`, assim como declara tudo o que tem nome. A maior parte deste tour está escrita dessa forma, mas tanto faz. Só o arquivo entregue ao compilador pode ter instruções no nível mais alto. Por isso, um programa dividido em vários arquivos deixa as instruções, ou o `main`, naquele que é executado.

## Valores e variáveis

```
let main() {
  let answer = 42            // Int64, inferido
  let ratio:F64 = 1.5       // pode-se anotar o tipo, mas raramente é preciso
  let ok = answer > 40 && ratio < 2.0
  let name = "tsugi"

  var count = 0              // `var` aceita atribuição, `let` não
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

O `"0: "` antes de cada valor é um rótulo, que serve para ligar uma linha da saída ao `say` que a escreveu. Os exemplos com mais de um `say` os numeram a partir de 0, na ordem em que aparecem no código. Um `say` dentro de um laço escreve o seu rótulo a cada volta.

Um nome pode estar em qualquer escrita: `値段`, `café` e `π` são nomes, e `🍣` também. O de um tipo começa com maiúscula, e nenhum outro começa assim. `_` fica no lugar de um nome e não dá nome a nada: `let _ = f()`. O resto está em [names.md](names.md).

Os tipos básicos são `Int64`, `Float64`, `Bool` e `Text`. `I64` e `F64` são nomes mais curtos para os dois tipos numéricos. Existe também um `Float32`, ou `F32`. Inteiros e números de ponto flutuante nunca se misturam em uma operação; os detalhes estão em [Integers.md](Integers.md) e [FloatingPoint.md](FloatingPoint.md).

`let` e `var` também podem ficar fora de qualquer função. Uma variável dessas é criada uma única vez, na sua posição entre as instruções do nível mais alto e antes de `main` começar, e todas as funções do arquivo podem usá-la:

```
```

```
```

Elas são criadas de cima para baixo, então uma pode ser feita a partir das que estão acima dela, mas não das que estão abaixo.

## Funções

Uma função é um valor. Na forma completa, ela vai entre chaves, `{ (x:T, y:U):R in ... }`: o que recebe, o que devolve, `in` e o corpo.

```
let main() {
  let add = { (x:I64, y:I64):I64 in x + y }
  let greet = { (name:Text):() in say("0: ", "hello, " ++ name) }

  greet("tsugi")
  say("1: ", add(1, 2))
  say("2: ", { (x:F64):F64 in x * x }(1.5))     // chamada na hora
  say("3: ", typenameOf(add))
  say("4: ", typenameOf(greet))
  say("5: ", typenameOf({ say("Hello") }))
}
```

```
```

O tipo de uma função se escreve como a função começa: o que recebe, dois-pontos e o que devolve. `()` representa o nada, então `():()` é uma função que não recebe nada nem devolve nada.

`let` dá nome a uma função como a qualquer outro valor, e tem um jeito mais curto de fazer isso. Os parâmetros e o tipo de retorno vão para antes da chave, logo depois do nome, e o `in` deixa de ser necessário. `let add(x:I64, y:I64):I64 { x + y }` é a mesma `add` de cima, e é assim que se declara a maioria das funções:

```
```

```
```

Uma declaração sempre traz os tipos dos parâmetros. O tipo de retorno pode ser omitido se a função não devolve nada. O valor de uma função é o da última expressão do corpo, ou o que um `return` devolver antes disso. Uma função que não devolve nada joga esse valor fora.

Por isso, um `return` no final é opcional, não um erro. Este tour o omite, mas seus programas não precisam fazer o mesmo: aqui, as duas funções de cada par fazem a mesma coisa.

```
```

```
```

Há mais pares como esses em [return.tsugi](../examples/return.tsugi).

Um parâmetro é um `let`: o corpo não pode atribuir nada a ele e, se precisar mudar o valor, usa um `var` próprio. Já um parâmetro declarado com `var` é a própria variável de quem chamou. A chamada a passa como `var x`, e quem chamou vê o que foi feito com ela:

```
```

```
```

Uma função entre chaves pode omitir o que já se sabe pelo lugar em que ela está: os tipos, depois os parênteses e, por fim, até os nomes, com `$0` e `$1` no lugar deles. Estas quatro são a mesma função, escrita de forma cada vez mais curta:

```
```

```
```

Aqui é `apply` que diz o que quer, um `(I64, I64):I64`. A primeira cabe em qualquer lugar, porque ela mesma já diz tudo. As funções entre chaves voltam [mais adiante](#functions-as-values).

O último parâmetro pode ser variádico, com `...` depois do tipo. Ele é um array com todos os argumentos que vierem depois dos outros, mesmo que não venha nenhum:

```
```

```
```

`...xs` espalha uma sequência: cada elemento dela vira um argumento. Em um array acontece o mesmo: `[0, ...xs]`.

Um parâmetro pode ter um valor padrão, e então a chamada pode omiti-lo. Os que têm valor padrão ficam por último. Um argumento também pode ser passado pelo nome do parâmetro e, nesse caso, em qualquer ordem:

```
```

```
```

## Tudo é expressão

`if` e `match` produzem valores, então podem aparecer onde quer que caiba um valor. `cond ? a : b` é a forma curta de um `if` que escolhe entre dois. Chaves sozinhas são uma função: para calcular um valor em algumas instruções, escreva uma função e chame-a ali mesmo.

```
```

```
```

Uma instrução termina com a linha. O ponto e vírgula faz o mesmo trabalho e só é necessário para pôr duas instruções em uma linha, como em `say(a); say(b)`. O valor de um bloco é o da última expressão, a não ser que venha um ponto e vírgula depois dela: `{ a; b }` tem o valor de `b`, e `{ a; b; }` não tem nenhum.

Uma expressão pode ocupar várias linhas, desde que cada linha, menos a última, termine no meio dela. O jeito mais simples é terminar a linha com um operador:

```
```

```
```

Dentro de parênteses e colchetes, as quebras de linha não significam nada. E o último item de tudo o que se escreve como lista pode ser seguido de uma vírgula, o que mantém em ordem as listas com um item por linha. Fora deles, uma linha nova que começa com `+`, `-`, `(`, `[` ou `.` inicia outra instrução, já que qualquer um desses pode iniciar uma. O compilador rejeita uma linha cujo valor ninguém usa, de modo que um descuido é apontado em vez de executado.

## Laços

`for` pega, um de cada vez, os itens de um array, os grafemas de um `Text` ou os inteiros de um [intervalo](Range.md): `a ..< b` termina antes de `b`, e `a ... b` inclui o `b`. Um intervalo também é um valor e, usado como índice, tira uma fatia, `xs[1 ..< 3]`. `for` percorre do mesmo jeito os elementos de um mapa, de um conjunto ou de qualquer outra [sequência](#sequences-and-sets). A variável do laço é um `let` novo a cada volta.

```
```

```
```

`while` repete enquanto uma condição for verdadeira. `break` sai de um laço, e `continue` passa para a próxima volta. Um laço pode ter nome, e assim os dois podem dizer a qual laço se referem. [flowcontrol.md](flowcontrol.md) reúne tudo isso num só lugar.

```
```

```
```

## Unions e `match`

Uma `union` é um tipo cujos valores são uma entre várias alternativas. Uma alternativa se escreve com um ponto e um nome em minúsculas, e pode ter campos.

```
```

```
```

`area` pede uma `Shape`, então ali basta `.circle(2)`. Onde nada indica de qual union se trata, diga o nome: `let s = Shape.circle(2)`. Em um padrão, o ponto sozinho sempre basta, porque o tipo do valor examinado é conhecido. A história completa está em [union.md](union.md).

`match` precisa cobrir todos os casos, e o compilador diz qual está faltando, por mais fundo que esteja: `` `match` does not cover `.some(nil)` ``. Os padrões podem ficar uns dentro dos outros e conter literais, nomes que recebem valores e `_`, que significa “qualquer coisa”. Quando um ramo tem vários, eles são separados por `|`, `0 | 1 => "few"`:

```
```

```
```

Um ramo pode exigir mais do que o padrão diz, com uma guarda: `if` e uma condição depois do padrão, que pode usar os nomes que ele introduz. Se a condição for falsa, os ramos de baixo são tentados. Uma guarda não promete nada, então os ramos sem guarda precisam cobrir sozinhos todos os casos:

```
```

```
```

O compilador também avisa quando nunca se pode chegar a um ramo, porque os de cima ficam com tudo o que se encaixa nele.

Os campos de uma alternativa podem ter nomes em vez de posições. Nesse caso são passados pelo nome, em qualquer ordem, e um padrão só menciona os campos que quer. Um campo com valor padrão pode ser omitido.

```
```

```
```

## Enums

Um `enum` é uma union cujas alternativas são apenas nomes. Como não há nada além disso, o compilador já sabe como comparar, ordenar, imprimir e calcular o hash delas.

```
```

```
```

Uma union com campos ganha tudo isso, menos a ordem, desde que os seus campos também tenham. Com uma struct é a mesma coisa: duas podem ser comparadas com `==`, uma pode ser chave de um mapa, e `say` a escreve do jeito como ela é criada. A ordem, só quando o programa diz qual é, com uma extensão.

## Structs

Uma `struct` é um tipo cujos valores têm todos os campos declarados, cada um com seu nome. Um campo se declara com um ponto, do mesmo jeito como é lido dentro das funções do próprio tipo.

```
struct Point { .x:I64, .y:I64 }

let add(a:Point, b:Point):Point {
  Point(a.x + b.x, a.y + b.y)
}

let main() {
  let p = Point(1, 2)                      // na ordem da declaração
  var q = add(p, Point(y: 20, x: 10))      // pelo nome, em qualquer ordem
  say("0: ", q.x)
  say("1: ", q.y)

  q.x = 0                                  // campos aceitam atribuição
  say("2: ", q.x)
}
```

```
```

É o nome do tipo que cria um valor, como em Swift; não existe `new`: `Point(1, 2)` chama uma função, o [construtor](#constructors) de `Point`. Sem rótulos, os valores são os campos, na ordem em que foram declarados. Com rótulos, a ordem é livre: `Point(y: 20, x: 10)` é `Point(x: 10, y: 20)`. Ou todos os campos vão pelo nome, ou nenhum. Em uma struct genérica, os argumentos de tipo são inferidos dos valores, ou escritos: `Pair<I64, I64>(1, 2)`. O mesmo valor pode ser escrito como literal, `Point { x: 1, y: 2 }`.

Um padrão desmonta uma struct do mesmo jeito que ela é criada. `Point(x: 0, y: y)` casa com uma cujo `x` é 0 e dá nome ao seu `y`, e `Point(x: 0)` nem olha para `y`.

O último campo pode ser variádico, com `...` depois do tipo. Ele é um array dos valores que vêm sem nome depois dos outros, não importa como os outros foram passados, e fica vazio quando não vem nenhum:

```
```

```
```

Esse é o único lugar em que valores com nome e sem nome se encontram: `Path("a", closed: false)` é um erro.

Um campo pode ter um valor padrão, e então pode ser omitido. O padrão é calculado de novo para cada valor, então duas structs nunca compartilham um mesmo array. `x += 1` é a forma curta de `x = x + 1`, e todo operador binário que não seja de comparação tem a sua: `-=`, `*=`, `/=`, `%=`, `**=`, `++=`, `&=`, `|=`, `~=`, `<|=`, `|>=`, `<<=` e `>>=`, além de `&+=` e das outras formas dos operadores que dão a volta. Com um opcional, `x ??= y` só dá um valor a `x` se ele não tiver nenhum.

```
```

```
```

## Tuplas

Uma tupla é um grupo de dois ou mais valores entre parênteses, e já é um tipo por si só: não é preciso declarar nada antes. Os seus membros são acessados pela posição, contada a partir de zero.

```
let divmod(a:I64, b:I64):(I64, I64) { (a / b, a % b) }

let main() {
  let t = (1, "one", 2.5)
  say("0: ", t.0)
  say("1: ", t.1)
  say("2: ", t)

  let (q, r) = divmod(17, 5)       // nomes para os membros
  say("3: ", q)
  say("4: ", r)

  var x = 1
  var y = 2
  (x, y) = (y, x)                  // troca um pelo outro
  say("5: ", x)
  say("6: ", y)
}
```

```
```

Os membros podem ganhar nomes, que passam a ser outra maneira de acessá-los. Os nomes não fazem parte do tipo: `(name:Text, value:I64)` é o tipo `(Text, I64)`, e um valor de um é um valor do outro.

```
```

```
```

Uma tupla pode ser impressa, comparada com `==` e `<` e usada como chave de um mapa sempre que os seus membros puderem. Se ela estiver em uma `var`, dá para atribuir aos membros, como aos campos de uma struct: `t.0 = 5`.

Um padrão entre parênteses desmonta uma tupla, em `match` e em `if let`, e `for` dá nomes aos membros de cada elemento do mesmo jeito. Uma closure que recebe uma tupla também a desmonta: `pairs.map { ((a, b)) in a + b }`. Para fazer `match` com dois valores de uma vez, ponha os dois em uma tupla:

```
```

```
```

## Genéricos

Tipos e funções podem receber parâmetros de tipo. Na hora de usar, não é preciso escrever os argumentos de tipo: eles são inferidos.

```
```

```
```

## Funções de um tipo

Um tipo ganha funções e variáveis próprias com `let`, e propriedades com `get`, escrevendo-se o tipo antes do nome. `let Point.plus(...)`, com um ponto, é chamada em um valor, que no corpo dela é `self`. `let Point::diagonal(...)`, com `::`, pertence ao próprio tipo, assim como uma variável `let Point::origin`. Uma propriedade, `get Point.norm:I64 { ... }`, é calculada a partir do valor a cada leitura e é lida como um campo: não é uma função e não leva `()`.

`extend Point { ... }` reúne várias delas, cada uma escrita sem o nome do tipo:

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

// Uma de cada vez, o tipo vem antes do nome.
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

Dentro de uma função dessas, `self` é o valor em que ela foi chamada, e `.x` é a forma curta de `self.x`: um nome que começa com ponto pertence a `self`. Isso vale também para as funções, então `.plus(other)` é `self.plus(other)`. Da mesma forma, um nome que começa com `::` pertence ao tipo: aqui, `::origin` é `Point::origin`.

`double` muda o ponto em que é chamada, então é declarada com `var` em vez de `let` e só pode ser chamada em um `var`, como é o caso de `q`. Nada muda através de um `let`, seja por uma função como `double`, por `push` ou por uma atribuição a um campo ou a um elemento. Em uma função declarada com `let`, `self` também é um `let`.

Uma propriedade também aceita atribuição se tiver um `set` ao lado do `get`. O `set` diz o que fazer com o valor que recebe e escolhe o nome dele:

```
```

```
```

Um *subscript* diz o que é `value[i]`. Ele é declarado entre parênteses, com os colchetes e o que vai dentro deles. Como uma propriedade, tem um `get`, e também um `set` se aceitar atribuição:

```
```

```
```

Um tipo pode ter vários: `Week` tem um para nomes e outro para números. Há [mais na referência](reference.md#subscripts).

Qualquer tipo pode ser estendido, inclusive os que já vêm com a linguagem, e quantas vezes você quiser. Para um tipo genérico, a extensão também é genérica:

```
```

```
```

Os tipos padrão funcionam do mesmo jeito: `xs.count`, `xs.push(x)`, `text.splitted(",")`, `Float64::pi`.

Um tipo pode receber outro nome, e pode-se perguntar a ele qual é o seu:

```
```

```
```

`typealias` não cria um tipo novo: um `Path` é um `[Point]`, e é esse o nome dele. Um alias pode ter os seus próprios parâmetros de tipo: `typealias Try<T> = Result<T, Text>` faz de `Try<I64>` outro nome para `Result<I64, Text>`. `Type.name` é o nome de um tipo, em `Text`; dentro de uma função genérica, `T.name` é o nome do que quer que `T` seja.

## Construtores

Um construtor é só uma função: uma que pertence a um tipo e cria um valor dele. Uma struct já vem com um, que recebe os campos. Qualquer tipo pode ganhar outros, com `let Type::(...):Self`. É assim que se declara toda função de um tipo, só que aqui não há nome depois de `::`, porque quem a chama é o nome do próprio tipo:

```
struct Point { .x:F64, .y:F64 }

let Point::(radius:F64, angle:F64):Self {
  Self(radius * F64::cos(angle), radius * F64::sin(angle))
}

let Point::(_:F64):Self { Self($0, $0) }

let Text::(stars:I64):Self { "*".repeated(stars) }

let main() {
  say("0: ", Point(3.0, 4.0))                 // o que já vem com a struct
  say("1: ", Point(radius: 2.0, angle: 0.0))
  say("2: ", Point(1.0))
  say("3: ", Text(stars: 5))                  // um tipo embutido também tem
}
```

```
```

`Self` é o tipo a que o construtor pertence. Um tipo pode ter vários, e, na chamada, os nomes dos parâmetros dizem qual deles é. Um deles pode ter um parâmetro sem nome, `_`, que é dado só pela posição e que, no corpo, se escreve `$0`; qualquer função pode. Dentro de `extend Point { ... }`, um construtor é declarado como `let ::(...):Self`.

O `::` importa, porque `Point` é um tipo, e não uma função. `Point(...)` sempre chama um construtor, mas `Point` sozinho não é um construtor nem um valor de qualquer outra espécie: não dá para passá-lo como argumento nem guardá-lo em uma variável. Onde for preciso uma função, escreva uma que chame o construtor:

```
```

```
```

Um construtor que nem sempre consegue criar um valor com o que recebe devolve um `Self?`, um valor que [pode não existir](#growing-arrays-and-maps). E um construtor cujos parâmetros têm os nomes de todos os campos toma o lugar daquele que a struct já traz. Assim, nenhum `Even` é ímpar:

```
struct Even { .n:I64 }

let Even::(n:I64):Self? {
  n % 2 == 0 ? Self { n: n } : nil      // as chaves preenchem os campos diretamente
}

let main() {
  say("0: ", Even(4))
  say("1: ", Even(5))
}
```

```
```

O resto das regras está em [struct.md](struct.md#constructors).

## Traits

Um trait lista funções que um tipo pode prometer que tem. `extend Type:Trait` cumpre a promessa para um tipo, e uma restrição como `T:Described` permite que uma função genérica conte com ela.

```
```

```
```

O tipo do valor decide, já na compilação, qual `describe` será executada. A extensão de `List<T>` vale para toda lista cujos elementos sejam `Described`; chamá-la em uma lista de outra coisa é um erro de compilação.

Um trait também pode pedir uma função do próprio tipo, `let ::name`. Uma função genérica chega até ela pelo parâmetro de tipo, `T::zero()`:

```
```

```
```

`Self` é o tipo que faz a promessa: `Int64` na primeira extensão, `Text` na segunda.

Uma função da extensão tem exatamente os parâmetros e o resultado que estão no trait, inclusive o `...`: onde o trait escreve `xs:I64...`, a extensão escreve o mesmo, e `xs:[I64]` ali é um erro.

Uma restrição pode pedir vários traits, unidos com `&`, e do mesmo modo um só `extend` pode cumprir as promessas de vários:

```
```

```
```

Um trait também pode ser um tipo. Um `[Shape]` guarda valores de tipos diferentes, todos com esse trait:

```
```

```
```

Nem todo trait pode ser um tipo: veja [trait.md](trait.md#a-trait-as-a-type). Onde as variantes são conhecidas, uma union diz mais.

### Os traits padrão

Três coisas bem conhecidas são definidas por três traits que vêm com a linguagem:

| Trait        | A sua função                      | O que há por trás       |
| ------------ | --------------------------------- | ----------------------- |
| `Equatable`  | `let .equals(b:Self):Bool`        | `==` e `!=`             |
| `Comparable` | `let .less(b:Self):Bool`          | `<`, `>`, `<=` e `>=`   |
| `Textable`   | `let .toText():Text`              | `say`, `print`          |

Os números, `Bool`, `Text`, `Bytes` e os arrays deles já implementam os três. Uma struct ou uma union é `Equatable` e `Textable` sem que se diga nada, desde que os seus campos sejam, e `Comparable` só se você disser como. Implemente qualquer um deles em um tipo seu, e os operadores e o `say` farão o que você escreveu, com ele e com arrays dele.

```
```

```
```

É também com `toText` que um número vira texto: `(42).toText()` é `"42"`, um [Text](Text.md), e `(42).toText(radix: 16)` é `"2a"`. Um tipo só pode ter uma função com cada nome, então um trait seu não pode pedir outra `toText` a `Int64`.

`==` pergunta à função `equals` do tipo. `===` não pergunta nada ao tipo: diz se dois valores são idênticos, o mesmo número bit a bit ou exatamente o mesmo objeto. `!==` diz que não são.

```
```

```
```

## Funções como valores

Funções podem ser passadas, devolvidas e guardadas. Em `{ (x:T, y:U):R in ... }`, os tipos em geral são omitidos, porque vêm do lugar onde a função é usada: `{ x in x + n }`. Sem nome nenhum, os parâmetros são `$0`, `$1` e assim por diante. Uma função assim pode usar os parâmetros e as variáveis `let` que estão à sua volta. Um operador também é uma função onde se espera uma: `xs.reduce(0, +)` é o mesmo que `xs.reduce(0, { $0 + $1 })`.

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
  say("1: ", twice(double)(3))          // uma função com nome também é um valor
  say("2: ", twice({ x in x - 1 })(0))
  say("3: ", twice({ $0 * $0 })(3))
}
```

```
```

Uma closure que seja o último argumento de uma chamada pode vir depois dela e, se for o único, os parênteses podem sumir:

```
```

```
```

`$` sozinho é a função em que está escrito, então `$(...)` a chama de novo. É assim que uma função sem nome chama a si mesma, e uma função declarada pode fazer o mesmo:

```
```

```
```

Um nome é sempre a própria função, e são os parênteses que a chamam. Isso vale para as funções padrão e para as funções de um tipo: depois de um valor, o nome dá a função já com aquele valor em mãos. Para receber o valor como argumento, existe a closure, `{ $0.trimmed() }`. A única exceção é o nome de um tipo: ele não é uma função, embora, seguido de parênteses, chame [um dos seus construtores](#constructors).

```
let each<T>(xs:[T], f:(T):()) {
  var i = 0
  while i < xs.count {
    f(xs[i])
    i = i + 1
  }
}

let main() {
  each(["a", "b"], say)          // o próprio `say`, não uma chamada
  var seen:[I64] = []
  each([1, 2, 3], seen.push)     // o `push` deste array
  say("0: ", seen)
  seen.push(4)
  say("1: ", ["  x ", " y"].map { $0.trimmed() })
}
```

```
```

## Bytes e arrays

`[T]` guarda qualquer quantidade de valores de um tipo. `Bytes` é um `[Byte]` e guarda bytes, números de 0 a 255: o que há em um arquivo antes que alguém diga o que aquilo significa, e o que o JavaScript poria em um `Uint8Array`. Ele se escreve entre aspas simples, com um escape para tudo o que não for ASCII imprimível. Ele tem também tudo o que um [array](Array.md) tem. `Bytes` não serve para palavras. Palavras são um [`Text`](Text.md), entre aspas duplas, que também atende por `String` e tem [um capítulo próprio](#text).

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
  say("1: ", xs[2], " ", xs[-1])  // do começo, ou do fim
  say("2: ", sum(xs ++ [9, 2, 6]))
  say("3: ", sum(xs.sliced(1, 3)))

  let squares = array(5) { i in i * i }
  say("4: ", squares[4])

  xs[0] = 100                 // dá para gravar em um array
  say("5: ", sum(xs))

  let png = '\x89PNG\r\n\x1a\n'  // o começo de todo arquivo PNG
  say("6: ", png.count)
  say("7: ", png[0].u8)       // o número de um byte, um U8
  say("8: ", png.sliced(1, 4))
  say("9: ", "次".bytes.map { $0.u8 })  // o UTF-8 de um Text
  say("10: ", png.sliced(0, 4) == '\x89' ++ 'PNG')
}
```

```
```

Arrays e structs são valores: atribuir um deles a outro nome dá uma cópia, feita só quando um dos dois muda, então o que se muda por um nome não aparece no outro. Um `Text` não muda nunca. O que é para ser compartilhado fica atrás de um [link](Link.md), `T^`.

## Arrays que crescem, e mapas

`push` acrescenta um elemento no fim de um array, e `pop` tira um de lá. Um `[K:V]` associa chaves a valores. Ele se escreve como um array com um `:` em cada item, e se lê e se altera com `[ ]`.

Os tipos se escrevem como os seus valores: `[Text]` é um array de `Text`, e `[Text:I64]`, um mapa de `Text` para `I64`. No mesmo espírito, `I64?` é um `I64` que pode faltar, `.some(n)` ou `nil`; onde se espera um, um `n` sozinho é posto em `.some(...)`. Os nomes completos são `Array<Text>`, `Dict<Text, I64>` e `Option<I64>`.

```
let main() {
  // Um array cresce no fim.
  var words:[Text] = []
  words.push("one")
  words.push("two")
  words.push("one")
  say("0: ", words)
  say("1: ", words.pop())
  say("2: ", words.count)

  // Um mapa associa chaves a valores.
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

  // Um mapa vazio precisa que se diga o tipo.
  var seen:[I64:Bool] = [:]
  seen[42] = true
  say("10: ", seen.has(42))
}
```

```
```

Ler um mapa dá um `Option`, porque a chave pode não estar lá. Duas formas curtas evitam escrever um `match` a cada vez: `if let` executa o seu bloco quando há um valor, que recebe o nome dado, e `a ?? b` é o valor de `a`, se houver, ou `b`, se não houver. Outras duas servem para usar esse valor: `a?.name` é o `name` do valor, se houver um, como opcional; e `a!` é o próprio valor, e interrompe o programa se não houver nenhum. Em um `var`, as duas mudam o valor onde ele está: `ages["bob"]! += 1`.

```
```

```
```

`if let` aceita qualquer padrão, `if let .rect(w, h) = shape { ... }`. Um nome sozinho é a forma curta de `.some(name)`, e um `_` sozinho, a de `.some(_)`, que só pergunta se há um valor. `if let (a, b) = pair` desmonta uma tupla que está em um opcional, e `if let Point(x: x) = found`, uma struct. Podem vir mais condições, cada uma depois de uma vírgula, e todas têm de ser verdadeiras: `if let a = ages["ann"], a > 30 { ... }`.

Uma função sua devolve um opcional do mesmo jeito: devolve o valor, ou `nil`. Uma variável se torna opcional pelo tipo, ou por um `?` depois do nome, que faz dela um opcional do tipo do valor, seja qual for. `e.map(f)` é `f` do valor que está em `e`, se houver um, e `e.flatMap(f)` é para quando a própria `f` dá um opcional:

```
```

```
```

O resto está em [Optional.md](Optional.md).

`a <| b` junta dois mapas em um. Quando uma chave está nos dois, a seta sai do mapa cujo valor fica; então `a |> b` fica com o de `a`. `a.merged(b)` recebe uma função que faz dos dois valores um só:

```
```

```
```

Um mapa se lembra da ordem em que as chaves entraram pela primeira vez. Uma chave pode ser qualquer coisa `Hashable`: um número, um `Bool`, um `Text`, um `Bytes`, um array, um conjunto ou uma tupla deles, e uma struct ou union cujos campos sejam todos assim.

## Sequências e conjuntos

Arrays e mapas são sequências: coisas cujos elementos podem ser percorridos. Toda sequência tem `map`, `filter`, `reduce` e `flatMap`, que recebem uma função e dão um array ou, no caso de `reduce`, um só valor. Um conjunto guarda cada valor uma única vez, e também é uma sequência. Ele se escreve como um mapa sem os valores, `[3:, 1:]`, e o tipo dele é `[I64:]`.

```
```

```
```

Essas quatro funções foram escritas uma vez só, para o trait `Sequence`, em uma extensão do próprio trait: `extend Sequence { ... }`. Um tipo seu passa a tê-las assim que disser como percorrê-lo. [Sequence.md](Sequence.md) e [trait.md](trait.md#extending-a-trait) mostram como.

## Entrada

Um programa lê três coisas: a entrada padrão, a sua linha de comando e arquivos.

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

- `input()` é tudo o que resta na entrada padrão, como `Bytes`, já que ninguém disse que aquilo é texto. `Text::fromUTF8(data)` é o `Text` correspondente, ou `nil` se não for UTF-8.
- `readLine()` é a próxima linha da entrada, como um `Bytes?` sem a quebra de linha, e `nil` quando não há mais nenhuma. Ela só espera por aquela linha, então um programa pode responder a cada linha assim que chega: `while let line = readLine() { say(line) }`. `T?` é a forma curta de `Option<T>`, um tipo padrão declarado como `union Option<T> { .some(T), nil }`.
- `args()` é a linha de comando como um `[Bytes]`, sem o nome do próprio programa. O nome de um arquivo é `Bytes` ou um `Text`.
- `readFile(path)` é um `Result<Bytes, FileError>`: `.ok(contents)`, ou `.err(why)` se não for possível ler o arquivo. `Result` é outro tipo padrão, `union Result<T, E> { .ok(T), .err(E) }`, explicado em [Falhas](#failures). Um `FileError` é `.notFound`, `.denied`, `.isDirectory`, `.noSpace` ou `.other(n)`, e o seu `toText()` é o motivo em palavras.

## Saída

`say` escreve na saída padrão, e `eprint`, na saída de erro padrão. `writeFile` escreve um arquivo inteiro, e `exit` encerra o programa com um status para quem o executou. `warn` e `die` são para mensagens que dizem de que ponto do programa vieram, como as do Perl: `warn(x)` escreve `copy.tsugi line 12: ` antes de `x` e uma quebra de linha depois; `die(status: n, message: m)` escreve `m` do mesmo jeito e encerra o programa com o status `n`.

```
```

`exit` e `die` nunca voltam. É por isso que, no exemplo, o ramo `.err` pode terminar em `die` onde se espera um `Bytes`. `writeFile` substitui o arquivo, se ele já existir. Quando dá certo não há nada a devolver, só há um motivo quando dá errado, então ela devolve um `Result<(), FileError>`. Um arquivo grande demais para ser lido inteiro é um [`File`](File.md), lido em partes, e os números que não cabem em um array ficam em um [`Buffer`](Buffer.md).

`print` é o `say` sem a quebra de linha, para uma saída montada aos poucos, e `eprint` é o mesmo na saída de erro padrão.

## Falhas

`nil` diz que não há valor, mas não diz por quê. `Result<T, E>` diz: ele é `.ok(value)`, ou `.err(reason)`, com um motivo do tipo que o programa quiser.

```
```

```
```

- `Result` é uma union como qualquer outra: `match` e `if let .ok(n) = ...` a desmontam.
- `try digit(c)` é o dígito, se houver um. Se não houver, `number` devolve aquele `.err` na mesma hora a quem a chamou. Uma função que usa `try` em um `Result` precisa, ela também, devolver um `Result` com o mesmo tipo de motivo.
- Um `Result` não é descartado por engano: `writeFile(path, data)` sozinho é um erro. `try` antes dele passa a falha para cima, `.value!` depois dele para o programa se houver falha, e `let _ =` antes dele deixa a falha para lá.
- `try` também funciona com um `Option`, em uma função que devolve um: o `nil` é passado para cima.
- `map` e `flatMap` funcionam com um `Result` como com um opcional, e `mapError` e `flatMapError`, com o motivo dele: `number(s).mapError(f)` tem o tipo de motivo que `f` dá, que pode ser justamente o que o `try` precisa.

Uma função que pode falhar, mas que não tem nada a devolver quando dá certo, devolve um `Result<(), E>`. `()` é o tipo de nada, o mesmo de uma função sem tipo de retorno, e se escreve como o seu único valor:

```
```

Um `try` sozinho na linha não guarda nada do sucesso e passa a falha para cima, como faz aqui `try writeFile(to, data)`.

## Espera

Uma função declarada com `async` pode esperar, com `await`, por um valor que ainda não chegou, e uma chamada dela é a `Promise` do que ela devolve.

```
```

```
```

`sleep(seconds)` é uma Promise que um temporizador resolve. As duas chamadas no array esperam ao mesmo tempo: cada uma avança até o seu primeiro `await` e volta. Um arquivo pode usar `await` no nível mais alto, sem nenhuma função em volta: entre as instruções e no cálculo das suas variáveis, inclusive em um módulo. [Promise.md](Promise.md) tem o resto, e `fetch`.

## Texto

Entre aspas duplas fica um `Text`: grafemas, contados como um leitor os conta, seja lá do que forem feitos. Um template, entre crases, também é um `Text`, com o texto de um valor no lugar de `${value}`.

```
```

```
```

Uma posição se conta em grafemas, e o que se procura são grafemas inteiros: a família é um só, então nenhuma mulher é encontrada nela. [Text.md](Text.md) tem o resto, e [RegExp.md](RegExp.md), as expressões regulares.

Um punhado de funções desmonta um `Text` e o monta de novo:

```
```

```
```

`indexOf` e `Int64::parse` respondem com um `Option`, já que o trecho pode não estar lá e o texto pode não ser um número.

`Int64::parse` lê [`Bytes`](Bytes.md), e `s.bytes` é o UTF-8 de um `Text`. `Text::fromUTF8(b)` faz o caminho contrário, e é `nil` quando `b` não é UTF-8.

## Módulos

Todo arquivo é um módulo. `use` traz outro arquivo do mesmo diretório, e o que esse arquivo declara com `export` passa a ser escrito com o nome do módulo na frente. O resto é só do arquivo, como `width` aqui. Um arquivo de outro lugar é usado pelo caminho, a partir do arquivo que o pede, com um nome escolhido ali: `use geometry from './lib/shapes.tsugi'`.

`geometry.tsugi`:

```
```

`main.tsugi`:

```
```

```
```

Uma alternativa escrita só com o ponto não precisa do nome do módulo: sabe-se a que union ela pertence pelo valor que o padrão examina, ou pelo que `area` recebe.

Alguns nomes de um módulo podem ser usados sem prefixo, como em JavaScript, cada um com o seu próprio nome ou com outro:

```
```

Um módulo pode estar em um lugar completamente diferente. O `bin/tsugi` o baixa na primeira vez em que o programa é compilado, guarda em `.tsugi/`, ao lado do programa, e anota o hash em `tsugi.lock`. Assim, o que se compila depois é o mesmo que se compilou daquela vez:

```
```

A pasta [`modules/`](../modules/README.md) do repositório do tsugi tem alguns para começar: frações, números de ponto flutuante com a precisão que você quiser, números primos, CSV, números de versão, mapas e conjuntos mantidos na ordem das chaves e outros cujas cópias compartilham o que têm em comum.

E, em um programa compilado com `--js`, para um motor de JavaScript, um módulo pode ser JavaScript. Como ele não tem tipos, é o seu arquivo que diz o tipo de cada função que usa. O resto está em [JavaScript.md](JavaScript.md):

```
```

Um programa assim também pode avaliar JavaScript: com `JSValue::eval("6 * 7")`, ou trecho a trecho em um `JSWorld`, que guarda o que cada trecho declara.

`export` é o único controle de acesso. `geometry.width(a, b)` em `main.tsugi` é um erro, `` `geometry.width` is not exported by its module ``, e uma função exportada não pode receber nem devolver um tipo que não seja exportado. Os campos de um tipo vão aonde o tipo vai, e `export extend Point { ... }` exporta as funções que estão ali dentro.

A biblioteca padrão não precisa de `use`. Os nomes dela podem ser usados sem prefixo, mas um arquivo pode declarar o seu próprio `say` ou `log`, e `STD::say` e `STD::log` ainda chegam aos originais. [module.md](module.md) tem tudo sobre `use` e `export`.

### Uma biblioteca para JavaScript

O contrário também funciona: o JavaScript pode usar um arquivo de tsugi. O que o arquivo exporta é o que ele recebe:

`shapes.tsugi`:

```
```

`tsugi build --lib --js shapes.tsugi` grava `shapes.wasm` e, ao lado dele, `shapes.js`, que uma página, o Deno, o Node e o Bun importam como qualquer outro módulo, e `shapes.d.ts`, com os tipos para o TypeScript:

```
```

Números, `Bool`, `Text`, `Bytes` e `BigInt` passam nos dois sentidos, uma função `async` dá uma Promise, e um erro é um `Error` que diz o que deu errado e onde. O resto está em [library.md](library.md).

## E agora?

- [reference.md](reference.md) traz todas as regras. A documentação, daqui em diante, está em inglês.
- Cada tipo padrão tem a sua própria página: [Integers.md](Integers.md), [BigInt.md](BigInt.md), [FloatingPoint.md](FloatingPoint.md), [Bool.md](Bool.md), [Text.md](Text.md), [Bytes.md](Bytes.md), [Array.md](Array.md), [Dict.md](Dict.md), [Set.md](Set.md), [Sequence.md](Sequence.md), [Optional.md](Optional.md), [Result.md](Result.md), [Promise.md](Promise.md) e [Tuple.md](Tuple.md).
- [type.md](type.md) é o mapa dos tipos, com `enum` e `typealias`; [Function.md](Function.md), [struct.md](struct.md), [union.md](union.md) e [trait.md](trait.md) percorrem o que um programa declara.
- [flowcontrol.md](flowcontrol.md) percorre `if`, `match`, `for`, `while` e o que sai deles.
- [literals.md](literals.md) e [operators.md](operators.md) listam todos os literais e operadores.
- [TODO.md](../TODO.md) lista o que o tsugi ainda não tem.
