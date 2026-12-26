# Velhas implicâncias, resolvidas uma a uma.

tsugi é uma linguagem de tipagem estática, com coleta de lixo, unions e pattern matching. Ela compila para WebAssembly e, por isso, roda aqui mesmo: mude o programa e clique em Executar.

```
```

```
```

## As implicâncias

### Um emoji com tamanho quatro

Um `Text` conta o que uma pessoa contaria. Pontos de código e bytes são outras maneiras de olhar para ele, e você as pede pelo nome. [Onze lições](/bytes-and-text/one-byte-one-letter/) explicam por quê.

```
```

```
```

```
```

```
```

### A regex que corta um caractere ao meio

Para uma expressão regular, um caractere é o mesmo que `Text` conta. Ela nunca pega só um pedaço dele.

```
```

```
```

```
```

### Unicode, mas só entre aspas

Um nome pode estar em qualquer escrita, assim como o texto, e um emoji também é um nome.

```
```

```
```

```
```

### undefined is not a function

Uma chave que pode não existir devolve um opcional, e o compilador não deixa você se esquecer disso. Tire o `?? 0` para ver.

```
```

```
```

```
```

### Um lambda é meia função

Uma função é um valor e, na forma completa, se escreve `{ (x:T, y:U):R in ... }`, com tipos, instruções e tudo. `let mul(...)` é um jeito mais curto de dar nome a uma.

```python title="Python"
add = lambda x, y: x + y
# sem tipos e com uma só expressão
# Para mais, def e um nome
```

```
```

```
```

### Uma classe que diz ser função

Um construtor é só uma função do seu tipo, declarada como `let Point::(...)`, e um tipo pode ter vários. `Point(...)` sempre chama um deles, mas `Point` sozinho é um tipo, não uma função.

```js title="JavaScript"
class Point {
  constructor(x, y) { /* ... */ }
  // e nenhum outro construtor
}
typeof Point  // "function"
Point(3, 4)   // TypeError: falta o 'new'
```

```
```

```
```

### O conjunto escrito como array

Escreve-se um conjunto como um mapa sem os valores, `[3:, 1:]`, e o tipo dele é `[I64:]`. O conjunto vazio é `[:]`. Não é preciso nada que um literal de mapa já não tenha, então qualquer linguagem com literais de mapa poderia fazer o mesmo.

```python title="Python"
{3, 1, 4, 5}
{}  # um dict, não um conjunto
set([3, 1, 4, 5])
# conjunto com uma lista só?
```

```swift title="Swift; em JavaScript, new Set([...])"
let s: Set = [3, 1, 4, 5]
// sem ": Set", vira array
```

```
```

```
```

### O array que é um mapa disfarçado

O índice de um array é um `Int64`, de 0 até antes de `count`. Se for de outro tipo, é erro de compilação; se estiver fora do intervalo, o programa é interrompido. Troque `a[1]` por `a[1.5]` para ver.

```
```

```php title="PHP"
$a = [10, 20, 30];
$a[1.5] = "in between";
// 1.5 vira 1: lá se foi o 20
```

```
```

```
```

### Chaves que só podem ser strings

Qualquer coisa `Hashable` serve de chave: um número, um texto, um array, um conjunto, uma tupla. O tipo se chama `Dict`, mas também atende por `Map`, `Dictionary` ou `Hash`, os nomes que tem em outras linguagens.

```
```

```
```

```
```

```
```

### Mudei b, e a mudou junto

Arrays, mapas e structs são valores, copiados só quando um deles muda. O que é compartilhado fica escrito no código: `b^` é um link para `b`.

```
```

```
```

```
```

### O estouro que passa em silêncio

Uma soma que não cabe interrompe o programa, que diz onde foi. Se você quer mesmo que o número dê a volta, escreva `&+`.

```c title="C; Java e Go também dão a volta"
INT64_MAX + 1
// INT64_MIN, ou coisa pior
```

```
```

```
```

### Se é compilada, não tem eval

Um `World` traz o verificador de tipos do próprio compilador e um interpretador. Um erro no código que ele executa volta como um valor.

```js title="JavaScript"
const double = n => n * 2
eval("double(1.5)")  // 3
// e ninguém verificou nada
```

```
```

```
```

## Aprenda aqui mesmo

Cada exemplo do tour é um programa que você pode mudar e executar na própria página. Comece por onde quiser.

Ou abra um [notebook](/notebook/) e escreva os seus.

## Rode na sua máquina

O próprio compilador é um programa em WebAssembly, que já vem compilado no repositório. Ele só precisa do [wasmtime](https://wasmtime.dev), versão 47 ou mais nova.

```
```

A [referência](reference.md) traz todas as regras, e [a documentação](README.md) tem uma página para cada tipo padrão (ambas em inglês).
