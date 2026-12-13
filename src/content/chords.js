// 和弦数据
//
// frets / fingers 数组按「绘图顺序」排列，即从左到右：6弦 → 1弦。
//   fret: null = 不弹（×）, 0 = 空弦（○）, >0 = 第几品
//   finger: 1=食指 2=中指 3=无名指 4=小指, null=不按
// barre: { fret, from, to } —— 横按，from/to 用弦号（1~6）表示范围。

export const CHORDS = [
  {
    name: 'C',
    full: 'C 大三和弦',
    root: 'C（中音 1 do）',
    lesson: 5,
    group: '基础三和弦',
    frets: [null, 3, 2, 0, 1, 0],
    fingers: [null, 3, 2, null, 1, null],
    tips: [
      '无名指 3 品 5 弦、中指 2 品 4 弦、食指 1 品 2 弦，三指呈斜向阶梯',
      '6 弦不弹，根音是 5 弦的 C',
      '切换和弦时先按低音弦（5 弦）再依次落指',
    ],
  },
  {
    name: 'G',
    full: 'G 大三和弦',
    root: 'G（低音 5 sol）',
    lesson: 5,
    group: '基础三和弦',
    frets: [3, 2, 0, 0, 0, 3],
    fingers: [2, 1, null, null, null, 4],
    tips: [
      '食指 2 品 5 弦、中指 3 品 6 弦、小指 3 品 1 弦',
      '六根弦全响，根音在 6 弦',
      'C → G 时手型整体往低音弦方向展开，先落 6 弦',
    ],
  },
  {
    name: 'F',
    full: 'F 大三和弦（小横按）',
    root: 'F（中音 4 fa）',
    lesson: 6,
    group: '基础三和弦',
    frets: [null, null, 3, 2, 1, 1],
    fingers: [null, null, 4, 3, 1, 1],
    barre: { fret: 1, from: 1, to: 2 },
    tips: [
      '食指同时横按 1 品的 1、2 弦（小横按），用指节侧面压弦',
      '中指 2 品 3 弦，小指 3 品 4 弦；5、6 弦不弹',
      '按不响通常是食指太平，把食指稍微侧立起来',
    ],
  },
  {
    name: 'Am',
    full: 'A 小三和弦',
    root: 'A（低音 6 la）',
    lesson: 11,
    group: '小三和弦',
    frets: [null, 0, 2, 2, 1, 0],
    fingers: [null, null, 3, 2, 1, null],
    tips: [
      '食指 1 品 2 弦、中指 2 品 4 弦、无名指 2 品 3 弦',
      '手型和 C 很接近，换和弦时食指可以当支点不动',
      '6 弦不弹，根音在 5 弦空弦',
    ],
  },
  {
    name: 'Dm',
    full: 'D 小三和弦',
    root: 'D（中音 2 re）',
    lesson: 11,
    group: '小三和弦',
    frets: [null, null, 0, 2, 3, 1],
    fingers: [null, null, null, 2, 3, 1],
    tips: [
      '食指 1 品 1 弦、中指 2 品 3 弦、无名指 3 品 2 弦',
      '只弹 1~4 弦，根音是 4 弦空弦',
      '三指要立起来，别碰到旁边的弦',
    ],
  },
  {
    name: 'Em',
    full: 'E 小三和弦',
    root: 'E（低音 3 mi）',
    lesson: 11,
    group: '小三和弦',
    frets: [0, 2, 2, 0, 0, 0],
    fingers: [null, 2, 3, null, null, null],
    tips: [
      '只需要两根手指：中指 2 品 5 弦、无名指 2 品 4 弦',
      '最容易的和弦，六弦全响，适合用来练扫弦手感',
      '根音在 6 弦空弦',
    ],
  },
  {
    name: 'G7',
    full: 'G 属七和弦',
    root: 'G（低音 5 sol）',
    lesson: 11,
    group: '七和弦',
    frets: [3, 2, 0, 0, 0, 1],
    fingers: [3, 2, null, null, null, 1],
    tips: [
      '在 G 的基础上，把 1 弦从 3 品改成 1 品',
      '无名指 3 品 6 弦、中指 2 品 5 弦、食指 1 品 1 弦',
      '七和弦有「往下走」的倾向感，常接回 C',
    ],
  },
  {
    name: 'C7',
    full: 'C 属七和弦',
    root: 'C（中音 1 do）',
    lesson: 11,
    group: '七和弦',
    frets: [null, 3, 2, 3, 1, 0],
    fingers: [null, 3, 2, 4, 1, null],
    tips: [
      '在 C 的基础上加一个 3 品 3 弦（小指）',
      '食指 1 品 2 弦、中指 2 品 4 弦、无名指 3 品 5 弦、小指 3 品 3 弦',
      '常用来把 C 推向 F',
    ],
  },
  {
    name: 'Dm7',
    full: 'D 小七和弦',
    root: 'D（中音 2 re）',
    lesson: 15,
    group: '七和弦',
    frets: [null, null, 0, 2, 1, 1],
    fingers: [null, null, null, 2, 1, 1],
    barre: { fret: 1, from: 1, to: 2 },
    tips: [
      '食指横按 1 品的 1、2 弦，中指 2 品 3 弦',
      '比 Dm 更好按，音色更柔和',
      '只弹 1~4 弦，根音是 4 弦空弦',
    ],
  },
];

export const CHORD_MAP = Object.fromEntries(CHORDS.map((c) => [c.name, c]));
