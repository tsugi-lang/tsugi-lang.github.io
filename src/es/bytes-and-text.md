# Bytes y texto

Durante un tiempo, una secuencia de bytes era una secuencia de texto, y nadie tenía que saber en qué se diferenciaban. En español esa suerte no duraba ni un año: se rompía en la ñ. Once lecciones breves sobre qué es un byte, qué es un carácter y qué falla entre los dos, con programas para cambiar y ejecutar.

## Un byte, una letra

En los años sesenta, los estadounidenses acordaron un número para cada letra que usaban, y a la lista la llamaron ASCII. Tiene 128 números, `a` es el 97, y en un byte caben 256. Así que una letra cabía en un byte, una secuencia de texto era una secuencia de bytes, y nadie tenía que saber en qué se diferenciaban, porque la diferencia no se veía.

Esa fue la suerte. La tragedia es que se tomó por una ley de la naturaleza. C llamó `char` a su byte, y generaciones enteras aprendieron de él que las dos cosas son una sola. Pero en esa lista no están la ñ ni la á, ni siquiera el signo que abre una pregunta. ASCII no se hizo para nosotros.

```c own title="C"
char s[] = "año";  // tres letras
strlen(s)          // 4
```

Nunca fueron la misma cosa. Un carácter es lo que lee una persona. Un byte es lo que guarda una máquina: un número del 0 al 255.

```tsugi own
for s in ["hola", "año", "次"] {
  say(`${s}: ${s.count} caracteres, ${s.bytes.count} bytes`)
}
```

```text own
hola: 4 caracteres, 4 bytes
año: 3 caracteres, 4 bytes
次: 1 caracteres, 3 bytes
```

(次 es japonés, significa “siguiente” y se lee *tsugi*. Saldrá más veces.)

Solo en la primera línea coinciden los dos números. Un programa que no se ha probado más que con `"hola"` parece correcto cuente lo que cuente, y por eso este error sigue vivo.

tsugi tiene un tipo para cada cosa:

|               | `Text`                   | `Bytes`                       |
| ------------- | ------------------------ | ----------------------------- |
| Se escribe    | `"ñ"`                    | `'\xc3\xb1'`                  |
| Se compone de | caracteres               | bytes                         |
| Es para       | personas                 | archivos, redes y máquinas    |
| En JavaScript | `String`, más o menos    | `Uint8Array`                  |
| En Python     | `str`, más o menos       | `bytes`                       |

Y no se mezclan. Unir uno con otro es un error, y se detecta antes de ejecutar el programa:

```
```

```
```

Cambia `' stop'` por `" stop"` y ejecútalo de nuevo.

## Qué significan los bytes

Aquí hay cuatro bytes. ¿Qué son?

```tsugi
let b = '\xf0\x9f\x8d\xa3'

say("Four numbers:  ", b.map { $0.u8 })                                // cuatro números
say("One number:    ", b.reduce(U32(0)) { $0 * 256 + U32($1) })        // un número
say("Two numbers:   ", [0, 2].map { I64(b[$0]) * 256 + I64(b[$0 + 1]) })  // dos números
say("A text:        ", Text::fromUTF8(b) ?? "none")                    // un texto
```

```
```

Todas las respuestas son correctas, y los bytes no dicen cuál era la buena. Tiene que decirlo otra cosa: el nombre del archivo, un encabezado que llegó antes, la documentación de un formato, un acuerdo entre dos personas.

El acuerdo sobre qué bytes representan qué caracteres se llama *codificación*. Hay muchas. La misma `ñ` es:

| Codificación               | Bytes de `ñ` |
| -------------------------- | ------------ |
| UTF-8                      | `c3 b1`      |
| UTF-16                     | `00 f1`      |
| ISO 8859-1 y Windows-1252  | `f1`         |
| CP850, la de MS-DOS        | `a4`         |
| Mac Roman                  | `96`         |

Por eso no existe el “texto plano” a secas. Un texto del que nadie conoce la codificación aún no es texto: son bytes. Y si adivinas mal, muchas veces no se nota:

```tsugi
let utf16 = '\x6b\x21'           // 次 en UTF-16
say(Text::fromUTF8(utf16) ?? "not UTF-8")
```

```
```

Ni un error ni un aviso. Solo un texto que no es.

## Mojibake

Al inglés le bastaban 128 números. A los demás no, y al principio la solución fue quitar algo para poner lo propio. España tuvo su versión de los siete bits: donde ASCII tiene `[`, `\` y `]`, estaban `¡`, `Ñ` y `¿`, y en el lugar de `{`, `|` y `}`, `°`, `ñ` y `ç`. El número `5c`, que en ASCII es la barra invertida, era una Ñ. Quien listaba un programa en C con esos signos en lugar de `{ return a[i]; }` leía `° return a¡i¿; ç`.

Con el octavo bit quedaron libres otros 128 números, y en Europa occidental sirvieron para poner la `ñ`, la `é` y casi todo lo que faltaba. Los griegos y los rusos pusieron allí sus propias letras, en los mismos números.

| El byte `e1` en  | Es  |
| ---------------- | --- |
| ISO 8859-1       | `á` |
| CP850            | `ß` |
| ISO 8859-7       | `α` |
| KOI8-R           | `А` |
| Windows-1251     | `б` |

El japonés necesita miles de caracteres, así que usó dos bytes para la mayoría, y lo hizo de tres maneras distintas. Una página escrita de una manera y leída de otra llegaba hecha un galimatías, tan a menudo que el fenómeno tiene nombre: 文字化け, *mojibake*, “caracteres que se convierten en otra cosa”. Los demás idiomas tomaron prestada la palabra.

El nuestro lo has visto mil veces. Es lo que resulta de leer UTF-8 como si fuera ISO 8859-1, donde cada byte es el carácter que lleva ese número:

```tsugi own
let latin1(b:Bytes):Text {
  Text::fromCodePoints(b.map { U32($0) }) ?? ""
}

let served = "España, año, café".bytes
say(latin1(served))

// Todavía no se ha perdido nada, así que tiene arreglo:
// se vuelve a los mismos bytes y se leen como lo que son.
let again = latin1(served).codepoints.map { Byte($0) }
say(Text::fromUTF8(again) ?? "no es UTF-8")
```

```text own
EspaÃ±a, aÃ±o, cafÃ©
España, año, café
```

Si alguien guarda ese resultado y otro programa vuelve a leerlo mal, esta vez como Windows-1252, `é` pasa de `Ã©` a `ÃƒÂ©`. Y hay más formas de equivocarse: un archivo hecho en Windows y abierto en la consola de MS-DOS mostraba `ma±ana` en lugar de `mañana`.

### El byte invisible de la í

En UTF-8, la `í` es `c3 ad`. Pero en ISO 8859-1, `ad` es el guion opcional, que marca por dónde se puede partir una palabra y normalmente no se ve. Un programa que quiera limpiar un texto de esos guiones y los busque byte a byte se lleva media letra:

```tsugi own
let name = "María".bytes
say(name.escaped())

// Quita los guiones opcionales, o eso cree.
let clean = name.splitted('\xad').joined(separator: '')
say(clean.escaped())
say(Text::fromUTF8(clean))
```

```text own
Mar\xc3\xada
Mar\xc3a
nil
```

Lo mismo puede ocurrir al copiar y pegar. María, mal leída, es `MarÃ­a`, con un carácter invisible después de la `Ã`. Si se pierde por el camino, ya no hay manera de volver atrás. A la `á`, la `é` o la `ñ` no les pasa. El nombre no tenía nada malo. El programa tomó un byte por un carácter.

En Japón fue peor. En Shift_JIS, el segundo byte de `表` es `5c`, la barra invertida: los programas encontraban un escape en medio de un carácter, quitaban la barra, y el texto que seguía se desmoronaba. En UTF-8 eso no puede ocurrir, porque los bytes de ASCII nunca forman parte de otra letra, como se ve en [su lección](#utf-8-by-hand).

## Unicode no es una codificación

La salida fue una sola lista para todos. Unicode da un número a cada carácter de las escrituras del mundo, su *punto de código*, y el número es el mismo en todos los países.

```
```

```
```

Pero un número no son bytes. `🍣` es el número 127843, y no cabe en un byte. Cómo guardar esos números es un segundo acuerdo, y hay varios:

| Codificación | `A`           | `ñ`           | `次`           | `🍣`          |
| ------------ | ------------- | ------------- | ------------- | ------------- |
| UTF-8        | `41`          | `c3 b1`       | `e6 ac a1`    | `f0 9f 8d a3` |
| UTF-16       | `00 41`       | `00 f1`       | `6b 21`       | `d8 3c df 63` |
| UTF-32       | `00 00 00 41` | `00 00 00 f1` | `00 00 6b 21` | `00 01 f3 63` |

Así que “¿está en Unicode?” es media pregunta. La otra media es “¿en qué codificación?”.

### Por qué JavaScript dice 2

En un principio, Unicode iba a caber en 16 bits. Windows, Java y JavaScript se construyeron sobre esa idea: una unidad de 16 bits por carácter. Luego se quedó pequeño, y todo lo que vino después de los primeros 65536 se escribe con dos unidades, un par de *subrogados*.

```
```

```
```

```
```

Ese `2` no cuenta ni caracteres ni bytes. Cuenta las unidades de una decisión tomada en 1991. En tsugi no hay ninguna forma de ver un texto en UTF-16.

## UTF-8 a mano

Ken Thompson y Rob Pike diseñaron UTF-8 una noche de 1992, en una cafetería de Nueva Jersey, sobre un mantel de papel. Cabe entero en una tabla:

| Puntos de código     | Bytes                                 |
| -------------------- | ------------------------------------- |
| U+0000 a U+007F      | `0xxxxxxx`                            |
| U+0080 a U+07FF      | `110xxxxx 10xxxxxx`                   |
| U+0800 a U+FFFF      | `1110xxxx 10xxxxxx 10xxxxxx`          |
| U+10000 a U+10FFFF   | `11110xxx 10xxxxxx 10xxxxxx 10xxxxxx` |

El primer byte dice cuántos son, y los demás empiezan por `10`. Los bits del número van donde están las `x`.

```
```

```
```

Mira todo lo que se gana:

- ASCII ya es UTF-8, byte por byte. No hubo que convertir nada de lo que ya existía.
- Un byte menor que `80` es siempre el propio carácter ASCII, nunca un trozo de otro. Dentro de `表` ya no hay ninguna barra invertida.
- Cualquier byte indica si ahí empieza un carácter, así que quien cae en medio del texto encuentra el camino.
- Al ordenar los bytes quedan ordenados los puntos de código.

Tiene un solo peligro, y es la primera de esas ventajas. Como ASCII es UTF-8, un programa que confunde bytes con caracteres funciona, y sigue funcionando hasta la primera `ñ`. La suerte y la tragedia, otra vez desde el principio.

## ¿Cuánto mide un texto?

Durante años, quien programaba solo en inglés podía dejarles este asunto a los demás. En español no había a quién dejárselo, y muchos se resignaron a quitar tildes y virgulillas. No es una solución: `hablo` no es `habló`, y quien escribe en un formulario que tiene 40 anos ha dicho otra cosa. Después los emojis llegaron a todos los teléfonos, y por fin el fallo se vio también en inglés.

```
```

```
```

```
```

Tres lenguajes, tres respuestas, y ninguna es uno. Lo que un lector toma por un solo carácter se llama *clúster de grafemas*, y puede tener un punto de código o muchos. Es lo que cuenta `count` en tsugi, igual que en Swift. En la salida, los números son, por este orden, los caracteres, los puntos de código y los bytes:

```
```

```
```

`👍🏽` es un pulgar y un tono de piel. `🇯🇵` son las letras J y P, de una clase hecha para las banderas. La familia son tres personas y dos signos que las unen.

Nunca fue cosa de los emojis. `𠮷` es otra forma de escribir `吉`, y hay en Japón quien la lleva en el apellido. Ocupa cuatro bytes desde 2001, y los formularios ya la rechazaban antes de rechazar los emojis: en el `utf8` de MySQL cabían como mucho tres, y al de verdad hubo que llamarlo `utf8mb4`. El hindi y el coreano juntan varias letras en un solo carácter todos los días.

Hay otra medida que quizá recuerdes de la factura del teléfono. En un SMS caben 160 caracteres, pero de un alfabeto propio de siete bits, en el que están la `ñ` y la `é` y no están la `á`, la `í`, la `ó` ni la `ú`. Basta una de ellas, y el mensaje entero se envía en UTF-16: el límite baja a 70. “Hasta mañana” cabe en el alfabeto corto. “Mamá” no.

Así que, antes de responder “¿cuánto mide?”, hay que hacer otra pregunta:

| Quieres saber                  | Pide                 |
| ------------------------------ | -------------------- |
| lo que contaría quien lo lee   | `s.count`            |
| lo que ocupa, en disco o en la red | `s.bytes.count`  |
| cómo lo escribe Unicode        | `s.codepoints.count` |
| lo ancho que queda en pantalla | la tipografía; ningún recuento lo sabe |

## Dónde cortar

Un título tiene que ser corto, en una columna cabe lo que cabe, una vista previa muestra solo el principio. Tarde o temprano, todo programa corta un texto. Y en la mayoría de los lenguajes puede partir un carácter en dos.

```js title="JavaScript"
"🍣!".slice(0, 1)
// "\ud83c", medio sushi
```

```python title="Python"
"👨‍👩‍👧"[:1]
# "👨", y adiós a la familia
```

```go own title="Go"
"Próxima estación"[:3]
// "Pr\xc3", y eso no es UTF-8
```

Una posición en `Bytes` es un byte, y una posición en un `Text` es un carácter:

```tsugi own
let s = "Próxima estación"

say(s.bytes[0..<3].escaped())
say(Text::fromUTF8(s.bytes[0..<3]))
say(s[0..<3])
```

```text own
Pr\xc3
nil
Pró
```

¿Y si el límite de verdad está en bytes? Entonces cuenta los bytes, y corta entre caracteres:

```tsugi own
// Los caracteres enteros de `s` que caben en `room` bytes.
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

let post = "¡Ñam!🍣 en familia👨‍👩‍👧"
for room in [5, 10, 20, 40] { say(room, ": ", fitted(post, room)) }
```

```text own
5: ¡Ña
10: ¡Ñam!
20: ¡Ñam!🍣 en famil
40: ¡Ñam!🍣 en familia👨‍👩‍👧
```

Dar la vuelta a un texto es cortarlo por todas partes a la vez. Si se hace por puntos de código, la virgulilla cae en otra letra, y la E y la S de la bandera de España pasan a ser S y E, que es Suecia:

```tsugi own
let s = "Espan\u{303}a 🇪🇸"
let points = s.codepoints.toArray().reversed()

say(Text::fromCodePoints(points) ?? "")
say(Text(s.toArray().reversed()))
```

```text own
🇸🇪 ãnapsE
🇪🇸 añapsE
```

## La misma letra, dos veces

Incluso los mismos caracteres pueden ser otros bytes.

```tsugi own
let a = "a\u{f1}o"               // ñ
let b = "an\u{303}o"             // n, y una virgulilla para ponerle encima

say(a, " ", b)
say((a.count, b.count))
say((a.bytes.count, b.bytes.count))
say(a == b)
say(a.normalized() == b.normalized())
```

```text own
año año
(3, 3)
(4, 5)
false
true
```

Se ven iguales, y para quien los lee lo son. Unicode tiene las dos formas porque las codificaciones anteriores tenían las dos. `normalized()` elige una, así que aplícalo a ambos lados antes de comparar dos textos, buscar uno o usarlo como clave.

A las vocales con tilde les pasa lo mismo, y no solo en español: `が` puede ser `か` y una marca, y `한` puede ser las tres letras que lo forman. El antiguo sistema de archivos del Mac guardaba todos los nombres así, desarmados, de modo que un archivo llamado `año.txt` en un Mac no aparecía con ese nombre en un servidor.

### La misma, según para qué

Qué cuenta como igual depende de lo que quieras. Para buscar, quizá te convenga ir más lejos:

```tsugi own
// Sin distinguir mayúsculas, ni ligaduras y otras variantes.
let key(s:Text):Text { s.normalized(form: .nfkc).folded() }

say(key("ESPAÑA"))
say(key("ﬁnal") == key("final"))   // ﬁ es un solo carácter, salido de un PDF
say(key("Straße") == key("STRASSE"))
say("straße".count, " ", "straße".uppercased().count)
```

```text own
españa
true
true
6 7
```

La palabra de la última línea tiene una letra más en mayúsculas. Pasar de mayúscula a minúscula sumando 32 a un byte es un truco de ASCII: con `ß` no hay suma que valga.

`key` conserva los acentos y la virgulilla: `key("año")` no es `key("ano")`. Si tu buscador los pasa por alto, para que `cancion` encuentre `canción`, que sea una decisión tuya, y solo para buscar.

Guarda lo que el usuario escribió, y compara claves hechas a partir de eso. `key("①")` es `"1"`, que viene bien para encontrar y mal para guardar.

## En la frontera

Dentro de un programa, un texto puede ser un `Text` en todas partes. Fuera solo hay bytes: un archivo, un socket, una tubería, el cuerpo de una petición. Así que la conversión se hace en la frontera, una vez en cada sentido:

- cuando entran bytes, *decodifícalos*: `Text::fromUTF8(data)`;
- cuando sale un texto, *codifícalo*: `s.bytes`.

Decodificar puede fallar, porque los bytes pueden ser cualquier cosa. Por eso da un `Text?`, y el compilador no deja que lo olvides.

```tsugi own
let greeting(data:Bytes):Text {
  match Text::fromUTF8(data) {
    .some(name) => `¡Hola, ${name.trimmed()}!`
    nil => "¿Eso es UTF-8? Envíalo en UTF-8, por favor."
  }
}

say(greeting('\x42\x65\x67\x6f\xc3\xb1\x61\n'))   // Begoña en UTF-8
say(greeting('\x42\x65\x67\x6f\xf1\x61\n'))       // Begoña en ISO 8859-1
```

```text own
¡Hola, Begoña!
¿Eso es UTF-8? Envíalo en UTF-8, por favor.
```

### Rechazar, no reparar

Muchas bibliotecas ponen un `�` en lugar de lo que no pueden leer, y siguen adelante. Todos los bytes erróneos acaban siendo el mismo signo, así que lo que había se pierde para siempre. `Espa�a` todavía se adivina; `Bego�a`, según quién la lea. Guarda eso y habrás destruido el nombre de alguien.

Y puede empeorar. En UTF-8, `�` son los bytes `ef bf bd`, y si otro programa los lee como Windows-1252 aparece `ï¿½`. Seguro que te lo has encontrado en alguna página. Son las huellas de dos errores: un texto que se reparó una vez y después se leyó mal. La lectura se puede deshacer; la reparación, no. La letra que hubo allí ya no está en ninguna parte.

Ser amable con los bytes defectuosos tampoco es seguro. `c0 af` es una barra escrita con más bytes de los necesarios. En el año 2000, un conocido servidor web revisaba las rutas en busca de una `/` que llevara fuera de su directorio, no veía ninguna en los bytes, los decodificaba y salía por la puerta. UTF-8 lo prohíbe, y tsugi también:

```tsugi
for b in [
  '/',
  '\xc0\xaf',                    // una barra, demasiado larga
  '\xed\xa0\xbc',                // medio par de subrogados
  '\xe6\xac',                    // 次 sin el final
] {
  say(b.toHex(), ": ", Text::fromUTF8(b))
}
```

```
```

### Un trozo no es un texto

La red entrega los bytes a trozos, y los corta por donde quiere. Si decodificas cada trozo por separado, rompes los caracteres que un corte partió en dos. Primero, únelos:

```tsugi own
let pieces = ['Pr\xc3', '\xb3xima estaci\xc3', '\xb3n']

say(pieces.map { Text::fromUTF8($0) })
say(Text::fromUTF8(pieces.joined(separator: '')))
```

```text own
[nil, nil, nil]
some("Próxima estación")
```

Este fallo es traicionero. En ASCII ningún corte puede partir un carácter, y un mensaje corto llega de una pieza. Así que pasa todas las pruebas que escribiste, y le falla a una clienta de Bogotá un día de mucho trabajo.

## Lo que no es texto

Algunos bytes nunca fueron texto: una imagen, un sonido, un archivo zip, una clave criptográfica, un hash. Puede que alguno parezca una letra. Es casualidad.

Quienes hicieron PNG sabían lo que pasa cuando un programa cree lo contrario. Por eso todo archivo PNG empieza con ocho bytes elegidos para delatar los daños:

| Bytes   | Es                      | Qué detecta                                     |
| ------- | ----------------------- | ----------------------------------------------- |
| `89`    | un valor fuera de ASCII | lo que solo conserva siete bits de cada byte    |
| `PNG`   | su nombre               | nada; está para quien abra el archivo y mire    |
| `\r\n`  | un fin de línea de DOS  | lo que lo convierte en `\n`                     |
| `\x1a`  | el fin de archivo de DOS | nada; detiene un listado antes de que llene la pantalla |
| `\n`    | un fin de línea de Unix | lo que lo convierte en `\r\n`                   |

```
```

```
```

### Bytes deletreados

A veces los bytes tienen que pasar por donde solo cabe texto: un JSON, una URL, un correo. Entonces se deletrean. Para eso están el hexadecimal, Base64 y la codificación con `%` de las URL.

```tsugi own
let png = '\x89PNG\r\n\x1a\n'
say(png.toHex())
say(png.toBase64())
say("España".bytes.toPercent())
say(Bytes(hex: '89504e470d0a1a0a') == .some(png))
```

```text own
89504e470d0a1a0a
iVBORw0KGgo
Espa%C3%B1a
true
```

Es fácil confundir esto con codificar un texto, y va en sentido contrario:

| De            | A                   | Es                | En tsugi              |
| ------------- | ------------------- | ----------------- | --------------------- |
| un texto      | bytes               | codificar         | `s.bytes`             |
| bytes         | un texto, si lo son | decodificar       | `Text::fromUTF8(b)`   |
| unos bytes cualesquiera | letras    | deletrearlos      | `b.toHex()`, `b.toBase64()` |
| esas letras   | los bytes de antes  | volver a leerlos  | `Bytes(hex: h)`, `Bytes(base64: h)` |

Un enlace con una `ñ` hace las dos cosas: el texto se convierte en bytes, y los bytes, en `%C3%B1`.

## ¿Cuál necesito?

| Tienes                                      | Usa                                  |
| ------------------------------------------- | ------------------------------------ |
| un nombre, un título, un mensaje, código fuente | `Text`                           |
| una imagen, un zip, una clave criptográfica, un hash | `Bytes`                     |
| lo que acaba de darte un archivo o un socket | `Bytes`, hasta que lo decodifiques  |
| un límite para personas, “máximo 140”       | `s.count`                            |
| un límite para máquinas, un `Content-Length` | `s.bytes.count`                     |
| dos nombres que comparar                    | `Text`, los dos normalizados         |

Si es para que lo lea una persona, es un `Text`. Si en JavaScript echarías mano de un `Uint8Array`, es `Bytes`.

### Arréglalo

Cada parte de este programa tiene uno de los errores de estas lecciones. Cámbialo hasta que imprima lo que debe.

```tsugi
let name = "José 🍣"

// 1. Un encabezado que dice cuántos bytes vienen después
say(`Content-Length: ${name.count}`)

// 2. Los cuatro primeros caracteres
say(name.bytes[0..<4].escaped())

// 3. ¿Es la misma persona?
say(name == "Jose\u{301} 🍣")
```

```
```

Debería imprimir `Content-Length: 10`, `José` y `true`. En la primera hacen falta bytes; en la segunda, caracteres; en la tercera, `normalized()` en los dos lados.

### Cinco cosas para llevarte a casa

1. Los bytes son números. Se convierten en texto cuando alguien dice en qué codificación están.
2. Unicode es la lista de los caracteres. UTF-8 es una manera de guardarla.
3. Un carácter puede ser muchos puntos de código, y un punto de código, muchos bytes.
4. Decodifica al entrar, codifica al salir y rechaza lo que venga roto.
5. Prueba con `ñ`, `次` y `👨‍👩‍👧`. `"hola"` no demuestra nada.

Para seguir leyendo están los documentos de [`Text`](Text.md) y de [`Bytes`](Bytes.md), en inglés, y el capítulo del recorrido sobre el [texto](/tour/text/). Una [expresión regular](RegExp.md) también trabaja con caracteres enteros.
