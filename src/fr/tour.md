<!-- documents/tour.md of tsugi v0.8.1 -->

# Visite guidée de tsugi

tsugi est un langage à typage statique et à ramasse-miettes, avec types algébriques, filtrage par motif et inférence de types, compilé en WebAssembly. Cette visite le parcourt par l’exemple. Pour les règles exactes, voyez [reference.md](reference.md).

Pour exécuter un programme, enregistrez-le sous le nom `hello.tsugi`, puis :

```
```

## Bonjour

```
```

```
```

C’est un programme entier : les instructions placées au premier niveau d’un fichier s’exécutent de la première à la dernière. `say` écrit une valeur et un saut de ligne, ou plusieurs valeurs à la suite. Un commentaire va de `//` à la fin de la ligne.

Un fichier qui ne fait que déclarer, sans aucune instruction au premier niveau, commence par sa fonction `main`, qui ne prend rien et ne renvoie rien, ou bien un [`Result`](Toplevel.md#try-at-the-top) :

```
```

```
```

C’est `let` qui la déclare, comme il déclare tout ce qui a un nom. Presque toute cette visite est écrite ainsi, mais les deux formes se valent. Seul le fichier confié au compilateur a des instructions au premier niveau : un programme réparti sur plusieurs fichiers les garde, ou garde son `main`, dans celui qu’on exécute.

## Valeurs et variables

```
let main() {
  let answer = 42            // Int64, par inférence
  let ratio:F64 = 1.5       // annoter le type est permis, rarement nécessaire
  let ok = answer > 40 && ratio < 2.0
  let name = "tsugi"

  var count = 0              // on peut affecter un `var`, pas un `let`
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

Le `"0: "` devant chaque valeur est une étiquette, qui permet de retrouver le `say` d’où vient une ligne de la sortie. Un exemple qui en contient plusieurs les numérote à partir de 0, dans l’ordre où ils sont écrits. Dans une boucle, `say` répète son étiquette à chaque tour.

Un nom peut être dans n’importe quelle écriture : `値段`, `café` et `π` sont des noms, et `🍣` aussi. Celui d’un type commence par une majuscule, et aucun autre. `_` se met à la place d’un nom et ne nomme rien : `let _ = f()`. Le reste est dans [names.md](names.md).

Les types de base sont `Int64`, `Float64`, `Bool` et `Text`. `I64` et `F64` sont les noms courts des deux types de nombres. Il y a aussi un `Float32`, ou `F32`. Entiers et nombres à virgule flottante ne se mélangent jamais dans une opération ; les détails sont dans [Integers.md](Integers.md) et [FloatingPoint.md](FloatingPoint.md).

`let` et `var` peuvent aussi se placer hors de toute fonction. Une telle variable est créée une seule fois, à sa place parmi les instructions du premier niveau et avant l’exécution de `main`, et toutes les fonctions du fichier peuvent s’en servir :

```
```

```
```

Elles sont créées de haut en bas : l’une peut donc se construire à partir de celles qui la précèdent, mais pas de celles qui la suivent.

## Fonctions

Une fonction est une valeur. Sous sa forme complète, elle s’écrit entre accolades, `{ (x:T, y:U):R in ... }` : ce qu’elle prend, ce qu’elle renvoie, `in`, puis son corps.

```
let main() {
  let add = { (x:I64, y:I64):I64 in x + y }
  let greet = { (name:Text):() in say("0: ", "hello, " ++ name) }

  greet("tsugi")
  say("1: ", add(1, 2))
  say("2: ", { (x:F64):F64 in x * x }(1.5))     // appelée sur place
  say("3: ", typenameOf(add))
  say("4: ", typenameOf(greet))
  say("5: ", typenameOf({ say("Hello") }))
}
```

```
```

Le type d’une fonction s’écrit comme elle commence : ce qu’elle prend, deux-points, ce qu’elle renvoie. `()` veut dire « rien » : `():()` est donc une fonction qui ne prend rien et ne renvoie rien.

`let` donne un nom à une fonction comme à toute autre valeur, et dispose pour cela d’une forme plus courte. Les paramètres et le type de retour passent devant l’accolade, juste après le nom, et `in` devient inutile. `let add(x:I64, y:I64):I64 { x + y }` est la fonction `add` ci-dessus, et c’est ainsi que l’on déclare la plupart des fonctions :

```
```

```
```

Une déclaration donne toujours le type de ses paramètres. On peut omettre le type de retour si la fonction ne renvoie rien. La valeur d’une fonction est celle de la dernière expression de son corps, ou ce qu’un `return` a renvoyé plus tôt. Une fonction qui ne renvoie rien jette cette valeur.

Un `return` à la fin est donc facultatif, et non une faute. Cette visite l’omet, mais rien n’y oblige vos programmes : les deux fonctions de chaque paire font ici la même chose.

```
```

```
```

[return.tsugi](../examples/return.tsugi) contient d’autres paires de ce genre.

Un paramètre est un `let` : le corps ne peut pas l’affecter, et travaille sur un `var` à lui. Déclaré `var`, c’est au contraire la variable de l’appelant, que l’appel passe en écrivant `var x`, et l’appelant voit ce qu’on en a fait :

```
```

```
```

Une fonction entre accolades peut omettre ce que l’on déduit de l’endroit où elle se trouve : les types, puis les parenthèses, puis même les noms, remplacés par `$0` et `$1`. Voici quatre écritures d’une seule et même fonction, de plus en plus courtes :

```
```

```
```

Ici, c’est `apply` qui dit ce qu’elle veut, une `(I64, I64):I64`. La première forme peut se mettre n’importe où, puisqu’elle dit tout elle-même. Les fonctions entre accolades reviennent [plus loin](#functions-as-values).

Le dernier paramètre peut être variadique : on écrit `...` après son type. C’est alors un tableau des arguments qui suivent les autres, quel qu’en soit le nombre, même zéro :

```
```

```
```

`...xs` déplie une séquence : chacun de ses éléments devient un argument. Il fait de même dans un tableau, `[0, ...xs]`.

Un paramètre peut avoir une valeur par défaut, et un appel peut alors l’omettre. Ceux qui en ont une viennent en dernier. On peut aussi passer un argument par le nom de son paramètre, et alors dans n’importe quel ordre :

```
```

```
```

## Tout est expression

`if` et `match` produisent des valeurs : ils vont donc partout où va une valeur. `cond ? a : b` est la forme courte d’un `if` qui choisit entre deux. Des accolades seules sont une fonction ; quand il faut quelques instructions pour calculer une valeur, on en fait une fonction, appelée sur-le-champ.

```
```

```
```

Une instruction finit avec sa ligne. Un point-virgule a le même effet, et ne sert qu’à mettre deux instructions sur une ligne, `say(a); say(b)`. La valeur d’un bloc est sa dernière expression, sauf si un point-virgule la suit : `{ a; b }` a la valeur de `b`, et `{ a; b; }` n’en a pas.

Une expression peut s’étendre sur plusieurs lignes si chacune, sauf la dernière, s’arrête en plein milieu, le plus simple étant de finir sur un opérateur :

```
```

```
```

Entre parenthèses et entre crochets, les fins de ligne ne veulent rien dire, et le dernier élément de tout ce qui s’écrit comme une liste peut être suivi d’une virgule, ce qui garde bien alignée une liste à un élément par ligne. En dehors, une ligne qui commence par `+`, `-`, `(`, `[` ou `.` est une nouvelle instruction, puisque chacun de ces signes peut en ouvrir une. Le compilateur refuse une ligne dont personne n’utilise la valeur : une étourderie est donc relevée au lieu d’être exécutée.

## Boucles

`for` prend un à un les éléments d’un tableau, les graphèmes d’un `Text` ou les entiers d’un [intervalle](Range.md) : `a ..< b` s’arrête avant `b`, `a ... b` le comprend. Un intervalle est aussi une valeur, et comme indice il prend une tranche, `xs[1 ..< 3]`. `for` parcourt de la même façon un dictionnaire, un ensemble ou toute autre [séquence](#sequences-and-sets). La variable de la boucle est un nouveau `let` à chaque tour.

```
```

```
```

`while` recommence tant qu’une condition est vraie. `break` sort de la boucle et `continue` passe au tour suivant. On peut donner un nom à une boucle, et dire alors à l’un ou à l’autre de quelle boucle on parle. [flowcontrol.md](flowcontrol.md) réunit tout cela en un seul endroit.

```
```

```
```

## Unions et `match`

Une `union` est un type dont chaque valeur est l’une de plusieurs variantes. Une variante s’écrit avec un point et un nom en minuscules, et peut contenir des champs.

```
```

```
```

`area` veut un `Shape` : `.circle(2)` y suffit donc. Là où rien ne dit de quelle union il s’agit, nommez-la : `let s = Shape.circle(2)`. Dans un motif, le point suffit toujours, car on connaît le type de ce qu’on examine. [union.md](union.md) dit tout le reste.

`match` doit couvrir tous les cas, et le compilateur dit lequel manque, si profond soit-il : `` `match` does not cover `.some(nil)` ``. Les motifs s’emboîtent, et peuvent contenir des littéraux, des noms à lier, et `_` pour « n’importe quoi ». Quand une branche en a plusieurs, on les sépare par `|`, `0 | 1 => "few"` :

```
```

```
```

Une branche peut demander plus que ce que dit son motif, avec une garde : `if` et une condition après le motif, qui peut utiliser les noms qu’il lie. Si la condition est fausse, on essaie les branches suivantes. Une garde ne promet rien : les branches qui n’en ont pas doivent donc couvrir tous les cas à elles seules :

```
```

```
```

Le compilateur signale aussi une branche qui ne peut jamais être atteinte, parce que celles d’au-dessus prennent tout ce qui lui correspond.

Les champs d’une variante peuvent avoir des noms plutôt que des positions. On les donne alors par leur nom, dans n’importe quel ordre, et un motif ne cite que les champs qui l’intéressent. Un champ qui a une valeur par défaut peut être omis.

```
```

```
```

## Énumérations

Une `enum` est une union dont les variantes ne sont que des noms. Comme il n’y a rien de plus à en savoir, le compilateur sait d’avance les comparer, les ordonner, les hacher et les afficher.

```
```

```
```

Une union à champs sait faire tout cela, sauf l’ordre, pourvu que ses champs le sachent, et une structure aussi : on en compare deux avec `==`, l’une peut servir de clé dans un dictionnaire, et `say` l’écrit comme on la construit. L’ordre, elle l’obtient quand le programme dit comment, par une extension.

## Structures

Une `struct` est un type dont chaque valeur possède tous les champs, chacun avec son nom. Un champ se déclare avec un point, comme on le lit dans les fonctions du type.

```
struct Point { .x:I64, .y:I64 }

let add(a:Point, b:Point):Point {
  Point(a.x + b.x, a.y + b.y)
}

let main() {
  let p = Point(1, 2)                      // dans l'ordre de la déclaration
  var q = add(p, Point(y: 20, x: 10))      // par nom, dans n'importe quel ordre
  say("0: ", q.x)
  say("1: ", q.y)

  q.x = 0                                  // on peut affecter les champs
  say("2: ", q.x)
}
```

```
```

C’est le nom du type qui en construit une valeur, comme en Swift, et il n’y a pas de `new` : `Point(1, 2)` appelle une fonction, le [constructeur](#constructors) de `Point`. Sans étiquettes, les valeurs sont celles des champs dans l’ordre de la déclaration. Avec elles, l’ordre est libre : `Point(y: 20, x: 10)` est `Point(x: 10, y: 20)`. C’est tous les champs par leur nom, ou aucun. Pour une structure générique, les arguments de type se déduisent des valeurs, ou s’écrivent : `Pair<I64, I64>(1, 2)`. La même valeur peut s’écrire sous forme de littéral, `Point { x: 1, y: 2 }`.

Un motif défait une structure comme on la construit. `Point(x: 0, y: y)` convient à celle dont le `x` vaut 0 et lie son `y`, et `Point(x: 0)` ne regarde pas `y`.

Le dernier champ peut être variadique : on écrit `...` après son type. C’est un tableau des valeurs qui viennent, sans nom, après les autres, quelle que soit la façon dont celles-ci ont été données, et il est vide quand il n’en vient pas :

```
```

```
```

C’est le seul endroit où des valeurs avec et sans nom se côtoient : `Path("a", closed: false)` est une erreur.

Un champ peut avoir une valeur par défaut, et on peut alors l’omettre. Cette valeur est recalculée chaque fois : deux structures ne partagent donc jamais un même tableau. `x += 1` abrège `x = x + 1`, et tout autre opérateur binaire qui n’est pas une comparaison a sa propre forme : `-=`, `*=`, `/=`, `%=`, `**=`, `++=`, `&=`, `|=`, `~=`, `<|=`, `|>=`, `<<=` et `>>=`, ainsi que `&+=` et les autres opérateurs qui repartent de l’autre bout en cas de dépassement. Pour un optionnel, `x ??= y` ne donne une valeur à `x` que s’il n’en a pas.

```
```

```
```

## Tuples

Un tuple, c’est deux valeurs ou plus entre parenthèses, et un type à part entière, sans déclaration préalable. On atteint ses membres par leur position, comptée à partir de zéro.

```
let divmod(a:I64, b:I64):(I64, I64) { (a / b, a % b) }

let main() {
  let t = (1, "one", 2.5)
  say("0: ", t.0)
  say("1: ", t.1)
  say("2: ", t)

  let (q, r) = divmod(17, 5)       // des noms pour les membres
  say("3: ", q)
  say("4: ", r)

  var x = 1
  var y = 2
  (x, y) = (y, x)                  // échange les deux
  say("5: ", x)
  say("6: ", y)
}
```

```
```

On peut donner des noms aux membres, qui sont alors une autre façon de les atteindre. Ces noms ne font pas partie du type : `(name:Text, value:I64)` est le type `(Text, I64)`, et une valeur de l’un est une valeur de l’autre.

```
```

```
```

Un tuple s’affiche, se compare avec `==` et `<`, et peut servir de clé dans un dictionnaire, dès lors que ses membres le peuvent. S’il est dans une `var`, on peut affecter ses membres, comme les champs d’une structure : `t.0 = 5`.

Un motif entre parenthèses démonte un tuple, dans `match` comme dans `if let`, et `for` nomme de la même façon les membres de chaque élément. Une fermeture qui en reçoit un fait de même : `pairs.map { ((a, b)) in a + b }`. Pour faire un `match` sur deux valeurs à la fois, mettez-les dans un tuple :

```
```

```
```

## Généricité

Types et fonctions peuvent prendre des paramètres de type. Vous n’écrivez jamais les arguments de type à l’usage : ils sont inférés.

```
```

```
```

## Les fonctions d’un type

On donne à un type ses fonctions et ses variables avec `let`, et ses propriétés avec `get`, en écrivant le type devant le nom. `let Point.plus(...)`, avec un point, s’appelle sur une valeur, qui est `self` dans le corps. `let Point::diagonal(...)`, avec `::`, appartient au type lui-même, tout comme une variable `let Point::origin`. Une propriété, `get Point.norm:I64 { ... }`, est calculée à partir de la valeur à chaque lecture, et se lit comme un champ : ce n’est pas une fonction, et elle ne prend pas de `()`.

`extend Point { ... }` en réunit plusieurs, chacune écrite sans le nom du type :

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

// Une à la fois, le type se place devant le nom.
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

Dans une telle fonction, `self` est la valeur sur laquelle on l’a appelée, et `.x` abrège `self.x` : un nom qui commence par un point appartient à `self`. Cela vaut aussi pour ses fonctions, et `.plus(other)` est `self.plus(other)`. De même, un nom qui commence par `::` appartient au type : ici, `::origin` est `Point::origin`.

`double` modifie le point sur lequel on l’appelle : on la déclare donc avec `var` plutôt qu’avec `let`, et on ne l’appelle que sur un `var`, ce qu’est `q`. Rien ne se modifie à travers un `let`, ni par une fonction comme `double`, ni par `push`, ni en affectant un champ ou un élément ; et dans une fonction déclarée avec `let`, `self` est un `let` aussi.

Une propriété qui a un `set` à côté de son `get` peut en outre être affectée. Le `set` dit que faire de la valeur reçue, et lui choisit son nom :

```
```

```
```

L’indexation dit ce qu’est `value[i]`. Elle se déclare entre parenthèses, avec à l’intérieur les crochets et ce qui va entre eux. Comme une propriété, elle a un `get`, et aussi un `set` si on peut lui affecter une valeur :

```
```

```
```

Un type peut en avoir plusieurs, comme `Week`, qui en a une pour un nom et une pour un nombre ; [la suite est dans la référence](reference.md#subscripts).

Tout type peut être étendu, y compris les types intégrés, et aussi souvent que vous le voulez. Pour un type générique, l’extension est générique aussi :

```
```

```
```

Les types standard fonctionnent de la même façon : `xs.count`, `xs.push(x)`, `text.splitted(",")`, `Float64::pi`.

On peut donner un autre nom à un type, et lui demander le sien :

```
```

```
```

`typealias` ne crée pas de nouveau type : un `Path` est un `[Point]`, et c’est là son nom. Un alias peut avoir ses propres paramètres de type : `typealias Try<T> = Result<T, Text>` fait de `Try<I64>` un autre nom de `Result<I64, Text>`. `Type.name` est le nom d’un type, en `Text` ; dans une fonction générique, `T.name` est le nom de ce qu’est `T`.

## Constructeurs

Un constructeur n’est qu’une fonction, qui appartient à un type et en construit une valeur. Une structure en a un d’origine, qui prend ses champs. On peut en donner d’autres à n’importe quel type, avec `let Type::(...):Self`. C’est ainsi que se déclare toute fonction d’un type, mais aucun nom ne suit ici `::`, car c’est par le nom du type lui-même qu’on l’appelle :

```
struct Point { .x:F64, .y:F64 }

let Point::(radius:F64, angle:F64):Self {
  Self(radius * F64::cos(angle), radius * F64::sin(angle))
}

let Point::(_:F64):Self { Self($0, $0) }

let Text::(stars:I64):Self { "*".repeated(stars) }

let main() {
  say("0: ", Point(3.0, 4.0))                 // celui qu'elle a d'origine
  say("1: ", Point(radius: 2.0, angle: 0.0))
  say("2: ", Point(1.0))
  say("3: ", Text(stars: 5))                  // un type intégré en a aussi
}
```

```
```

`Self` est le type auquel appartient le constructeur. Un type peut en avoir plusieurs, et ce sont les noms des paramètres qui disent, dans l’appel, duquel il s’agit. L’un d’eux peut avoir un paramètre sans nom, `_`, que l’on donne par sa seule position et qui s’écrit `$0` dans le corps ; toute fonction le peut. Dans `extend Point { ... }`, un constructeur se déclare `let ::(...):Self`.

Le `::` compte, car `Point` est un type et non une fonction. `Point(...)` appelle toujours un constructeur, mais `Point` seul n’en est pas un, ni aucune autre sorte de valeur : on ne peut ni le passer en argument ni le mettre dans une variable. Là où il faut une fonction, écrivez-en une qui appelle le constructeur :

```
```

```
```

Un constructeur qui ne peut pas toujours tirer une valeur de ce qu’on lui donne renvoie un `Self?`, une valeur qui [peut manquer](#growing-arrays-and-maps). Et celui dont les paramètres portent les noms de tous les champs prend la place de celui que la structure a d’origine. Aucun `Even` n’est donc impair :

```
struct Even { .n:I64 }

let Even::(n:I64):Self? {
  n % 2 == 0 ? Self { n: n } : nil      // remplit directement les champs
}

let main() {
  say("0: ", Even(4))
  say("1: ", Even(5))
}
```

```
```

Le reste des règles est dans [struct.md](struct.md#constructors).

## Traits

Un trait nomme des fonctions qu’un type peut promettre d’avoir. `extend Type:Trait` tient la promesse pour un type, et une contrainte comme `T:Described` permet à une fonction générique de compter dessus.

```
```

```
```

C’est le type de la valeur qui décide, à la compilation, quel `describe` s’exécute. L’extension de `List<T>` couvre toutes les listes dont les éléments sont `Described` ; demander `describe` à une liste d’autre chose est une erreur de compilation.

Un trait peut aussi réclamer une fonction du type lui-même, `let ::name`. Une fonction générique l’atteint par son paramètre de type, `T::zero()` :

```
```

```
```

`Self` est le type qui fait la promesse : `Int64` dans la première extension, `Text` dans la seconde.

La fonction d’une extension a exactement les paramètres et le résultat de celle du trait, `...` compris : là où le trait écrit `xs:I64...`, l’extension l’écrit aussi, et `xs:[I64]` y est une erreur.

Une contrainte peut réclamer plusieurs traits, réunis par `&`, et de même un seul `extend` peut tenir les promesses de plusieurs :

```
```

```
```

Un trait peut aussi être un type. Un `[Shape]` contient des valeurs de types différents, qui ont toutes ce trait :

```
```

```
```

Tous les traits ne peuvent pas en être un : voir [trait.md](trait.md#a-trait-as-a-type). Là où les cas sont connus, une union en dit plus.

### Les traits standard

Trois choses familières reposent sur trois traits fournis avec le langage :

| Trait        | Sa fonction                       | Derrière                |
| ------------ | --------------------------------- | ----------------------- |
| `Equatable`  | `let .equals(b:Self):Bool`        | `==` et `!=`            |
| `Comparable` | `let .less(b:Self):Bool`          | `<`, `>`, `<=` et `>=`  |
| `Textable`   | `let .toText():Text`              | `say`, `print`          |

Les nombres, `Bool`, `Text`, `Bytes` et leurs tableaux implémentent déjà les trois. Une structure ou une union est `Equatable` et `Textable` sans qu’on le lui dise, si ses champs le sont, et `Comparable` seulement si vous dites comment. Implémentez l’un d’eux pour un type à vous, et les opérateurs et `say` font ce que vous avez écrit, sur ce type et sur ses tableaux.

```
```

```
```

C’est aussi par `toText` qu’un nombre devient du texte : `(42).toText()` est `"42"`, un [Text](Text.md), et `(42).toText(radix: 16)` est `"2a"`. Un type ne peut avoir qu’une fonction d’un nom donné : un trait à vous ne peut donc pas réclamer un autre `toText` à `Int64`.

`==` interroge le `equals` du type. `===` ne demande rien au type : il dit si deux valeurs sont identiques, le même nombre au bit près ou le même objet exactement, et `!==` qu’elles ne le sont pas.

```
```

```
```

## Des fonctions comme valeurs

On peut passer des fonctions, en renvoyer, en conserver. Dans `{ (x:T, y:U):R in ... }`, on omet d’ordinaire les types, car ils viennent de l’endroit où la fonction sert : `{ x in x + n }`. Sans aucun nom, les paramètres sont `$0`, `$1` et ainsi de suite. Une telle fonction peut se servir des variables `let` et des paramètres qui l’entourent. Un opérateur est aussi une fonction là où l’on en attend une : `xs.reduce(0, +)` équivaut à `xs.reduce(0, { $0 + $1 })`.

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
  say("1: ", twice(double)(3))          // une fonction nommée est une valeur aussi
  say("2: ", twice({ x in x - 1 })(0))
  say("3: ", twice({ $0 * $0 })(3))
}
```

```
```

Une fermeture qui est le dernier argument d’un appel peut s’écrire après lui, et si elle est le seul, les parenthèses peuvent disparaître :

```
```

```
```

`$` tout seul est la fonction dans laquelle il est écrit : `$(...)` la rappelle donc. C’est ainsi qu’une fonction sans nom s’appelle elle-même, et une fonction déclarée peut en faire autant :

```
```

```
```

Un nom est toujours la fonction elle-même, et ce sont les parenthèses qui l’appellent. Cela vaut pour les fonctions standard et pour celles d’un type : après une valeur, le nom donne la fonction avec cette valeur déjà en main. Pour recevoir la valeur en argument, on écrit une fermeture, `{ $0.trimmed() }`. Seul le nom d’un type n’est pas une fonction, même si, suivi de parenthèses, il appelle [l’un de ses constructeurs](#constructors).

```
let each<T>(xs:[T], f:(T):()) {
  var i = 0
  while i < xs.count {
    f(xs[i])
    i = i + 1
  }
}

let main() {
  each(["a", "b"], say)          // `say` elle-même, pas son appel
  var seen:[I64] = []
  each([1, 2, 3], seen.push)     // le `push` de ce tableau
  say("0: ", seen)
  seen.push(4)
  say("1: ", ["  x ", " y"].map { $0.trimmed() })
}
```

```
```

## Octets et tableaux

`[T]` contient des valeurs d’un même type, en nombre quelconque. `Bytes` est un `[Byte]` et contient des octets (des *bytes*), nombres de 0 à 255 : ce qu’il y a dans un fichier avant que quelqu’un dise ce que cela signifie, et ce que JavaScript mettrait dans un `Uint8Array`. Il s’écrit entre apostrophes, et tout ce qui n’est pas de l’ASCII affichable y est une séquence d’échappement. Il a aussi tout ce qu’a un [tableau](Array.md). `Bytes` n’est pas fait pour les mots : pour eux, il y a [`Text`](Text.md), entre guillemets droits, dont `String` est un autre nom, et qui a [son propre chapitre](#text).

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
  say("1: ", xs[2], " ", xs[-1])  // depuis le début, ou depuis la fin
  say("2: ", sum(xs ++ [9, 2, 6]))
  say("3: ", sum(xs.sliced(1, 3)))

  let squares = array(5) { i in i * i }
  say("4: ", squares[4])

  xs[0] = 100                 // on peut écrire dans un tableau
  say("5: ", sum(xs))

  let png = '\x89PNG\r\n\x1a\n'  // ce par quoi commence tout fichier PNG
  say("6: ", png.count)
  say("7: ", png[0].u8)       // le nombre d'un octet, un U8
  say("8: ", png.sliced(1, 4))
  say("9: ", "次".bytes.map { $0.u8 })  // l'UTF-8 d'un Text
  say("10: ", png.sliced(0, 4) == '\x89' ++ 'PNG')
}
```

```
```

Tableaux et structures sont des valeurs : affecter l’un à un autre nom en donne une copie, faite seulement quand l’un des deux change. Une modification faite sous un nom ne se voit donc pas sous l’autre. Un `Text`, lui, ne se modifie pas du tout. Ce qui doit être partagé se tient au bout d’un [lien](Link.md), `T^`.

## Tableaux qui grandissent, et dictionnaires

`push` ajoute à la fin d’un tableau, `pop` en retire. Un `[K:V]` est un dictionnaire, qui associe des valeurs à des clés ; il s’écrit comme un tableau, avec un `:` dans chaque entrée, et se lit et se modifie avec `[ ]`.

Les types s’écrivent comme leurs valeurs : `[Text]` est un tableau de `Text`, et `[Text:I64]` un dictionnaire de `Text` vers `I64`. Dans le même esprit, `I64?` est un `I64` qui peut manquer, `.some(n)` ou `nil` ; là où l’on en attend un, `n` tout seul est mis dans `.some(...)`. Leurs noms complets sont `Array<Text>`, `Dict<Text, I64>` et `Option<I64>`.

```
let main() {
  // Un tableau grandit par la fin.
  var words:[Text] = []
  words.push("one")
  words.push("two")
  words.push("one")
  say("0: ", words)
  say("1: ", words.pop())
  say("2: ", words.count)

  // Un dictionnaire associe des valeurs à des clés.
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

  // Pour un dictionnaire vide, il faut dire le type.
  var seen:[I64:Bool] = [:]
  seen[42] = true
  say("10: ", seen.has(42))
}
```

```
```

Lire un dictionnaire donne une `Option`, car la clé peut ne pas y être. Deux formes courtes évitent d’écrire un `match` à chaque fois : `if let` exécute son bloc quand il y a une valeur, en la liant au nom, et `a ?? b` est la valeur de `a` s’il en a une, et `b` sinon. Deux autres servent à en faire quelque chose : `a?.name` est le `name` de la valeur s’il y en a une, sous forme d’optionnel, et `a!` est la valeur elle-même, qui arrête le programme si elle manque. Dans un `var`, les deux la modifient sur place : `ages["bob"]! += 1`.

```
```

```
```

`if let` accepte n’importe quel motif, `if let .rect(w, h) = shape { ... }` ; un nom seul abrège `.some(name)`, et un `_` seul, `.some(_)`, qui demande seulement si une valeur est là. `if let (a, b) = pair` démonte un tuple qui est dans un optionnel, et `if let Point(x: x) = found`, une `struct`. D’autres conditions peuvent suivre, chacune après une virgule, et toutes doivent être vraies : `if let a = ages["ann"], a > 30 { ... }`.

Une fonction à vous donne un optionnel de la même façon : elle renvoie la valeur, ou `nil`. Une variable en devient un par son type, ou par un `?` après son nom, qui en fait un optionnel du type de sa valeur. `e.map(f)` est `f` appliquée à la valeur de `e`, s’il y en a une, et `e.flatMap(f)` convient à une `f` qui donne elle-même un optionnel :

```
```

```
```

Le reste est dans [Optional.md](Optional.md).

`a <| b` fait un seul dictionnaire de deux. Quand une clé est dans les deux, la flèche part de celui dont on garde la valeur : `a |> b` garde donc celle de `a`. `a.merged(b)` prend une fonction qui, des deux valeurs, en fait une :

```
```

```
```

Un dictionnaire se souvient de l’ordre dans lequel ses clés sont arrivées. Une clé peut être tout ce qui est `Hashable` : un nombre, un `Bool`, un `Text`, des `Bytes`, un tableau, un ensemble ou un tuple de tout cela, et une structure ou une union dont tous les champs le sont.

## Séquences et ensembles

Tableaux et dictionnaires sont des séquences : des choses dont on peut parcourir les éléments. Toute séquence a `map`, `filter`, `reduce` et `flatMap`, qui prennent une fonction et donnent un tableau, ou, pour `reduce`, une seule valeur. Un ensemble contient chaque valeur une seule fois, et c’est aussi une séquence. Il s’écrit comme un dictionnaire sans les valeurs, `[3:, 1:]`, et son type `[I64:]`.

```
```

```
```

Ces quatre fonctions sont écrites une seule fois, pour le trait `Sequence`, dans une extension du trait lui-même : `extend Sequence { ... }`. Un type à vous les a dès qu’il dit comment le parcourir. [Sequence.md](Sequence.md) et [trait.md](trait.md#extending-a-trait) montrent comment.

## Entrée

Un programme lit trois choses : l’entrée standard, sa ligne de commande et des fichiers.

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

- `input()` est tout ce qui reste sur l’entrée standard, en `Bytes`, puisque personne n’a dit que c’était du texte. `Text::fromUTF8(data)` en est le `Text`, ou `nil` si ce n’est pas de l’UTF-8.
- `readLine()` en est la ligne suivante, un `Bytes?` sans le saut de ligne, et `nil` quand il n’y en a plus. Il n’attend que cette ligne : un programme peut donc répondre à chacune dès qu’elle arrive, `while let line = readLine() { say(line) }`. `T?` abrège `Option<T>`, un type standard déclaré `union Option<T> { .some(T), nil }`.
- `args()` est la ligne de commande, un `[Bytes]`, sans le nom du programme. Le nom d’un fichier est en `Bytes` ou un `Text`.
- `readFile(path)` est un `Result<Bytes, FileError>` : `.ok(contents)`, ou `.err(why)` si le fichier ne peut pas être lu. `Result` est un autre type standard, `union Result<T, E> { .ok(T), .err(E) }`, dont le chapitre [Échecs](#failures) dit davantage. Un `FileError` est `.notFound`, `.denied`, `.isDirectory`, `.noSpace` ou `.other(n)` ; son `toText()` est la raison en toutes lettres.

## Sortie

`say` écrit sur la sortie standard et `eprint` sur la sortie d’erreur, `writeFile` écrit un fichier entier, et `exit` termine le programme avec un code de sortie pour qui l’a lancé. `warn` et `die` servent aux messages qui disent de quel endroit du programme ils viennent, comme ceux de Perl : `warn(x)` écrit `copy.tsugi line 12: ` devant `x` et un saut de ligne, et `die(status: n, message: m)` écrit `m` de la même façon, puis termine le programme avec le code `n`.

```
```

`exit` et `die` ne reviennent jamais : c’est pourquoi la branche `.err` ci-dessus peut finir par l’un d’eux là où l’on attend des `Bytes`. `writeFile` remplace le fichier s’il existe. Il n’a rien à rendre quand tout va bien, seulement une raison dans le cas contraire : il renvoie donc un `Result<(), FileError>`. Un fichier trop grand pour être lu en entier est un [`File`](File.md), lu par morceaux, et les nombres trop nombreux pour un tableau vont dans un [`Buffer`](Buffer.md).

`print` est `say` sans le saut de ligne, pour une sortie composée morceau par morceau, et `eprint` en est l’équivalent sur la sortie d’erreur.

## Échecs

`nil` dit qu’il n’y a pas de valeur, mais pas pourquoi. `Result<T, E>` le dit : c’est `.ok(value)`, ou `.err(reason)` avec une raison du type que le programme voudra.

```
```

```
```

- `Result` est une union comme une autre : `match` et `if let .ok(n) = ...` la démontent.
- `try digit(c)` est le chiffre, s’il y en a un. Sinon, `number` renvoie aussitôt ce `.err` à son propre appelant. Une fonction qui emploie `try` sur un `Result` doit elle-même renvoyer un `Result` dont la raison est du même type.
- Un `Result` ne se perd pas par mégarde : `writeFile(path, data)` tout seul est une erreur. `try` devant lui transmet un échec plus haut, `.value!` derrière lui arrête le programme en cas d’échec, et `let _ =` devant lui laisse passer l’échec.
- `try` marche aussi sur une `Option`, dans une fonction qui en renvoie une : un `nil` est transmis plus haut.
- `map` et `flatMap` s’appliquent à un `Result` comme à un optionnel, et `mapError` et `flatMapError` à sa raison : celle de `number(s).mapError(f)` est du type que donne `f`, et c’est peut-être ce que `try` réclame.

Une fonction qui peut échouer, mais n’a rien à renvoyer quand elle réussit, renvoie un `Result<(), E>`. `()` est le type de rien, celui d’une fonction sans type de retour, et s’écrit comme sa seule valeur :

```
```

Seul sur sa ligne, `try` ne garde rien d’un succès et transmet un échec plus haut, comme le fait ici `try writeFile(to, data)`.

## Attendre

Une fonction déclarée `async` peut attendre, avec `await`, une valeur qui n’est pas encore là. L’appeler donne la `Promise` de ce qu’elle renvoie.

```
```

```
```

`sleep(seconds)` est une Promise qu’un minuteur résout. Les deux appels dans le tableau attendent en même temps : un appel avance jusqu’à son premier `await`, puis rend la main. Un fichier peut faire `await` au premier niveau, sans fonction autour : parmi ses instructions, et dans ce dont ses variables sont faites, y compris celles d’un module. [Promise.md](Promise.md) contient le reste, et `fetch`.

## Texte

Entre guillemets droits se trouve un `Text` : des graphèmes, tels qu’un lecteur les compte, de quoi qu’ils soient faits. Un gabarit (*template*), entre accents graves, est un `Text` aussi, avec le texte d’une valeur à l’endroit de `${value}`.

```
```

```
```

Une position se compte en graphèmes, et l’on cherche des graphèmes entiers : la famille n’en fait qu’un, et l’on n’y trouve donc aucune femme. Le reste est dans [Text.md](Text.md), et les motifs dans [RegExp.md](RegExp.md).

Quelques fonctions démontent un `Text` et le remontent :

```
```

```
```

`indexOf` et `Int64::parse` répondent par une `Option`, puisque la partie cherchée peut ne pas y être et que le texte peut ne pas être un nombre.

`Int64::parse` lit des [`Bytes`](Bytes.md), et `s.bytes` est l’UTF-8 d’un `Text`. `Text::fromUTF8(b)` fait le chemin inverse, et vaut `nil` quand `b` n’est pas de l’UTF-8.

## Modules

Chaque fichier est un module. `use` importe un autre fichier du même répertoire, et ce que ce fichier déclare avec `export` s’écrit alors précédé du nom du module. Le reste n’est qu’à lui, comme ici `width`. Un fichier rangé ailleurs s’utilise par son chemin, donné depuis le fichier qui l’emploie, sous un nom choisi là : `use geometry from './lib/shapes.tsugi'`.

`geometry.tsugi`:

```
```

`main.tsugi`:

```
```

```
```

Une variante écrite avec le point seul n’a pas besoin du nom du module : la valeur que le motif examine, ou ce que prend `area`, dit à quelle union elle appartient.

Certains noms d’un module peuvent s’utiliser tels quels, comme en JavaScript, chacun sous son nom ou sous un autre :

```
```

Un module peut se trouver tout à fait ailleurs. `bin/tsugi` va le chercher la première fois que le programme est compilé, le conserve dans `.tsugi/` à côté du programme, et inscrit son empreinte dans `tsugi.lock`, afin que ce qu’on compilera plus tard soit ce qu’on a compilé ce jour-là :

```
```

Le dossier [`modules/`](../modules/README.md) du dépôt de tsugi en contient quelques-uns pour commencer : fractions, nombres à virgule flottante de précision arbitraire, nombres premiers, CSV, numéros de version, dictionnaires et ensembles rangés dans l’ordre de leurs clés, et d’autres dont les copies partagent ce qu’elles ont en commun.

Et dans un programme compilé avec `--js`, pour un moteur JavaScript, un module peut être en JavaScript. Il n’a pas de types : c’est donc le fichier qui dit le type de chaque fonction qu’il emploie. Le reste est dans [JavaScript.md](JavaScript.md) :

```
```

Un tel programme peut aussi évaluer du JavaScript : avec `JSValue::eval("6 * 7")`, ou morceau par morceau dans un `JSWorld`, qui garde ce que déclare chaque morceau.

`export` est le seul contrôle d’accès. `geometry.width(a, b)` dans `main.tsugi` est une erreur, `` `geometry.width` is not exported by its module ``, et une fonction exportée ne peut ni prendre ni rendre un type qui ne l’est pas. Les champs d’un type suivent le type, et `export extend Point { ... }` exporte les fonctions qu’il contient.

La bibliothèque standard se passe de `use`. Ses noms s’emploient tels quels, mais un fichier peut déclarer son propre `say` ou son propre `log`, et `STD::say` et `STD::log` atteignent toujours ceux d’origine. Tout sur `use` et `export` est dans [module.md](module.md).

### Une bibliothèque pour JavaScript

L’inverse marche aussi : JavaScript peut employer un fichier tsugi. Ce que le fichier exporte est ce qu’il reçoit :

`shapes.tsugi`:

```
```

`tsugi build --lib --js shapes.tsugi` écrit `shapes.wasm` et, à côté, `shapes.js`, qu’une page, Deno, Node et Bun importent comme n’importe quel autre module, et `shapes.d.ts`, qui en donne les types à TypeScript :

```
```

Les nombres, `Bool`, `Text`, `Bytes` et `BigInt` passent dans les deux sens, une fonction `async` rend une Promise, et une faute est une `Error` qui dit ce qui n’allait pas et où. Le reste est dans [library.md](library.md).

## Et ensuite

- [reference.md](reference.md) énonce toutes les règles (cette documentation est en anglais).
- Chaque type standard a sa page : [Integers.md](Integers.md), [BigInt.md](BigInt.md), [FloatingPoint.md](FloatingPoint.md), [Bool.md](Bool.md), [Text.md](Text.md), [Bytes.md](Bytes.md), [Array.md](Array.md), [Dict.md](Dict.md), [Set.md](Set.md), [Sequence.md](Sequence.md), [Optional.md](Optional.md), [Result.md](Result.md), [Promise.md](Promise.md) et [Tuple.md](Tuple.md).
- [type.md](type.md) est la carte des types, avec `enum` et `typealias` ; [Function.md](Function.md), [struct.md](struct.md), [union.md](union.md) et [trait.md](trait.md) parcourent ce qu’un programme déclare.
- [flowcontrol.md](flowcontrol.md) passe en revue `if`, `match`, `for`, `while` et ce qui permet d’en sortir.
- [literals.md](literals.md) et [operators.md](operators.md) recensent tous les littéraux et tous les opérateurs.
- [TODO.md](../TODO.md) dresse la liste de ce que tsugi n’a pas encore.
