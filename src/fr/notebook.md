# Un notebook pour tsugi

Modifiez une cellule et tapez **Maj+Entrée** pour l’exécuter. Une cellule voit celles qui la précèdent, et rien d’autre : changez-en une, et tout ce qui suit repart de là. Un notebook veut donc toujours dire ce qu’on y lit de haut en bas, quel que soit le chemin qui vous y a mené.

```tsugi
let fib(n:I64):I64 { n < 2 ? n : fib(n - 1) + fib(n - 2) }
(1...15).map(fib)
```

La dernière valeur d’une cellule s’affiche en dessous, ainsi que tout ce que la cellule écrit.

## Compter les mots

```tsugi
let text = "si six scies scient six cyprès six cent six scies scient six cent six cyprès"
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

## Les erreurs se voient avant l’exécution

Une cellule est vérifiée aussi strictement qu’un programme entier. Écrivez `fib(20)` ici pour la corriger.

```tsugi
fib(2.5)
```

## Vos propres types

```tsugi
struct Point { .x:F64, .y:F64 }

extend Point {
  get .size:F64 { sqrt(.x * .x + .y * .y) }
}

let points = [Point(3.0, 4.0), Point(5.0, 12.0)]
points.map({ p in p.size })
```

## Les modules

tsugi est livré avec [quelques modules](https://github.com/dankogai/tsugi/tree/main/modules) : fractions, nombres à virgule flottante de précision arbitraire, nombres premiers, CSV, numéros de version, dictionnaires et ensembles rangés dans l’ordre de leurs clés, et d’autres dont la copie ne coûte presque rien. `1n.over(10)` est la fraction 1/10, et elle est exacte. Un module qui se trouve ailleurs s’utilise par son URL.

```tsugi
use rational from './modules/rational.tsugi'

say(0.1 + 0.2)
say(1n.over(10) + 2n.over(10))
```

Les cellules sont interprétées, ce qui est bien plus lent qu’un programme compilé. S’il vous faut de la vitesse, voyez la [visite guidée](https://tsugi-lang.github.io/fr/tour/hello/), dont les exemples sont compilés.
