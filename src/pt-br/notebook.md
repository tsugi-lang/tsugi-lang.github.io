# Um notebook de tsugi

Mude uma célula e aperte **Shift+Enter** para executá-la. Cada célula enxerga as que estão acima dela, e mais nada: se você muda uma, tudo o que vem depois recomeça dali. Por isso um notebook sempre quer dizer o que está escrito, de cima para baixo, não importa em que ordem você o escreveu.

```tsugi
let fib(n:I64):I64 { n < 2 ? n : fib(n - 1) + fib(n - 2) }
(1...15).map(fib)
```

O último valor de uma célula aparece embaixo dela, assim como tudo o que ela imprime.

## Contando palavras

```tsugi
let text = "o sabiá não sabia que o sábio sabia que o sabiá não sabia assobiar"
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

## Um erro aparece antes de executar

Uma célula é verificada com o mesmo rigor de um programa inteiro. Escreva `fib(20)` aqui para consertar.

```tsugi
fib(2.5)
```

## Seus próprios tipos

```tsugi
struct Point { .x:F64, .y:F64 }

extend Point {
  let .size:F64 { sqrt(.x * .x + .y * .y) }
}

let points = [Point(3.0, 4.0), Point(5.0, 12.0)]
points.map({ p in p.size })
```

## Módulos

O tsugi já vem com [alguns módulos](https://github.com/dankogai/tsugi/tree/main/modules): frações, números de ponto flutuante com a precisão que você quiser, números primos, CSV, números de versão, mapas e conjuntos na ordem das chaves e outros que custam pouco para copiar. `1n.over(10)` é a fração 1/10, exata. Um módulo de qualquer outro lugar é usado pela URL.

```tsugi
use rational from './modules/rational.tsugi'

say(0.1 + 0.2)
say(1n.over(10) + 2n.over(10))
```

As células são interpretadas, o que é bem mais lento do que um programa compilado. Se precisar de velocidade, vá ao [tour](https://tsugi-lang.github.io/pt-br/tour/hello/), onde os exemplos são compilados.
