# Bytes e texto

Houve um tempo em que uma sequência de bytes era um texto, e ninguém precisava saber a diferença. Quem escreve em português nunca teve essa sorte. São onze lições curtas sobre o que é um byte, o que é um caractere e o que dá errado entre os dois, com programas para mudar e executar.

## Um byte, uma letra

Nos anos 1960, os americanos combinaram um número para cada letra que usavam. O nome do acordo é ASCII. São 128 números, o `a` é o 97, e em um byte cabem 256. Uma letra cabia em um byte, então, e um texto era uma sequência de bytes. Ninguém precisava saber a diferença, porque não havia diferença à vista.

Isso valia para eles. O ASCII não tem `ã` nem `ç`, nem acento em letra nenhuma: não dá para escrever “não”. Ele não foi feito para nós.

Foi uma sorte deles. A tragédia é que ela passou por lei da natureza. A linguagem C chamou o byte de `char`, e gerações inteiras aprenderam ali que os dois são a mesma coisa.

```c own title="C"
char s[] = "ação";  // quatro letras
strlen(s)           // 6
```

Nunca foram. Um caractere é o que uma pessoa lê. Um byte é o que uma máquina guarda: um número de 0 a 255.

```tsugi own
for s in ["next", "próximo", "次"] {
  say(`${s}: ${s.count} characters, ${s.bytes.count} bytes`)
}
```

```text own
next: 4 characters, 4 bytes
próximo: 7 characters, 8 bytes
次: 1 characters, 3 bytes
```

As três palavras dizem a mesma coisa. `次` é “próximo” em japonês, se lê *tsugi* e dá nome a esta linguagem. Ele ainda vai aparecer muito por aqui.

Só na primeira linha os dois números batem. Um programa testado apenas com `"hello"` parece certo, conte ele o que contar, e é assim que o erro sobrevive.

O tsugi tem um tipo para cada coisa:

|                 | `Text`                   | `Bytes`                       |
| --------------- | ------------------------ | ----------------------------- |
| Como se escreve | `"次"`                    | `'\xe6\xac\xa1'`              |
| É feito de      | caracteres               | bytes                         |
| Serve para      | pessoas                  | arquivos, redes e máquinas    |
| Em JavaScript   | `String`, mais ou menos  | `Uint8Array`                  |
| Em Python       | `str`, mais ou menos     | `bytes`                       |

E eles não se misturam. Juntar um com o outro é um erro, apontado antes de o programa rodar:

```
```

```
```

Troque `' stop'` por `" stop"` e execute de novo.

## O que os bytes querem dizer

Aqui estão quatro bytes. O que eles são?

```tsugi
let b = '\xf0\x9f\x8d\xa3'

say("Four numbers:  ", b.map { $0.u8 })                                // quatro números
say("One number:    ", b.reduce(U32(0)) { $0 * 256 + U32($1) })        // um número
say("Two numbers:   ", [0, 2].map { I64(b[$0]) * 256 + I64(b[$0 + 1]) })  // dois números
say("A text:        ", Text::fromUTF8(b) ?? "none")                    // um texto
```

```
```

Todas as respostas estão certas, e os bytes não dizem qual delas era a intenção. Quem diz é outra coisa: o nome do arquivo, um cabeçalho que chegou antes, a documentação de um formato, um acordo entre duas pessoas.

O acordo sobre quais bytes representam quais caracteres se chama *codificação*. Existem muitas. Veja os bytes de um `ã` e de um `次`:

| Codificação                 | `ã`       | `次`        |
| --------------------------- | --------- | ---------- |
| UTF-8                       | `c3 a3`   | `e6 ac a1` |
| UTF-16                      | `00 e3`   | `6b 21`    |
| ISO 8859-1 e Windows-1252   | `e3`      | não tem    |
| CP850, a do DOS             | `c6`      | não tem    |
| Mac Roman                   | `8b`      | não tem    |
| Shift_JIS, japonesa         | não tem   | `8e 9f`    |

Ou seja, “texto puro” não existe. Um texto de codificação desconhecida ainda não é um texto: são bytes. E o palpite errado muitas vezes parece certo:

```tsugi
let utf16 = '\x6b\x21'           // 次, em UTF-16
say(Text::fromUTF8(utf16) ?? "not UTF-8")
```

```
```

Nenhum erro, nenhum aviso. Só o texto errado.

## Quando ação vira aÃ§Ã£o

128 números bastavam para o inglês, e para mais ninguém. O primeiro remendo foi trocar sinais por letras: cada país tinha o seu próprio código de sete bits. No de Portugal, o `Ã`, o `Ç` e o `Õ` ocupavam o lugar de `[`, `\` e `]`, e o `ã`, o `ç` e o `õ`, o de `{`, `|` e `}`. Dava para escrever “ação”. Já um programa em C com `{ return a[i]; }` aparecia assim: `ã return aÃiÕ; õ`. A barra invertida, `5c`, era um `Ç`.

O segundo remendo foi a metade de cima do byte, onde o ASCII tinha deixado mais 128 números livres. Os europeus ocidentais puseram ali os seus acentos, e os gregos e os russos, as suas próprias letras, nos mesmos números.

| O byte `e3` em       | É   |
| -------------------- | --- |
| ISO 8859-1           | `ã` |
| ISO 8859-7, grega    | `γ` |
| Windows-1251, russa  | `г` |
| KOI8-R, também russa | `Ц` |
| CP850, a do DOS      | `Ò` |

Nem era preciso sair do país. Um arquivo gravado no Windows e aberto no console do DOS transformava “ação” em `aþÒo`, no mesmo computador.

O japonês precisa de milhares de caracteres, então usou dois bytes para a maioria deles, e de três maneiras diferentes. As páginas ilegíveis eram tão comuns que ganharam nome: 文字化け, *mojibake*, “caracteres que viraram outra coisa”. O inglês não tinha uma palavra para isso e pegou essa emprestada.

O português também não tem a palavra, mas você conhece a coisa. É o UTF-8 lido como ISO 8859-1, em que cada byte é o caractere daquele número:

```tsugi own
let latin1(b:Bytes):Text {
  Text::fromCodePoints(b.map { U32($0) }) ?? ""
}

let served = "ação, São Paulo".bytes
say(latin1(served))

// Nada se perdeu ainda, e dá para desfazer: é só voltar aos mesmos
// bytes e desta vez ler como UTF-8.
let again = latin1(served).codepoints.map { Byte($0) }
say(Text::fromUTF8(again) ?? "not UTF-8")
```

```text own
aÃ§Ã£o, SÃ£o Paulo
ação, São Paulo
```

Quando você vir um `Ã` onde deveria haver outra letra, já sabe: em geral o texto está inteiro, e o erro foi do programa que leu.

### O espaço escondido no à

Em UTF-8, `à` é `c3 a0`. Em ISO 8859-1, `a0` sozinho é um espaço, aquele que não deixa quebrar a linha. Veja o que acontece com um programa que procura espaços byte a byte, por essa tabela:

```tsugi own
let line = "Vou à praia"
let words = line.bytes.splitted('\xa0')  // um espaço, em ISO 8859-1

for word in words { say(word.escaped(), ": ", Text::fromUTF8(word)) }
say(line.splitted(" "))
```

```text own
Vou \xc3: nil
 praia: some(" praia")
["Vou", "à", "praia"]
```

Ele achou um espaço no meio de uma letra e a partiu em dois. Sobrou um `c3` sem par, que não é nada, e a primeira metade da frase deixou de ser texto. É um defeito traiçoeiro: `á`, `ã` e `é` passam ilesos, e só o `à` quebra. Não havia nada de errado com o texto. O programa é que tomou um byte por um caractere.

No Japão era pior. Em Shift_JIS, `表` é `95 5c`, e aquele `5c` é a barra invertida, a que inicia um escape. O programa engolia a barra, e o texto desmoronava dali em diante. Os programadores japoneses sabiam de cor a lista dos caracteres perigosos.

Em UTF-8, pelo menos isso não acontece: nenhum pedaço de letra se passa por uma barra, uma aspa ou uma chave. O porquê está na [lição sobre ele](#utf-8-by-hand).

## Unicode não é uma codificação

A saída foi uma lista só, para todo mundo. O Unicode dá um número a cada caractere das escritas do mundo, o seu *ponto de código*, e esse número é o mesmo em todos os países.

```
```

```
```

Mas número não é byte. O `🍣` é o número 127843, que não cabe em um byte. Como guardar os números é um segundo acordo, e também existem vários:

| Codificação | `A`           | `次`           | `🍣`          |
| ----------- | ------------- | ------------- | ------------- |
| UTF-8       | `41`          | `e6 ac a1`    | `f0 9f 8d a3` |
| UTF-16      | `00 41`       | `6b 21`       | `d8 3c df 63` |
| UTF-32      | `00 00 00 41` | `00 00 6b 21` | `00 01 f3 63` |

Por isso, “está em Unicode?” é só meia pergunta. A outra metade é “em qual codificação?”.

### Por que o JavaScript diz 2

A ideia original era que o Unicode coubesse em 16 bits. Windows, Java e JavaScript foram construídos sobre isso, com uma unidade de 16 bits para cada caractere. Depois ele cresceu, e tudo o que veio além dos primeiros 65536 se escreve com duas unidades, um par de *surrogates*, ou substitutos.

```
```

```
```

```
```

Esse `2` não conta caracteres nem bytes. Conta as unidades de uma decisão tomada em 1991. O tsugi nem oferece uma visão em UTF-16.

## UTF-8 feito à mão

Ken Thompson e Rob Pike projetaram o UTF-8 numa noite de 1992, numa lanchonete de Nova Jersey, em um jogo americano de papel. Ele cabe inteiro em uma tabela:

| Pontos de código     | Bytes                                 |
| -------------------- | ------------------------------------- |
| U+0000 a U+007F      | `0xxxxxxx`                            |
| U+0080 a U+07FF      | `110xxxxx 10xxxxxx`                   |
| U+0800 a U+FFFF      | `1110xxxx 10xxxxxx 10xxxxxx`          |
| U+10000 a U+10FFFF   | `11110xxx 10xxxxxx 10xxxxxx 10xxxxxx` |

O primeiro byte diz quantos são, e os outros começam com `10`. Os bits do número entram no lugar dos `x`.

```
```

```
```

Veja o que se ganha com isso:

- ASCII já é UTF-8, byte por byte. Nada do que era antigo precisou ser convertido.
- Um byte abaixo de `80` é sempre o próprio caractere ASCII, nunca um pedaço de outro. Um `{` é um `{`, e não um `ã`.
- Qualquer byte diz se ali começa um caractere, então quem cai no meio do texto consegue se achar.
- Pôr os bytes em ordem põe os pontos de código em ordem.

Há um só perigo, e é justamente a primeira vantagem. Como ASCII é UTF-8, um programa que toma bytes por caracteres funciona, e continua funcionando, até o primeiro `ã`. A sorte e a tragédia, tudo de novo.

## Que tamanho tem um texto?

Durante anos, quem programava só em inglês pôde deixar esse problema para os outros. `naïve` se escreve também `naive`, e os nomes de gente de longe eram um bug alheio. Aqui, os nomes eram os nossos: João, Conceição, Antônio. A solução mais comum foi tirar os acentos, e muito cadastro ainda está cheio de JOAO. Não era solução: era o cliente se adaptando ao defeito do programa.

Então os emojis chegaram a todos os celulares, e o problema bateu à porta de todo mundo.

```
```

```
```

```
```

Três linguagens, três respostas, e nenhuma delas é um. O que o leitor vê como um caractere se chama *cluster de grafemas* (*grapheme cluster*), e pode ter um ponto de código ou muitos. É isso que `count` conta em tsugi, assim como em Swift.

```
```

```
```

`👍🏽` é um polegar e um tom de pele. `🇯🇵` são as letras J e P, de um conjunto criado só para bandeiras. A família são três pessoas e dois caracteres de ligação entre elas.

Nunca foi uma questão de emojis. `𠮷` é outra forma de escrever `吉`, e há japoneses com esse caractere no nome. Ele ocupa quatro bytes desde 2001, e os formulários já o recusavam antes de recusar os emojis: o `utf8` do MySQL guardava no máximo três bytes, e o de verdade teve de se chamar `utf8mb4`. O hindi e o coreano juntam várias letras em um só caractere todos os dias.

E o SMS castiga quem escreve em português. O alfabeto dele, de sete bits, tem `é`, `è` e `à`, mas não tem `á`, `ã`, `õ`, `ê` nem `ó`. Basta um “não” com til, e a mensagem inteira vai em UTF-16: em vez de 160 caracteres, cabem 70.

Por isso, “que tamanho tem?” pede antes outra pergunta:

| O que você quer saber                        | O que usar           |
| -------------------------------------------- | -------------------- |
| quantos caracteres uma pessoa contaria       | `s.count`            |
| quanto espaço ocupa, guardado ou transmitido | `s.bytes.count`      |
| como o Unicode o escreve                     | `s.codepoints.count` |
| que largura tem na tela                      | a fonte. Contagem nenhuma sabe |

## Onde cortar

Um título precisa ser curto, uma coluna tem limite, uma prévia mostra só o começo. Mais cedo ou mais tarde, todo programa corta um texto. Na maioria das linguagens, ele pode cortar um caractere ao meio.

```js title="JavaScript"
"🍣!".slice(0, 1)
// "\ud83c", meio sushi
```

```python title="Python"
"👨‍👩‍👧"[:1]
# "👨", e a família sumiu
```

```go own title="Go"
"Próxima estação"[:3]
// "Pr\xc3", que não é UTF-8
```

Uma posição em `Bytes` é um byte, e uma posição em um `Text` é um caractere:

```tsugi own
let s = "Próxima estação"

say(s.bytes[0..<3].escaped())
say(Text::fromUTF8(s.bytes[0..<3]))
say(s[0..<3])
```

```text own
Pr\xc3
nil
Pró
```

E se o limite for mesmo em bytes? Então conte os bytes, mas corte entre os caracteres:

```tsugi own
// O quanto de `s` cabe em `room` bytes, só com caracteres inteiros.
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

let post = "Pão de queijo🧀 com a vovó👨‍👩‍👧"
for room in [2, 16, 18, 40, 48] { say(room, ": ", fitted(post, room)) }
```

```text own
2: P
16: Pão de queijo
18: Pão de queijo🧀
40: Pão de queijo🧀 com a vovó
48: Pão de queijo🧀 com a vovó👨‍👩‍👧
```

Inverter um texto é cortá-lo em todos os lugares de uma vez. Por pontos de código, o acento cai na letra errada, e o B e o R da bandeira do Brasil viram R e B, que não são bandeira nenhuma:

```tsugi own
let s = "cafe\u{301}s 🇧🇷"
let points = s.codepoints.toArray().reversed()

say(Text::fromCodePoints(points) ?? "")
say(Text(s.toArray().reversed()))
```

```text own
🇷🇧 śefac
🇧🇷 séfac
```

## A mesma letra, duas vezes

Até os mesmos caracteres podem ter outros bytes.

```tsugi own
let a = "S\u{e3}o Paulo"         // ã
let b = "Sa\u{303}o Paulo"       // a, e um til para pôr em cima

say(a, " ", b)
say((a.count, b.count))
say((a.bytes.count, b.bytes.count))
say(a == b)
say(a.normalized() == b.normalized())
```

```text own
São Paulo São Paulo
(9, 9)
(10, 11)
false
true
```

Os dois parecem iguais, e para quem lê são iguais mesmo. O Unicode tem as duas formas porque as codificações mais antigas tinham as duas. `normalized()` escolhe uma, então use nos dois textos antes de comparar, procurar ou usar como chave.

Vale para todos os nossos acentos: `ç` pode ser `c` e uma cedilha, e `é` pode ser `e` e um acento agudo. O antigo sistema de arquivos do Mac guardava todos os nomes assim, desmontados. Um arquivo chamado `ação.txt` no Mac não era encontrado por esse nome em um servidor.

### A mesma, para certos fins

O que conta como igual depende do que você pergunta. Em uma busca, pode valer a pena ir mais longe:

```tsugi own
// Sem distinguir maiúsculas de minúsculas, nem uma ligadura das suas letras.
let key(s:Text):Text { s.normalized(form: .nfkc).folded() }

// Sem os acentos também: desmonta as letras e joga fora as marcas.
let bare(s:Text):Text {
  let points = key(s).normalized(form: .nfd).codepoints
  Text::fromCodePoints(points.filter { $0 < 0x300 || $0 > 0x36f }) ?? ""
}

say(key("AÇÃO") == key("ação"))
say(key("ﬁnal") == key("final"))         // `ﬁ` em um só caractere
say(bare("São Paulo"))
say(bare("avó"), " ", bare("avô"))
say("straße".count, " ", "straße".uppercased().count)
```

```text own
true
true
sao paulo
avo avo
6 7
```

O `ﬁ` da segunda linha vem de brinde quando se copia o texto de um PDF.

Tirar os acentos ajuda quem busca com pressa, mas muda a palavra. `avó` e `avô` só se distinguem pelo acento: sem ele, a avó e o avô viram a mesma pessoa. Use isso para achar, nunca para guardar nem para decidir que duas coisas são iguais.

A última linha ganhou uma letra ao passar para maiúsculas. Somar 32 a um byte para obter a minúscula é um truque do ASCII, não uma regra dos textos.

Guarde o que o usuário escreveu e compare chaves feitas a partir disso. `key("①")` é `"1"`, o que é bom para encontrar e ruim para guardar.

## Na fronteira

Dentro de um programa, um texto pode ser `Text` por toda parte. Do lado de fora só há bytes: um arquivo, um socket, um pipe, o corpo de uma requisição. A conversão, então, se faz na fronteira, uma vez em cada sentido:

- quando os bytes entram, *decodifique*: `Text::fromUTF8(data)`;
- quando o texto sai, *codifique*: `s.bytes`.

A decodificação pode falhar, já que os bytes podem ser qualquer coisa. Por isso ela devolve um `Text?`, e o compilador não deixa você se esquecer.

```tsugi own
let greeting(data:Bytes):Text {
  match Text::fromUTF8(data) {
    .some(name) => `Hello, ${name.trimmed()}!`
    nil => "Is that UTF-8? Please send UTF-8."
  }
}

say(greeting('Jo\xc3\xa3o\n'))   // João em UTF-8
say(greeting('Jo\xe3o\n'))       // João em ISO 8859-1
```

```text own
Hello, João!
Is that UTF-8? Please send UTF-8.
```

### Recuse, não remende

Muitas bibliotecas põem um `�` no lugar do que não conseguem ler e seguem em frente. Todo byte errado vira a mesma marca, então o que havia ali se perde para sempre. Salve isso, e você destruiu o nome de alguém.

`SÃ£o Paulo` ainda tem conserto, porque os bytes estão todos ali. `S�o Paulo` não tem mais: aquilo pode ter sido qualquer letra. E existe o terceiro estágio, `Sï¿½o Paulo`, que você com certeza já viu. São os três bytes do próprio `�`, `ef bf bd`, lidos como Windows-1252: um texto remendado uma vez e depois lido errado. Nada traz o original de volta.

Ser gentil com bytes errados também não é seguro. `c0 af` é uma barra escrita com mais bytes do que precisa. Em 2000, um servidor web bem conhecido procurou no caminho pedido uma `/` que levasse para fora do diretório, não viu nenhuma entre os bytes, decodificou tudo e saiu pela porta. O UTF-8 proíbe isso, e o tsugi também:

```tsugi
for b in [
  '/',
  '\xc0\xaf',                    // uma barra, comprida demais
  '\xed\xa0\xbc',                // metade de um par de surrogates
  '\xe6\xac',                    // 次 sem o final
] {
  say(b.toHex(), ": ", Text::fromUTF8(b))
}
```

```
```

### Um pedaço não é um texto

A rede entrega os bytes em pedaços e corta onde bem entende. Decodifique cada pedaço, e você quebra os caracteres que ficaram em cima de um corte. Junte antes:

```tsugi own
let pieces = ['Pr\xc3', '\xb3xima esta\xc3', '\xa7\xc3\xa3o']

say(pieces.map { Text::fromUTF8($0) })
say(Text::fromUTF8(pieces.joined(separator: '')))
```

```text own
[nil, nil, nil]
some("Próxima estação")
```

Esse bug é dos piores. Em ASCII nenhum caractere fica em cima de um corte, e uma mensagem pequena chega em um pedaço só. O programa passa em todos os testes que você escreveu e falha com um cliente de São João del-Rei, em um dia de movimento.

## O que não é texto

Há bytes que nunca foram texto: uma imagem, um som, um arquivo zip, uma chave criptográfica, um hash. Alguns podem até parecer letras. É coincidência.

Quem criou o PNG sabia o que acontece quando um programa pensa o contrário. Por isso, todo arquivo PNG começa com oito bytes escolhidos para denunciar o estrago:

| Bytes   | O que é                  | O que denuncia                                  |
| ------- | ------------------------ | ----------------------------------------------- |
| `89`    | algo que não é ASCII     | quem só guarda sete bits de cada byte           |
| `PNG`   | o nome                   | nada; está ali para quem for olhar              |
| `\r\n`  | um fim de linha do DOS   | quem o transforma em `\n`                       |
| `\x1a`  | o fim de arquivo do DOS  | nada; interrompe a listagem antes que ela encha a tela |
| `\n`    | um fim de linha do Unix  | quem o transforma em `\r\n`                     |

```
```

```
```

### Bytes escritos com letras

Às vezes os bytes precisam passar por onde só passa texto: um JSON, uma URL, um e-mail. Nesse caso, escreva os bytes com letras. É para isso que servem o hexadecimal, o Base64 e a codificação por porcentagem das URLs.

```
```

```
```

É fácil confundir isso com codificar um texto, mas o sentido é o contrário:

| De             | Para                  | É                     | Em tsugi              |
| -------------- | --------------------- | --------------------- | --------------------- |
| um texto       | bytes                 | codificar             | `s.bytes`             |
| bytes          | um texto, se for um   | decodificar           | `Text::fromUTF8(b)`   |
| quaisquer bytes | letras               | escrever com letras   | `b.toHex()`, `b.toBase64()` |
| essas letras   | os bytes de novo      | ler de volta          | `Bytes(hex: h)`, `Bytes(base64: h)` |

Um link com `次` faz as duas coisas: o texto vira bytes, e os bytes viram `%E6%AC%A1`.

## Qual dos dois eu quero?

| Você tem                                       | Use                                  |
| ---------------------------------------------- | ------------------------------------ |
| um nome, um título, uma mensagem, código-fonte | `Text`                               |
| uma imagem, um arquivo zip, uma chave criptográfica, um hash | `Bytes`                |
| o que um arquivo ou um socket acabou de entregar | `Bytes`, até você decodificar      |
| um limite para uma pessoa, “no máximo 140”     | `s.count`                            |
| um limite para uma máquina, um `Content-Length` | `s.bytes.count`                     |
| dois nomes para comparar                       | `Text`, os dois normalizados         |

Se é para uma pessoa ler, é um `Text`. Se em JavaScript você usaria um `Uint8Array`, é `Bytes`.

### Conserte

Cada parte deste programa tem um dos erros destas lições. Mude o que for preciso até ele imprimir o que deveria.

```tsugi
let name = "José 🍣"

// 1. Um cabeçalho que diz quantos bytes vêm depois
say(`Content-Length: ${name.count}`)

// 2. Os quatro primeiros caracteres
say(name.bytes[0..<4].escaped())

// 3. É a mesma pessoa?
say(name == "Jose\u{301} 🍣")
```

```
```

Ele deveria imprimir `Content-Length: 10`, `José` e `true`. A primeira parte quer bytes, a segunda quer caracteres, e a terceira, `normalized()` nos dois lados.

### Cinco coisas para levar para casa

1. Bytes são números. Eles viram texto quando alguém diz em qual codificação.
2. Unicode é a lista dos caracteres. UTF-8 é uma maneira de guardá-la em bytes.
3. Um caractere pode ser vários pontos de código, e um ponto de código, vários bytes.
4. Decodifique na entrada, codifique na saída e recuse o que estiver quebrado.
5. Teste com `ã`, `次` e `👨‍👩‍👧`. `"hello"` não prova nada.

Continue na documentação de [`Text`](Text.md) e de [`Bytes`](Bytes.md), em inglês, ou no capítulo do tour sobre [texto](/tour/text/). Uma [expressão regular](RegExp.md) também só pega caracteres inteiros.
