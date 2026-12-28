# Bytes and Text

For a while a stream of bytes was a stream of text, and nobody had to know the difference. Most of the world never had that luck. Eleven short lessons on what a byte is, what a character is, and what goes wrong between them, with programs to change and run.

## One byte, one letter

In the 1960s the Americans agreed on a number for each letter they used. They called it ASCII. It has 128 numbers, `a` is 97, and a byte has room for 256. So a letter fit in a byte, a stream of text was a stream of bytes, and nobody had to know the difference, because there was none to see.

That was the luck. The tragedy is that it was taken for a law of nature. C named its byte `char`, and generations learned from it that the two are one.

```c title="C"
char s[] = "次";  // one character
strlen(s)         // 3
```

They never were. A character is what a person reads. A byte is what a machine stores: a number from 0 to 255.

```tsugi
for s in ["next", "naïve", "次"] {
  say(`${s}: ${s.count} characters, ${s.bytes.count} bytes`)
}
```

```text
next: 4 characters, 4 bytes
naïve: 5 characters, 6 bytes
次: 1 characters, 3 bytes
```

Only the first comes out even. A program tried on nothing but `"hello"` looks right whichever of the two it counts, and that is how the mistake lives on.

tsugi has a type for each:

|               | `Text`                   | `Bytes`                       |
| ------------- | ------------------------ | ----------------------------- |
| Written       | `"次"`                    | `'\xe6\xac\xa1'`              |
| Made of       | characters               | bytes                         |
| For           | people                   | files, networks and machines  |
| In JavaScript | `String`, more or less   | `Uint8Array`                  |
| In Python     | `str`, more or less      | `bytes`                       |

And they don't mix. Joining one to the other is an error, caught before the program runs:

```tsugi
say("next" ++ ' stop')
```

```text
main.tsugi:1:15: error: operand of `++` must be Text, found Bytes; in double quotes it is a Text
```

Change `' stop'` to `" stop"` and run it again.

## What bytes mean

Here are four bytes. What are they?

```tsugi
let b = '\xf0\x9f\x8d\xa3'

say("Four numbers:  ", b.map { $0.u8 })
say("One number:    ", b.reduce(U32(0)) { $0 * 256 + U32($1) })
say("Two numbers:   ", [0, 2].map { I64(b[$0]) * 256 + I64(b[$0 + 1]) })
say("A text:        ", Text::fromUTF8(b) ?? "none")
```

```text
Four numbers:  [240, 159, 141, 163]
One number:    4036988323
Two numbers:   [61599, 36259]
A text:        🍣
```

Every answer is right, and the bytes won't tell you which was meant. Something else has to: the name of the file, a header that came first, the documentation of a format, an agreement between two people.

An agreement on which bytes stand for which characters is an *encoding*. There are many. The same `次` is:

| Encoding    | Bytes of `次` |
| ----------- | ------------ |
| UTF-8       | `e6 ac a1`   |
| UTF-16      | `6b 21`      |
| Shift_JIS   | `8e 9f`      |
| EUC-JP      | `bc a1`      |

So there is no such thing as plain text. Text whose encoding nobody knows is not text yet, it's bytes. And the wrong guess often looks fine:

```tsugi
let utf16 = '\x6b\x21'           // 次, in UTF-16
say(Text::fromUTF8(utf16) ?? "not UTF-8")
```

```text
k!
```

No error, no warning. Only the wrong text.

## Mojibake

128 numbers were enough for English. They weren't for `é`, so the French put it in the upper half of the byte, where ASCII had left 128 numbers free. The Greeks and the Russians put their own letters there, at the same numbers.

| The byte `e1` in | Is  |
| ---------------- | --- |
| ISO 8859-1       | `á` |
| ISO 8859-7       | `α` |
| KOI8-R           | `А` |
| Windows-1251     | `б` |

Japanese needs thousands of characters, so it took two bytes for most of them, and had three ways to do it. A page sent in one and read in another came out as garbage, so often that there is a word for it: 文字化け, *mojibake*, “characters turned into something else”. English had no word of its own, and borrowed it.

You have seen some. This is what UTF-8 looks like when it's read as ISO 8859-1, where each byte is the character with that number:

```tsugi
let latin1(b:Bytes):Text {
  Text::fromCodePoints(b.map { U32($0) }) ?? ""
}

let served = "café, piñata".bytes
say(latin1(served))

// Nothing is lost yet, so it can be undone: back to the same bytes,
// and read as what they are.
let again = latin1(served).codepoints.map { Byte($0) }
say(Text::fromUTF8(again) ?? "not UTF-8")
```

```text
cafÃ©, piÃ±ata
café, piñata
```

### The backslash inside 表

In Shift_JIS the second byte of a character may be any of many, and some of those are ASCII's. `表` is `95 5c`, and `5c` is a backslash.

```tsugi
let sjis = '\x95\x5c'            // 表 in Shift_JIS
let utf8 = "表".bytes            // and in UTF-8

say(sjis.indexOf('\\'))
say(utf8.indexOf('\\'))
```

```text
some(1)
nil
```

A program that went through a string byte by byte found an escape in the middle of a character. It dropped the backslash, and the text after it fell apart. Programmers in Japan knew the list by heart: `ソ`, `十`, `表`, `能`, `予`. There was nothing wrong with the text. The program took a byte for a character.

In UTF-8 it can't happen, as the [lesson on it](#utf-8-by-hand) shows.

## Unicode is not an encoding

The way out was one list for everybody. Unicode gives each character of the world's writing a number, its *code point*, and the number is the same in every country.

```tsugi
for c in "Aé次🍣".codepoints {
  let s = Text::fromCodePoints([c]) ?? ""
  let hex = c.toText(radix: 16).uppercased().paddedStart(4, with: "0")
  say(`${s} is U+${hex}, ${c.name}`)
}
```

```text
A is U+0041, LATIN CAPITAL LETTER A
é is U+00E9, LATIN SMALL LETTER E WITH ACUTE
次 is U+6B21, CJK UNIFIED IDEOGRAPH-6B21
🍣 is U+1F363, SUSHI
```

But a number isn't bytes. `🍣` is number 127843, which fits in no byte. How to store the numbers is a second agreement, and there are several:

| Encoding | `A`           | `次`           | `🍣`          |
| -------- | ------------- | ------------- | ------------- |
| UTF-8    | `41`          | `e6 ac a1`    | `f0 9f 8d a3` |
| UTF-16   | `00 41`       | `6b 21`       | `d8 3c df 63` |
| UTF-32   | `00 00 00 41` | `00 00 6b 21` | `00 01 f3 63` |

So “is it in Unicode?” is half a question. The other half is “in which encoding?”

### Why JavaScript says 2

Unicode was first meant to fit in 16 bits. Windows, Java and JavaScript were built on that, a unit of 16 bits for each character. Then it outgrew them, and whatever came after the first 65536 is written as two units, a pair of *surrogates*.

```js title="JavaScript"
"次".length   // 1
"🍣".length   // 2
```

```tsugi
let units(c:U32):[U32] {
  if c < 0x10000 { return [c] }
  let n = c - 0x10000
  [0xd800 + n / 0x400, 0xdc00 + n % 0x400]
}

for c in "次🍣".codepoints {
  say(units(c).map { $0.toText(radix: 16) })
}
```

```text
["6b21"]
["d83c", "df63"]
```

That `2` counts neither characters nor bytes. It counts the units of a decision made in 1991. tsugi has no view of UTF-16 at all.

## UTF-8 by hand

Ken Thompson and Rob Pike designed UTF-8 one evening in 1992, in a diner in New Jersey, on a placemat. All of it fits in a table:

| Code points          | Bytes                                 |
| -------------------- | ------------------------------------- |
| U+0000 to U+007F     | `0xxxxxxx`                            |
| U+0080 to U+07FF     | `110xxxxx 10xxxxxx`                   |
| U+0800 to U+FFFF     | `1110xxxx 10xxxxxx 10xxxxxx`          |
| U+10000 to U+10FFFF  | `11110xxx 10xxxxxx 10xxxxxx 10xxxxxx` |

The first byte says how many there are, and the rest begin with `10`. The bits of the number go where the `x`s are.

```tsugi
let rest(n:U32):Byte { Byte((n & 0x3f) | 0x80) }

let utf8(c:U32):Bytes {
  match c {
    ..<0x80 => [Byte(c)],
    0x80..<0x800 => [Byte((c >> 6) | 0xc0), rest(c)],
    0x800..<0x10000 => [Byte((c >> 12) | 0xe0), rest(c >> 6), rest(c)],
    _ => [Byte((c >> 18) | 0xf0), rest(c >> 12), rest(c >> 6), rest(c)],
  }
}

for ch in "Aé次🍣" {
  for c in ch.codepoints {
    say(`${ch} ${utf8(c).toHex()} ${utf8(c) == ch.bytes}`)
  }
}
```

```text
A 41 true
é c3a9 true
次 e6aca1 true
🍣 f09f8da3 true
```

Look at what that buys:

- ASCII is already UTF-8, byte for byte. Nothing old had to be converted.
- A byte below `80` is always the ASCII character itself, never a part of another. There is no backslash inside `表`.
- Any byte tells whether a character begins there, so a reader dropped in the middle finds its way.
- Sorting the bytes sorts the code points.

It has one danger, and it's the first of those. Since ASCII is UTF-8, a program that takes bytes for characters works, and goes on working, until the first `é`. The luck and the tragedy, all over again.

## How long is a text?

For years a programmer who wrote only English could leave this to others. `naïve` can be spelled `naive`, and the names of people far away were somebody else's bug. Then emoji came to every phone, and it broke at home.

```js title="JavaScript"
"👍🏽".length  // 4
```

```python title="Python"
len("👍🏽")  # 2
```

```go title="Go"
len("👍🏽")  // 8
```

Three languages, three answers, and none of them is one. What a reader takes for one character is a *grapheme cluster*, of one code point or of many. It's what `count` counts in tsugi, as in Swift.

```tsugi
say("     characters, code points, bytes")
for s in ["e", "é", "吉", "𠮷", "👍🏽", "🇯🇵", "👨‍👩‍👧", "각", "हिन्दी"] {
  say(`${s}: ${s.count}, ${s.codepoints.count}, ${s.bytes.count}`)
}
```

```text
     characters, code points, bytes
e: 1, 1, 1
é: 1, 1, 2
吉: 1, 1, 3
𠮷: 1, 1, 4
👍🏽: 1, 2, 8
🇯🇵: 1, 2, 8
👨‍👩‍👧: 1, 5, 18
각: 1, 1, 3
हिन्दी: 2, 6, 18
```

`👍🏽` is a thumb and a skin tone. `🇯🇵` is the letters J and P, of a kind made for flags. The family is three people and two joiners between them.

It never was about emoji. `𠮷` is another way to write `吉`, and there are people whose name has it. It has been four bytes since 2001, and forms refused it then as they did emoji later: MySQL's `utf8` held three bytes at most, and the real one had to be called `utf8mb4`. Hindi and Korean put letters together into one character every day.

So “how long is it?” needs another question first:

| You want to know               | Ask for              |
| ------------------------------ | -------------------- |
| what a reader would count      | `s.count`            |
| the room it takes, or its size on the wire | `s.bytes.count` |
| how Unicode writes it          | `s.codepoints.count` |
| how wide it is on the screen   | the font. No count knows |

## Where to cut

A title must be short, a column holds only so much, a preview shows the beginning. Sooner or later every program cuts a text. In most languages it can cut a character in two.

```js title="JavaScript"
"🍣!".slice(0, 1)
// "\ud83c", half a sushi
```

```python title="Python"
"👨‍👩‍👧"[:1]
# "👨", and the family is gone
```

```go title="Go"
"次の駅"[:4]
// "次\xe3", and that is not UTF-8
```

A place in `Bytes` is a byte, and a place in a `Text` is a character:

```tsugi
let s = "次の駅"

say(s.bytes[0..<4].escaped())
say(Text::fromUTF8(s.bytes[0..<4]))
say(s[0..<2])
```

```text
\xe6\xac\xa1\xe3
nil
次の
```

What if the limit really is in bytes? Then count the bytes, and cut between characters:

```tsugi
// As much of `s` as fits in `room` bytes, in whole characters.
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

let post = "寿司🍣を食べた👨‍👩‍👧"
for room in [5, 10, 20, 40] { say(room, ": ", fitted(post, room)) }
```

```text
5: 寿
10: 寿司🍣
20: 寿司🍣を食べ
40: 寿司🍣を食べた👨‍👩‍👧
```

Turning a text around cuts it everywhere at once. By code points, the accent lands on the wrong letter, and the J and P of Japan's flag become a P and a J, which are no flag:

```tsugi
let s = "cafe\u{301}s 🇯🇵"
let points = s.codepoints.toArray().reversed()

say(Text::fromCodePoints(points) ?? "")
say(Text(s.toArray().reversed()))
```

```text
🇵🇯 śefac
🇯🇵 séfac
```

## The same letter, twice

Even the same characters may be other bytes.

```tsugi
let a = "caf\u{e9}"              // é
let b = "cafe\u{301}"            // e, and an accent to put on it

say(a, " ", b)
say((a.count, b.count))
say((a.bytes.count, b.bytes.count))
say(a == b)
say(a.normalized() == b.normalized())
```

```text
café café
(4, 4)
(5, 6)
false
true
```

They look the same, and to a reader they are. Unicode has both because the older encodings had both. `normalized()` picks one, so do it to both before you compare them, look one up or use it as a key.

French isn't alone in this. `が` can be `か` and a mark, and `한` can be the three letters it's made of. The Mac's old file system kept every name taken apart, so a file named `ガ` on a Mac was not found by that name on a server.

### The same, for some purposes

What counts as the same depends on what you ask. To search, you may want to go further:

```tsugi
// Whatever the case, and whatever the width.
let key(s:Text):Text { s.normalized(form: .nfkc).folded() }

say(key("ＴＳＵＧＩ　２０２６"))
say(key("ﾂｷﾞ") == key("ツギ"))
say(key("Straße") == key("STRASSE"))
say("straße".count, " ", "straße".uppercased().count)
```

```text
tsugi 2026
true
true
6 7
```

The last line has one letter more in capitals. Adding 32 to a byte to make a small letter of a capital is a trick of the ASCII table, not a rule of letters.

Keep what the user wrote, and compare keys made from it. `key("①")` is `"1"`, which is good for finding and bad for storing.

## At the border

Inside a program a text can be a `Text` everywhere. Outside, there are only bytes: a file, a socket, a pipe, the body of a request. So the change is made at the border, once each way:

- as bytes come in, *decode* them: `Text::fromUTF8(data)`;
- as a text goes out, *encode* it: `s.bytes`.

Decoding can fail, as bytes can be anything. That's why it gives a `Text?`, and the compiler won't let you forget it.

```tsugi
let greeting(data:Bytes):Text {
  match Text::fromUTF8(data) {
    .some(name) => `Hello, ${name.trimmed()}!`
    nil => "Is that UTF-8? Please send UTF-8."
  }
}

say(greeting('\xe6\xac\xa1\xe9\x83\x8e\n'))   // 次郎 in UTF-8
say(greeting('\x8e\x9f\x98\x59\n'))           // 次郎 in Shift_JIS
```

```text
Hello, 次郎!
Is that UTF-8? Please send UTF-8.
```

### Refuse, don't repair

Many libraries put a `�` in place of what they can't read, and go on. Every wrong byte becomes the same mark, so what was there is gone for good. Save that, and you've destroyed somebody's name.

Being kind to bad bytes is not safe either. `c0 af` is a slash written longer than it needs to be. In 2000 a well-known web server looked through a path for a `/` that led out of its directory, saw none in the bytes, decoded them, and walked out. UTF-8 forbids it, and so does tsugi:

```tsugi
for b in [
  '/',
  '\xc0\xaf',                    // a slash, too long
  '\xed\xa0\xbc',                // half of a pair of surrogates
  '\xe6\xac',                    // 次 without its end
] {
  say(b.toHex(), ": ", Text::fromUTF8(b))
}
```

```text
2f: some("/")
c0af: nil
eda0bc: nil
e6ac: nil
```

### A piece is not a text

A network gives you bytes in pieces, and cuts them where it likes. Decode each piece and you break the characters that lie across a cut. Join first:

```tsugi
let pieces = ['\xe6\xac\xa1\xe3', '\x81\xae\xe9\xa7', '\x85']

say(pieces.map { Text::fromUTF8($0) })
say(Text::fromUTF8(pieces.joined(separator: '')))
```

```text
[nil, nil, nil]
some("次の駅")
```

This one is nasty. In ASCII no character lies across a cut, and a small message comes in one piece. So it passes every test you wrote, and fails for a customer in Osaka on a busy day.

## What is not text

Some bytes never were text: a picture, a sound, a zip file, a key, a hash. Some of them may look like letters. That's chance.

The people who made PNG knew what happens when a program thinks otherwise, so every PNG file begins with eight bytes chosen to show the damage:

| Bytes   | Is                   | What it catches                                 |
| ------- | -------------------- | ----------------------------------------------- |
| `89`    | not ASCII            | anything that keeps only seven bits of a byte   |
| `PNG`   | its name             | nothing; it's there for a person who looks      |
| `\r\n`  | a line end of DOS's  | anything that makes it `\n`                     |
| `\x1a`  | DOS's end of a file  | it stops a listing before it fills the screen   |
| `\n`    | a line end of Unix's | anything that makes it `\r\n`                   |

```tsugi
let look(b:Bytes):Text {
  match b {
    '\x89PNG\r\n\x1a\n' => "a PNG file"
    '\x89PNG\n\x1a\n' => "a PNG file that somebody took for text"
    '\tPNG\r\n\x1a\n' => "a PNG file that lost its eighth bits"
    _ => "something else"
  }
}

let png = '\x89PNG\r\n\x1a\n'
say(look(png))
say(look(png.splitted('\r\n').joined(separator: '\n')))
say(look(png.map { ($0.u8 & 0x7f).byte }))
say(Text::fromUTF8(png))
```

```text
a PNG file
a PNG file that somebody took for text
a PNG file that lost its eighth bits
nil
```

### Bytes, spelled in letters

Sometimes bytes must go where only text can: into JSON, a URL, an email. Then spell them in letters. That is what hex, Base64 and percent-encoding are for.

```tsugi
let png = '\x89PNG\r\n\x1a\n'
say(png.toHex())
say(png.toBase64())
say("次".bytes.toPercent())
say(Bytes(hex: '89504e470d0a1a0a') == .some(png))
```

```text
89504e470d0a1a0a
iVBORw0KGgo
%E6%AC%A1
true
```

It's easy to take this for encoding a text, and it goes the other way:

| From          | To                  | Is                | In tsugi              |
| ------------- | ------------------- | ----------------- | --------------------- |
| a text        | bytes               | encoding          | `s.bytes`             |
| bytes         | a text, if it's one | decoding          | `Text::fromUTF8(b)`   |
| any bytes     | letters             | spelling them out | `b.toHex()`, `b.toBase64()` |
| those letters | the bytes again     | reading them back | `Bytes(hex: h)`, `Bytes(base64: h)` |

A link with `次` in it does both: the text becomes bytes, and the bytes become `%E6%AC%A1`.

## Which one do I want?

| You have                                    | Use                                  |
| ------------------------------------------- | ------------------------------------ |
| a name, a title, a message, source code     | `Text`                               |
| a picture, a zip file, a key, a hash        | `Bytes`                              |
| what a file or a socket just gave you       | `Bytes`, until you've decoded it     |
| a limit for a person, “at most 140”         | `s.count`                            |
| a limit for a machine, a `Content-Length`   | `s.bytes.count`                      |
| two names to compare                        | `Text`, both normalized              |

If it's for a person to read, it's a `Text`. If you'd reach for a `Uint8Array` in JavaScript, it's `Bytes`.

### Mend it

Each line here has one of the mistakes of these lessons. Change the program until it prints what it should.

```tsugi
let name = "José 🍣"

// 1. A header that says how many bytes will follow
say(`Content-Length: ${name.count}`)

// 2. The first four characters
say(name.bytes[0..<4].escaped())

// 3. Is it the same person?
say(name == "Jose\u{301} 🍣")
```

```text
Content-Length: 6
Jos\xc3
false
```

It should print `Content-Length: 10`, `José` and `true`. The first wants bytes, the second characters, and the third `normalized()` on both sides.

### Five things to take home

1. Bytes are numbers. They become text when somebody says in which encoding.
2. Unicode is the list of characters. UTF-8 is a way to store it.
3. A character may be many code points, and a code point many bytes.
4. Decode as it comes in, encode as it goes out, and refuse what is broken.
5. Test with `é`, `次` and `👨‍👩‍👧`. `"hello"` proves nothing.

Read on in the documents of [`Text`](Text.md) and of [`Bytes`](Bytes.md), or in the tour's chapter on [text](/tour/text/). A [regular expression](RegExp.md) matches whole characters, too.
