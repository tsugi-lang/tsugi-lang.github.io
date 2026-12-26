# Viejas molestias, corregidas una a una.

tsugi es un lenguaje de tipado estático, con recolección de basura, uniones y coincidencia de patrones. Se compila a WebAssembly, así que funciona aquí mismo: cambia el programa y pulsa Ejecutar.

```
```

```
```

## Las molestias

### Un emoji mide cuatro

Un `Text` cuenta lo que contaría quien lo lee. Los puntos de código y los bytes son otras formas de verlo, y se piden por su nombre. El porqué, en [once lecciones](/bytes-and-text/one-byte-one-letter/).

```
```

```
```

```
```

```
```

### Una expresión regular que parte un carácter por la mitad

Una expresión regular coincide con los mismos caracteres que cuenta `Text`, nunca con un trozo de uno.

```
```

```
```

```
```

### Unicode, pero solo entre comillas

Un nombre puede estar en cualquier escritura, igual que el texto, y un emoji también es un nombre.

```
```

```
```

```
```

### undefined is not a function

Una clave que puede faltar da un opcional, y el compilador no deja que lo olvides. Quita el `?? 0` y verás.

```
```

```
```

```
```

### Una lambda es media función

Una función es un valor, y en su forma completa se escribe `{ (x:T, y:U):R in ... }`, con sus tipos y todas las sentencias que quieras. `let mul(...)` es una forma más corta de darle nombre.

```python title="Python"
add = lambda x, y: x + y
# sin tipos y con una sola expresión
# Para más, def y un nombre
```

```
```

```
```

### Una clase que dice ser una función

Un constructor no es más que una función de su tipo, que se declara como `let Point::(...)`, y un tipo puede tener varios. `Point(...)` llama siempre a uno, pero `Point` a solas es un tipo, no una función.

```js title="JavaScript"
class Point {
  constructor(x, y) { /* ... */ }
  // y ningún otro constructor
}
typeof Point  // "function"
Point(3, 4)   // TypeError: falta 'new'
```

```
```

```
```

### Un conjunto que se escribe como un array

Un conjunto se escribe como un mapa sin valores, `[3:, 1:]`, y su tipo es `[I64:]`. El vacío es `[:]`. No hace falta nada que no esté ya en los literales de mapa, así que cualquier lenguaje que los tenga podría escribir así sus conjuntos.

```python title="Python"
{3, 1, 4, 5}
{}  # un diccionario, no un conjunto
set([3, 1, 4, 5])
# ¿un conjunto de una lista?
```

```swift title="Swift; en JavaScript, new Set([...])"
let s: Set = [3, 1, 4, 5]
// sin ": Set", un array
```

```
```

```
```

### Un array que en el fondo es un mapa

El índice de un array es un `Int64` que va desde 0 y no llega a `count`. Si es de otro tipo, es un error; si se sale del rango, el programa se detiene. Cambia `a[1]` por `a[1.5]` y verás.

```js title="JavaScript"
const a = [10, 20, 30]
a[1.5] = "in between"
a.length        // 3
Object.keys(a)  // [..., "2", "1.5"]
```

```php title="PHP"
$a = [10, 20, 30];
$a[1.5] = "in between";
// 1.5 se trunca a 1: adiós al 20
```

```
```

```
```

### Claves que solo pueden ser cadenas

Sirve de clave cualquier cosa que sea `Hashable`: un número, un texto, un array, un conjunto, una tupla. El tipo se llama `Dict`, y también se puede escribir `Map`, `Dictionary` o `Hash`, que son sus nombres en otros lenguajes.

```
```

```
```

```
```

```
```

### Cambié b y también cambió a

Los arrays, los mapas y las estructuras son valores, y solo se copian cuando uno de ellos cambia. Compartir se escribe: `b^` es un enlace a `b`.

```
```

```
```

```
```

### El desbordamiento que da la vuelta sin avisar

Si una suma no cabe, el programa se detiene y dice dónde. Cuando de verdad quieres que dé la vuelta, está `&+`.

```c title="C; Java y Go también dan la vuelta"
INT64_MAX + 1
// INT64_MIN, o algo peor
```

```
```

```
```

### Si es compilado, no hay eval

Un `World` lleva dentro el mismo verificador de tipos del compilador y un intérprete. Si hay un error en lo que ejecuta, vuelve como un valor.

```js title="JavaScript"
const double = n => n * 2
eval("double(1.5)")  // 3
// y nadie comprobó nada
```

```
```

```
```

## Apréndelo aquí

Cada ejemplo del recorrido es un programa que puedes cambiar y ejecutar en la página. Empieza por donde quieras.

O abre un [cuaderno](/notebook/) y escribe los tuyos.

## Ejecútalo en tu máquina

El propio compilador es un programa de WebAssembly, y el repositorio lo trae ya compilado. Lo único que necesita es [wasmtime](https://wasmtime.dev) 47 o posterior.

```
```

La [referencia](reference.md) recoge todas las reglas, y la [documentación](README.md) dedica una página a cada tipo estándar. Ambas están en inglés.
