# Un cuaderno de tsugi

Cambia una celda y pulsa **Shift+Enter** para ejecutarla. Cada celda ve las que tiene encima y nada más: si cambias una, lo que viene después vuelve a empezar desde ahí. Por eso un cuaderno siempre significa lo que dice de arriba abajo, sin importar en qué orden lo escribiste.

```tsugi
let fib(n:I64):I64 { n < 2 ? n : fib(n - 1) + fib(n - 2) }
(1...15).map(fib)
```

Debajo de cada celda aparece su último valor, y también todo lo que la celda imprime.

## Contar palabras

```tsugi
let text = "tres tristes tigres tragaban trigo en un trigal en tres tristes trastos tragaban trigo tres tristes tigres"
var seen:[Text:I64] = [:]
for word in text.splitted(" ") { seen[word] = (seen[word] ?? 0) + 1 }
seen
```

```tsugi
for word in seen.keys() {
  let n = seen[word] ?? 0
  say(`${word.paddedEnd(8)} ${"█".repeated(n)} ${n}`)
}
```

## Los errores se detectan antes de ejecutar

Una celda se comprueba con el mismo rigor que un programa entero. Escribe `fib(20)` aquí para corregirla.

```tsugi
fib(2.5)
```

## Tus propios tipos

```tsugi
struct Point { .x:F64, .y:F64 }

extend Point {
  let .size:F64 { sqrt(.x * .x + .y * .y) }
}

let points = [Point(3.0, 4.0), Point(5.0, 12.0)]
points.map({ p in p.size })
```

## Módulos

Con tsugi vienen [algunos módulos](https://github.com/dankogai/tsugi/tree/main/modules): fracciones, números de coma flotante de cualquier precisión, primos, CSV, números de versión, mapas y conjuntos ordenados por sus claves, y otros que cuesta poco copiar. `1n.over(10)` es la fracción 1/10, exacta. Un módulo de cualquier otro sitio se usa por su URL.

```tsugi
use rational from './modules/rational.tsugi'

say(0.1 + 0.2)
say(1n.over(10) + 2n.over(10))
```

Las celdas se interpretan, y eso es mucho más lento que un programa compilado. Si buscas velocidad, ve al [recorrido](https://tsugi-lang.github.io/es/tour/hello/): allí los ejemplos se compilan.
