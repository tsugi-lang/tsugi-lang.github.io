# tsugi 노트북

셀을 고치고 **Shift+Enter**를 누르면 실행됩니다. 셀에서 보이는 것은 그 위에 있는 셀뿐입니다. 셀 하나를 고치면 그 아래는 거기서부터 다시 시작합니다. 그래서 노트북은 어떤 순서로 썼든, 언제나 위에서 아래로 읽은 그대로의 뜻이 됩니다.

```tsugi
let fib(n:I64):I64 { n < 2 ? n : fib(n - 1) + fib(n - 2) }
(1...15).map(fib)
```

셀의 마지막 값은 셀 아래에 표시됩니다. 셀이 출력한 것도 마찬가지입니다.

## 낱말 세기

```tsugi
let text = "간장 공장 공장장 은 강 공장장 이고 된장 공장 공장장 은 공 공장장 이다"
var seen:[Text:I64] = [:]
for word in text.splitted(" ") { seen[word] = (seen[word] ?? 0) + 1 }
seen
```

```tsugi
for word in seen.keys() {
  let n = seen[word] ?? 0
  say(`${"█".repeated(n)} ${n} ${word}`)
}
```

## 잘못은 실행하기 전에 찾는다

셀도 온전한 프로그램 하나와 똑같이 엄격하게 검사합니다. `fib(20)`으로 바꾸면 고쳐집니다.

```tsugi
fib(2.5)
```

## 나만의 타입

```tsugi
struct Point { .x:F64, .y:F64 }

extend Point {
  get .size:F64 { sqrt(.x * .x + .y * .y) }
}

let points = [Point(3.0, 4.0), Point(5.0, 12.0)]
points.map({ p in p.size })
```

## 모듈

tsugi에는 [모듈 몇 가지](https://github.com/dankogai/tsugi/tree/main/modules)가 딸려 있습니다. 분수, 임의 정밀도 부동소수점 수, 소수, CSV, 버전 번호, 키 순서대로 늘어서는 맵과 집합, 복사 비용이 적은 맵과 집합 등입니다. `1n.over(10)`은 분수 1/10이고, 오차가 없습니다. 다른 곳에 있는 모듈은 URL로 가져다 씁니다.

```tsugi
use rational from './modules/rational.tsugi'

say(0.1 + 0.2)
say(1n.over(10) + 2n.over(10))
```

셀은 인터프리터가 실행하므로 컴파일한 프로그램보다 훨씬 느립니다. 속도가 필요하면 [투어](https://tsugi-lang.github.io/ko/tour/hello/)로 가세요. 그곳의 예제는 컴파일됩니다.
