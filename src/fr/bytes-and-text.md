# Octets et texte

Il fut un temps où une suite d’octets était du texte, et où personne n’avait à connaître la différence. Presque partout dans le monde, on n’a jamais eu cette chance ; en français non plus, à cause des accents. Voici onze courtes leçons sur ce qu’est un octet, ce qu’est un caractère, et ce qui tourne mal entre les deux, avec des programmes à modifier et à exécuter.

## Un octet, une lettre

Dans les années 1960, les Américains se sont mis d’accord sur un numéro pour chaque lettre qu’ils employaient. Ils ont appelé cela ASCII. Il y a 128 numéros, `a` est le 97, et un octet (*byte* en anglais) peut prendre 256 valeurs. Une lettre tenait donc dans un octet, un texte était une suite d’octets, et personne n’avait à connaître la différence, puisqu’elle ne se voyait pas.

C’était une chance. Le drame, c’est qu’on l’a prise pour une loi de la nature. C a nommé son octet `char`, et des générations y ont appris que les deux ne font qu’un.

```c title="C"
char s[] = "次";  // un seul caractère
strlen(s)         // 3
```

(次 se lit *tsugi* en japonais et veut dire « suivant ». C’est de là que le langage tient son nom, et vous le croiserez souvent dans ces pages.)

Or ils n’ont jamais été la même chose. Un caractère, c’est ce que lit une personne. Un octet, c’est ce que range une machine : un nombre de 0 à 255.

```
```

```
```

Seul le premier tombe juste. Un programme qu’on n’a essayé que sur `"hello"` a l’air correct, qu’il compte les uns ou les autres, et c’est ainsi que l’erreur survit.

tsugi a un type pour chacun :

|               | `Text`                   | `Bytes`                       |
| ------------- | ------------------------ | ----------------------------- |
| S’écrit       | `"次"`                    | `'\xe6\xac\xa1'`              |
| Se compose de | caractères               | octets                        |
| S’adresse     | aux gens                 | aux fichiers, aux réseaux, aux machines |
| En JavaScript | `String`, à peu près     | `Uint8Array`                  |
| En Python     | `str`, à peu près        | `bytes`                       |

Et ils ne se mélangent pas. Coller l’un à l’autre est une erreur, signalée avant même que le programme s’exécute :

```
```

```
```

Remplacez `' stop'` par `" stop"` et relancez.

## Ce que veulent dire les octets

Voici quatre octets. Que sont-ils ?

```tsugi
let b = '\xf0\x9f\x8d\xa3'

say("Four numbers:  ", b.map { $0.u8 })                                // quatre nombres
say("One number:    ", b.reduce(U32(0)) { $0 * 256 + U32($1) })        // un nombre
say("Two numbers:   ", [0, 2].map { I64(b[$0]) * 256 + I64(b[$0 + 1]) })  // deux nombres
say("A text:        ", Text::fromUTF8(b) ?? "none")                    // un texte
```

```
```

Toutes ces réponses sont bonnes, et les octets ne vous diront pas laquelle on avait en tête. Il faut que cela vienne d’ailleurs : le nom du fichier, un en-tête arrivé avant, la documentation d’un format, un accord entre deux personnes.

Un accord sur les octets qui représentent tel ou tel caractère s’appelle un *encodage*. Il y en a beaucoup. Le même `é`, chez nous, a été :

| Encodage                  | Octets de `é` |
| ------------------------- | ------------- |
| UTF-8                     | `c3 a9`       |
| UTF-16                    | `00 e9`       |
| ISO 8859-1, Windows-1252  | `e9`          |
| CP850 (DOS)               | `82`          |
| Mac Roman                 | `8e`          |

Le « texte brut » n’existe donc pas. Un texte dont personne ne connaît l’encodage n’est pas encore un texte, ce sont des octets. Et une mauvaise réponse a souvent l’air très convenable. Voici 次 en UTF-16, lu comme si c’était de l’UTF-8 :

```tsugi
let utf16 = '\x6b\x21'           // 次, en UTF-16
say(Text::fromUTF8(utf16) ?? "not UTF-8")
```

```
```

Pas d’erreur, pas d’avertissement. Seulement le mauvais texte.

## Quand « été » devient « Ã©tÃ© »

128 numéros suffisaient à l’anglais. Pas à `é`, ni à `à`, ni à `ç`. La première réponse a été de prendre la place d’autres signes. Dans l’ASCII à la française, la norme AFNOR NF Z 62-010, toujours sur sept bits, le `5c` de la barre oblique inverse était un `ç`, et les accolades étaient `é` et `è`. Qui écrivait en C `{ return a[i]; }` lisait `é return a°i§; è`.

Les Français ont ensuite mis leur `é` dans la moitié haute de l’octet, là où ASCII avait laissé 128 numéros libres. Les Grecs et les Russes y ont mis leurs propres lettres, aux mêmes numéros.

| L’octet `e1` en  | Est |
| ---------------- | --- |
| ISO 8859-1       | `á` |
| ISO 8859-7       | `α` |
| KOI8-R           | `А` |
| Windows-1251     | `б` |

Et même là, il manquait une lettre. ISO 8859-1, l’encodage censé convenir au français, n’a pas de `œ` : ni `cœur`, ni `œuvre`, ni `sœur` ne pouvaient s’y écrire. Windows-1252 a logé la lettre en `9c`. ISO 8859-15 l’a ajoutée en 1999, en `bd`. D’abord aucun numéro, puis deux.

Les Japonais, à qui il fallait des milliers de caractères, avaient plusieurs encodages aussi, et l’accident y était si courant qu’il a un nom : 文字化け, *mojibake*, « caractères changés en autre chose ». L’anglais, qui n’avait pas de mot pour cela, le leur a emprunté. Le français aussi.

Vous en avez déjà vu. Voici de l’UTF-8 lu comme de l’ISO 8859-1, où chaque octet est le caractère qui porte ce numéro :

```tsugi own
let latin1(b:Bytes):Text {
  Text::fromCodePoints(b.map { U32($0) }) ?? ""
}

let served = "été, Noël".bytes
say(latin1(served))

// Rien n'est encore perdu : on peut revenir aux mêmes octets,
// et les lire pour ce qu'ils sont.
let again = latin1(served).codepoints.map { Byte($0) }
say(Text::fromUTF8(again) ?? "not UTF-8")
```

```text own
Ã©tÃ©, NoÃ«l
été, Noël
```

Chaque lettre accentuée en donne deux. Relisez le résultat de travers une seconde fois, en Windows-1252, et `é`, déjà devenu `Ã©`, devient `ÃƒÂ©` : on peut compter les passages. Un fichier de Windows affiché dans la console du DOS avait une autre allure encore : `été` y devenait `ÚtÚ`.

### L’espace caché dans « à »

En UTF-8, `à` s’écrit `c3 a0`. Or `a0` tout seul, en ISO 8859-1, c’est l’espace insécable, celui que le français met devant ses deux-points.

```tsugi own
// Ôter les blancs de la fin, octet par octet, selon ISO 8859-1.
let blank(b:Byte):Bool { b.u8 == 0x20 || b.u8 == 0xa0 }

let trimmed(b:Bytes):Bytes {
  var end = b.count
  while end > 0 && blank(b[end - 1]) { end -= 1 }
  b[0..<end]
}

for s in ["été ", "déjà ", "voilà"] {
  say(s.trimmed(), ": ", Text::fromUTF8(trimmed(s.bytes)))
}
```

```text own
été: some("été")
déjà: nil
voilà: nil
```

Un programme qui fait ainsi le ménage au bout des lignes emporte la fin de chaque `à`. Il reste un `c3` orphelin, et ce n’est plus de l’UTF-8. `été` passe, donc les tests passent ; `déjà`, `voilà` et `là` cassent. Le texte n’avait rien. C’est le programme qui a pris un octet pour un caractère.

Les Japonais ont connu pire. En Shift_JIS, `表` s’écrit `95 5c`, et `5c` est la barre oblique inverse : un programme qui lisait octet par octet trouvait une séquence d’échappement au milieu d’un caractère, enlevait la barre, et la suite du texte s’effondrait. En UTF-8, cela au moins ne peut pas arriver : la [leçon qui lui est consacrée](#utf-8-by-hand) montre pourquoi.

## Unicode n’est pas un encodage

L’issue, c’était une seule liste pour tout le monde. Unicode donne à chaque caractère des écritures du monde un numéro, son *point de code*, et ce numéro est le même dans tous les pays.

```
```

```
```

Mais un numéro, ce ne sont pas des octets. `🍣` porte le numéro 127 843, qui ne tient dans aucun octet. La façon de ranger ces numéros est un second accord, et il y en a plusieurs :

| Encodage | `A`           | `é`           | `次`           | `🍣`          |
| -------- | ------------- | ------------- | ------------- | ------------- |
| UTF-8    | `41`          | `c3 a9`       | `e6 ac a1`    | `f0 9f 8d a3` |
| UTF-16   | `00 41`       | `00 e9`       | `6b 21`       | `d8 3c df 63` |
| UTF-32   | `00 00 00 41` | `00 00 00 e9` | `00 00 6b 21` | `00 01 f3 63` |

« Est-ce en Unicode ? » n’est donc que la moitié d’une question. L’autre moitié est « dans quel encodage ? ».

### Pourquoi JavaScript répond 2

Au départ, Unicode devait tenir sur 16 bits. Windows, Java et JavaScript ont été bâtis là-dessus : une unité de 16 bits par caractère. Puis il a débordé, et tout ce qui vient après les 65 536 premiers s’écrit avec deux unités, une paire de *surrogates* (en français, des demi-codets).

```
```

```
```

```
```

Ce `2` ne compte ni des caractères ni des octets. Il compte les unités d’une décision prise en 1991. tsugi n’offre aucune vue en UTF-16.

## UTF-8 à la main

Ken Thompson et Rob Pike ont conçu UTF-8 un soir de 1992, dans un petit restaurant du New Jersey, sur un set de table. Il tient tout entier dans un tableau :

| Points de code       | Octets                                |
| -------------------- | ------------------------------------- |
| U+0000 à U+007F      | `0xxxxxxx`                            |
| U+0080 à U+07FF      | `110xxxxx 10xxxxxx`                   |
| U+0800 à U+FFFF      | `1110xxxx 10xxxxxx 10xxxxxx`          |
| U+10000 à U+10FFFF   | `11110xxx 10xxxxxx 10xxxxxx 10xxxxxx` |

Le premier octet dit combien il y en a, et les suivants commencent par `10`. Les bits du numéro prennent la place des `x`.

```
```

```
```

Regardez ce qu’on y gagne :

- ASCII est déjà de l’UTF-8, à l’octet près. Rien d’ancien n’a dû être converti.
- Un octet inférieur à `80` est toujours le caractère ASCII lui-même, jamais un morceau d’un autre. Il n’y a pas de barre oblique inverse dans `表`.
- N’importe quel octet dit si un caractère commence là : un lecteur parachuté au milieu retrouve son chemin.
- Trier les octets, c’est trier les points de code.

Il a un seul danger, et c’est le premier de ces avantages. Comme ASCII est de l’UTF-8, un programme qui prend les octets pour des caractères marche, et continue de marcher jusqu’au premier `é`. La chance et le drame, encore une fois.

## Quelle est la longueur d’un texte ?

Longtemps, un programmeur qui n’écrivait qu’en anglais a pu laisser cela aux autres. `naïve`, emprunté au français, y perd son tréma sans que personne proteste, et les noms des gens d’ailleurs étaient le bug de quelqu’un d’autre. Puis les emojis sont arrivés sur tous les téléphones, et c’est chez lui que cela a cassé.

```
```

```
```

```
```

Trois langages, trois réponses, et aucune n’est 1. Ce qu’un lecteur prend pour un caractère s’appelle un *groupe de graphèmes* (en anglais *grapheme cluster*), fait d’un ou de plusieurs points de code. C’est ce que `count` compte en tsugi, comme en Swift.

```
```

```
```

`👍🏽` est un pouce et une couleur de peau. `🇯🇵` est fait des lettres J et P, d’une sorte réservée aux drapeaux. La famille, ce sont trois personnes et deux liants entre elles.

Les emojis n’ont jamais été le fond de l’affaire. En UTF-8, `é` prend deux octets, et un champ de 20 octets n’accepte que 19 lettres dès qu’un `é` s’y glisse. On a longtemps cru s’en tirer en enlevant les accents. Ce n’est pas une solution : `pêcheur` et `pécheur` ne diffèrent que par là, et `pecheur` n’est ni l’un ni l’autre.

Un SMS s’en ressent encore. Son alphabet de sept bits a `é`, `è`, `à` et `ù`, mais ni `ê`, ni `ô`, ni `œ`. Souhaitez une bonne fête, et le message entier passe en UTF-16 : 70 caractères au lieu de 160.

Ailleurs, c’est pareil. `𠮷` est une autre façon d’écrire `吉`, et des Japonais la portent dans leur nom. Elle prend quatre octets depuis 2001, et les formulaires la refusaient avant de refuser les emojis : l’`utf8` de MySQL s’arrêtait à trois octets, et il a fallu appeler le vrai `utf8mb4`. Le hindi et le coréen, eux, assemblent chaque jour plusieurs lettres en un seul caractère.

« Quelle longueur ? » appelle donc d’abord une autre question :

| Vous voulez savoir                    | Demandez             |
| ------------------------------------- | -------------------- |
| ce que compterait un lecteur          | `s.count`            |
| la place occupée, en mémoire ou sur le réseau | `s.bytes.count` |
| comment Unicode l’écrit               | `s.codepoints.count` |
| la largeur à l’écran                  | la police : aucun de ces comptes ne la connaît |

## Où couper

Un titre doit être court, une colonne a ses limites, un aperçu ne montre que le début. Tôt ou tard, tout programme coupe un texte. Dans la plupart des langages, il peut couper un caractère en deux.

```js title="JavaScript"
"🍣!".slice(0, 1)
// "\ud83c", la moitié d'un sushi
```

```python title="Python"
"👨‍👩‍👧"[:1]
# "👨", et la famille a disparu
```

```go own title="Go"
"Prochain arrêt"[:13]
// "Prochain arr\xc3", et ce n'est pas de l'UTF-8
```

Dans des `Bytes`, une position est un octet ; dans un `Text`, c’est un caractère :

```tsugi own
let s = "Prochain arrêt"

say(s.bytes[0..<13].escaped())
say(Text::fromUTF8(s.bytes[0..<13]))
say(s[0..<13])
```

```text own
Prochain arr\xc3
nil
Prochain arrê
```

Et si la limite est vraiment en octets ? Alors comptez les octets, et coupez entre les caractères :

```tsugi own
// Autant de `s` qu'il en tient dans `room` octets, en caractères entiers.
let fitted(s:Text, room:I64):Text {
  var out = ""
  var left = room
  for ch in s {
    left -= ch.bytes.count
    if left < 0 { break }
    out ++= ch.string
  }
  out
}

let post = "Fête 🎂 à Orléans 👨‍👩‍👧"
for room in [2, 5, 10, 20, 41] { say(room, ": ", fitted(post, room)) }
```

```text own
2: F
5: Fête
10: Fête 🎂
20: Fête 🎂 à Orléa
41: Fête 🎂 à Orléans 👨‍👩‍👧
```

Retourner un texte, c’est le couper partout à la fois. Par points de code, l’accent atterrit sur la mauvaise lettre, et le J et le P du drapeau japonais deviennent un P et un J, qui ne font aucun drapeau :

```
```

```
```

## La même lettre, deux fois

Les mêmes caractères peuvent donner d’autres octets.

```tsugi
let a = "caf\u{e9}"              // é
let b = "cafe\u{301}"            // e, et un accent à poser dessus

say(a, " ", b)
say((a.count, b.count))
say((a.bytes.count, b.bytes.count))
say(a == b)
say(a.normalized() == b.normalized())
```

```
```

Ils se ressemblent, et pour un lecteur c’est la même chose. Unicode a les deux parce que les encodages plus anciens avaient les deux. `normalized()` en choisit un : appliquez-le des deux côtés avant de comparer, de chercher ou de vous en servir comme clé.

L’ancien système de fichiers du Mac rangeait tous les noms ainsi démontés. Un fichier nommé `été.txt` sur un Mac restait donc introuvable sous ce nom sur un serveur, alors qu’on l’y voyait dans la liste. Le français n’est pas seul : `が` peut être `か` et une marque, et `한` les trois lettres qui le composent.

### La même, selon l’usage

Ce qui compte comme identique dépend de ce que l’on cherche. Pour une recherche, on peut vouloir aller plus loin :

```tsugi own
// Sans tenir compte de la casse, ni des ligatures copiées d'un PDF.
let key(s:Text):Text { s.normalized(form: .nfkc).folded() }

say(key("DÉJÀ VU"))
say(key("dé\u{fb01}") == key("DÉFI"))        // ﬁ, un seul caractère
say(key("cœur") == key("coeur"))
say(key("Straße") == key("STRASSE"))
say("straße".count, " ", "straße".uppercased().count)
```

```text own
déjà vu
true
false
true
6 7
```

La ligature `ﬁ` n’est qu’une affaire de typographe, et la clé la défait. `œ` est une lettre, qu’aucune normalisation ne démonte : pour que `coeur` trouve `cœur`, à vous de le prévoir. Quant à la dernière ligne, elle gagne une lettre en passant en capitales. Ajouter 32 à un octet pour changer une capitale en minuscule est une astuce tirée de la table ASCII, pas une règle des lettres.

Conservez ce que l’utilisateur a écrit, et comparez des clés que vous en tirez. `key("①")` vaut `"1"`, ce qui est bon pour trouver et mauvais pour conserver.

## À la frontière

À l’intérieur d’un programme, un texte peut être partout un `Text`. Dehors, il n’y a que des octets : un fichier, une socket, un tube, le corps d’une requête. La conversion se fait donc à la frontière, une fois dans chaque sens :

- quand des octets entrent, *décodez*-les : `Text::fromUTF8(data)` ;
- quand un texte sort, *encodez*-le : `s.bytes`.

Le décodage peut échouer, puisque des octets peuvent être n’importe quoi. C’est pourquoi il donne un `Text?`, et le compilateur ne vous laisse pas l’oublier.

```tsugi own
let greeting(data:Bytes):Text {
  match Text::fromUTF8(data) {
    .some(name) => `Hello, ${name.trimmed()}!`
    nil => "Is that UTF-8? Please send UTF-8."
  }
}

say(greeting('Chlo\xc3\xa9\n'))   // Chloé en UTF-8
say(greeting('Chlo\xe9\n'))       // Chloé en ISO 8859-1
```

```text own
Hello, Chloé!
Is that UTF-8? Please send UTF-8.
```

### Refuser, pas réparer

Beaucoup de bibliothèques mettent un `�` à la place de ce qu’elles ne savent pas lire, et continuent. Tous les octets fautifs deviennent la même marque, et ce qui s’y trouvait est perdu pour de bon. De `cr�me`, un lecteur devine encore le mot ; de `Chlo�`, un programme ne tirera plus rien. Enregistrez cela, et vous avez détruit le nom de quelqu’un.

Vous connaissez la suite : `ï¿½`. Ce sont les trois octets de `�`, `ef bf bd`, lus comme du Windows-1252. Un texte « réparé » une fois, puis mal lu à son tour. `Ã©` se défait, on l’a vu ; `ï¿½` peut avoir été n’importe quoi, et rien ne ramènera l’original.

Être indulgent avec des octets fautifs n’est pas sans risque non plus. `c0 af` est une barre oblique écrite plus longuement qu’il ne faut. En 2000, un serveur web bien connu a cherché dans un chemin le `/` qui l’aurait fait sortir de son répertoire, n’en a pas vu dans les octets, les a décodés, et il est sorti. UTF-8 l’interdit, et tsugi aussi :

```tsugi
for b in [
  '/',
  '\xc0\xaf',                    // une barre oblique, trop longue
  '\xed\xa0\xbc',                // la moitié d'une paire de surrogates
  '\xe6\xac',                    // 次 sans sa fin
] {
  say(b.toHex(), ": ", Text::fromUTF8(b))
}
```

```
```

### Un morceau n’est pas un texte

Un réseau vous livre les octets par morceaux, et les coupe où bon lui semble. Décodez chaque morceau à part, et vous cassez les caractères à cheval sur une coupure. Recollez d’abord :

```tsugi own
let pieces = ['Prochain arr\xc3', '\xaat : Besan\xc3', '\xa7on']

say(pieces.map { Text::fromUTF8($0) })
say(Text::fromUTF8(pieces.joined(separator: '')))
```

```text own
[nil, nil, nil]
some("Prochain arrêt : Besançon")
```

Ce bug-là est vicieux. En ASCII, aucun caractère n’est à cheval sur une coupure, et un petit message arrive en un seul morceau. Il passe donc tous les tests que vous avez écrits, et casse chez un client de Besançon un jour de grande affluence.

## Ce qui n’est pas du texte

Certains octets n’ont jamais été du texte : une image, un son, un fichier zip, une clé, une empreinte. Quelques-uns peuvent ressembler à des lettres. C’est le hasard.

Les auteurs du format PNG savaient ce qui arrive quand un programme croit le contraire. Tout fichier PNG commence donc par huit octets choisis pour révéler les dégâts :

| Octets  | Est                       | Ce qu’il détecte                                |
| ------- | ------------------------- | ----------------------------------------------- |
| `89`    | un octet hors de l’ASCII  | ce qui ne garde que sept bits par octet         |
| `PNG`   | son nom                   | rien : il est là pour la personne qui regarde   |
| `\r\n`  | une fin de ligne du DOS   | ce qui la change en `\n`                        |
| `\x1a`  | la fin de fichier du DOS  | rien : il arrête l’affichage avant que l’écran soit plein |
| `\n`    | une fin de ligne d’Unix   | ce qui la change en `\r\n`                      |

```
```

```
```

### Des octets épelés en lettres

Il faut parfois faire passer des octets là où seul le texte passe : dans du JSON, une URL, un courriel. Épelez-les alors en lettres. C’est à cela que servent l’hexadécimal, Base64 et l’encodage-pourcent.

```
```

```
```

On confond facilement cela avec l’encodage d’un texte, alors que c’est l’inverse :

| De            | À                         | S’appelle         | En tsugi              |
| ------------- | ------------------------- | ----------------- | --------------------- |
| un texte      | des octets                | encoder           | `s.bytes`             |
| des octets    | un texte, si c’en est un  | décoder           | `Text::fromUTF8(b)`   |
| des octets quelconques | des lettres      | les épeler        | `b.toHex()`, `b.toBase64()` |
| ces lettres   | les octets de départ      | les relire        | `Bytes(hex: h)`, `Bytes(base64: h)` |

Un lien qui contient `次` fait les deux : le texte devient des octets, et les octets deviennent `%E6%AC%A1`.

## Lequel me faut-il ?

| Vous avez                                   | Prenez                               |
| ------------------------------------------- | ------------------------------------ |
| un nom, un titre, un message, du code source | `Text`                              |
| une image, un fichier zip, une clé, une empreinte | `Bytes`                         |
| ce qu’un fichier ou une socket vient de vous donner | `Bytes`, jusqu’au décodage   |
| une limite pour une personne, « 140 au plus » | `s.count`                          |
| une limite pour une machine, un `Content-Length` | `s.bytes.count`                 |
| deux noms à comparer                        | `Text`, tous deux normalisés         |

Si c’est fait pour être lu par quelqu’un, c’est un `Text`. Si en JavaScript vous prendriez un `Uint8Array`, ce sont des `Bytes`.

### À vous de corriger

Chaque ligne contient l’une des erreurs de ces leçons. Modifiez le programme jusqu’à ce qu’il affiche ce qu’il faut.

```tsugi
let name = "José 🍣"

// 1. Un en-tête qui annonce combien d'octets vont suivre
say(`Content-Length: ${name.count}`)

// 2. Les quatre premiers caractères
say(name.bytes[0..<4].escaped())

// 3. Est-ce la même personne ?
say(name == "Jose\u{301} 🍣")
```

```
```

Il devrait afficher `Content-Length: 10`, `José` et `true`. La première ligne veut des octets, la deuxième des caractères, et la troisième `normalized()` des deux côtés.

### Cinq choses à emporter

1. Les octets sont des nombres. Ils deviennent du texte quand quelqu’un dit dans quel encodage.
2. Unicode est la liste des caractères. UTF-8 est une façon de la ranger.
3. Un caractère peut faire plusieurs points de code, et un point de code plusieurs octets.
4. Décodez à l’entrée, encodez à la sortie, et refusez ce qui est cassé.
5. Testez avec `é`, `œ`, `次` et `👨‍👩‍👧`. `"hello"` ne prouve rien.

Pour continuer, lisez la documentation (en anglais) de [`Text`](Text.md) et de [`Bytes`](Bytes.md), ou le chapitre de la visite guidée sur le [texte](/tour/text/). Une [expression régulière](RegExp.md) reconnaît, elle aussi, des caractères entiers.
