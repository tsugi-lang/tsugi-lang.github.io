# Les petits agacements, réglés un par un.

tsugi est un langage à typage statique et à ramasse-miettes, avec unions et filtrage par motif. Il se compile en WebAssembly et tourne donc ici même : modifiez le programme, puis cliquez sur « Exécuter ».

```
```

```
```

## Les agacements

### Un emoji long de quatre

Un `Text` compte ce que compte un lecteur. Les points de code et les octets sont deux autres vues du même texte, à demander par leur nom. [Onze leçons](/bytes-and-text/one-byte-one-letter/) expliquent pourquoi.

```
```

```
```

```
```

```
```

### Une regex qui coupe un caractère en deux

Une expression régulière reconnaît les mêmes caractères que ceux que compte `Text`, jamais un morceau de l’un d’eux.

```
```

```
```

```
```

### Unicode, mais seulement entre guillemets

Un nom peut être dans n’importe quelle écriture, comme le texte, et un emoji est un nom aussi.

```
```

```
```

```
```

### undefined is not a function

Une clé peut manquer : la lecture donne donc un optionnel, et le compilateur ne vous laisse pas l’oublier. Retirez le `?? 0` pour voir.

```
```

```
```

```
```

### Une lambda n’est qu’une demi-fonction

Une fonction est une valeur, et s’écrit en entier `{ (x:T, y:U):R in ... }`, avec des types, des instructions et tout le reste. `let mul(...)` est une façon plus courte de lui donner un nom.

```python title="Python"
add = lambda x, y: x + y
# sans types, une seule expression
# Pour plus, def et un nom
```

```
```

```
```

### Une classe qui se dit fonction

Un constructeur n’est qu’une fonction de son type, qui se déclare `let Point::(...)`, et un type peut en avoir plusieurs. `Point(...)` en appelle toujours un, mais `Point` seul est un type, pas une fonction.

```js title="JavaScript"
class Point {
  constructor(x, y) { /* ... */ }
  // et pas d'autre constructeur
}
typeof Point  // "function"
Point(3, 4)   // TypeError : il manque 'new'
```

```
```

```
```

### Un ensemble qui s’écrit comme un tableau

Un ensemble s’écrit comme un dictionnaire sans valeurs, `[3:, 1:]`, et son type `[I64:]`. `[:]` est l’ensemble vide. Rien là que l’écriture des dictionnaires n’ait déjà : tout langage qui en possède une pourrait écrire ses ensembles ainsi.

```python title="Python"
{3, 1, 4, 5}
{}  # un dictionnaire, pas un ensemble
set([3, 1, 4, 5])
# l'ensemble qui contient une liste ?
```

```swift title="Swift ; en JavaScript, new Set([...])"
let s: Set = [3, 1, 4, 5]
// sans ": Set", un tableau
```

```
```

```
```

### Un tableau qui est un dictionnaire déguisé

L’indice d’un tableau est un `Int64`, à partir de 0 et inférieur à `count`. Un indice d’un autre type est une erreur ; un indice hors limites arrête le programme. Remplacez `a[1]` par `a[1.5]` pour voir.

```
```

```php title="PHP"
$a = [10, 20, 30];
$a[1.5] = "in between";
// 1.5 est tronqué à 1 : 20 a disparu
```

```
```

```
```

### Des clés qui ne peuvent être que des chaînes

Une clé peut être tout ce qui est `Hashable` : un nombre, un texte, un tableau, un ensemble, un tuple. Le type s’appelle `Dict`, et répond aussi aux noms qu’il porte ailleurs : `Map`, `Dictionary` ou `Hash`.

```
```

```
```

```
```

```
```

### J’ai modifié b, et a a changé

Les tableaux, les dictionnaires et les structures sont des valeurs, copiées seulement quand l’une d’elles change. Le partage, lui, s’écrit : `b^` est un lien vers `b`.

```
```

```
```

```
```

### Un dépassement que personne ne signale

Une somme qui ne tient pas arrête le programme, et dit où. Si vous voulez vraiment repartir de l’autre bout, cela s’écrit `&+`.

```c title="C ; Java et Go bouclent aussi"
INT64_MAX + 1
// INT64_MIN, ou pire
```

```
```

```
```

### Compilé, donc pas d’eval

Un `World` contient le vérificateur du compilateur lui-même et un interpréteur. Une erreur dans le code qu’il exécute revient sous forme de valeur.

```js title="JavaScript"
const double = n => n * 2
eval("double(1.5)")  // 3
// et rien n'a été vérifié
```

```
```

```
```

## Apprenez-le ici

Chaque exemple de la visite guidée est un programme que vous pouvez modifier et exécuter dans la page. Commencez où vous voulez.

Ou ouvrez un [notebook](/notebook/) et écrivez vos propres programmes.

## L’exécuter sur votre machine

Le compilateur est lui-même un programme WebAssembly, fourni déjà compilé dans le dépôt. Il ne lui faut que [wasmtime](https://wasmtime.dev) 47 ou plus récent.

```
```

La [référence](reference.md) énonce toutes les règles, et la [documentation](README.md) consacre une page à chaque type standard (le tout en anglais).
