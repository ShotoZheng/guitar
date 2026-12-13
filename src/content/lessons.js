// 课程内容
//
// 内容整理自《吉他.docx》学习笔记，保持原有课程结构，并按公众号「从零起步基础教学」对齐为 00–15 共十六节。
// 原笔记中以截图形式存在的「纯文字卡片」已改写为正文，
// 和弦图 / 音阶图改为矢量图重绘，谱例截图保留为插图。
//
// block 类型：
//   p         段落（支持 **粗体**、`等宽`）
//   list      无序列表 / ol 有序列表
//   note      提示块，kind: tip | warn | key | quote
//   img       插图 { src, caption, alt, wide }
//   chords    和弦图组 { names: ['C','G'] }
//   fretboard 指板音阶图 { id }
//   table     表格 { head, rows, caption }
//   practice  排指 / 练习块 { items }
//   formula   居中展示的符号行 { lines }

export const LESSONS = [
  {
    id: 0,
    title: '持琴姿势、左右手基本指法',
    summary: '认弦、认手指，把右手靠弦法和左手按弦的基本型立住。',
    tags: ['姿势', '右手', '左手'],
    sections: [
      {
        title: '右手指法',
        blocks: [
          {
            t: 'table',
            caption: '右手手指命名',
            head: ['代号', '手指', '主要负责'],
            rows: [
              ['p', '拇指', '低音弦：6、5、4 弦'],
              ['i', '食指', '3 弦'],
              ['m', '中指', '2 弦'],
              ['a', '无名指', '1 弦'],
              ['ch', '小指', '一般不用'],
            ],
          },
          {
            t: 'note',
            kind: 'key',
            title: '弦的编号',
            text: '**最细的是 1 弦，最粗的是 6 弦**。编号和粗细相反，是初学最容易绕进去的地方。',
          },
          {
            t: 'p',
            text: '**靠弦法**是右手最基础的发力方式：弹完一个音，手指顺势靠在下一根弦上。要领有四条：',
          },
          {
            t: 'list',
            items: [
              'p 指伸直放在 6 弦上，与 6 弦成 **30° 夹角**，手腕不能贴着面板',
              'i、m 指交替弹，**弹完一个音就靠在下一根弦上**',
              'i、m 要在 p 指后面，否则弹 5 弦时没法靠弦',
              '弹 6 弦时，拇指放在想象的「7 弦」位置上',
            ],
          },
        ],
      },
      {
        title: '左手指法',
        blocks: [
          {
            t: 'list',
            items: [
              '拇指位置大概和 1、2 指对齐，顶在琴颈背面',
              '手指**立起来**，指尖垂直压弦，不要碰到其他弦',
              '按在**距离品丝三分之一处**，音色更干净好听',
            ],
          },
          {
            t: 'note',
            kind: 'tip',
            text: '按不响、有杂音，九成是手指躺平了或者按的位置离品丝太远。',
          },
        ],
      },
    ],
  },
  {
    id: 1,
    title: '认识简谱、基本乐理、高音音阶',
    summary: '简谱与音名的对应、全音半音关系、音符时值，然后上手高音音阶。',
    tags: ['乐理', '简谱', '音阶'],
    sections: [
      {
        title: '简谱',
        blocks: [
          {
            t: 'table',
            caption: '简谱 · 音名 · 唱名对照',
            head: ['简谱', '1', '2', '3', '4', '5', '6', '7'],
            rows: [
              ['音名', 'C', 'D', 'E', 'F', 'G', 'A', 'B'],
              ['唱名', 'do', 're', 'mi', 'fa', 'sol', 'la', 'si（ti）'],
            ],
          },
        ],
      },
      {
        title: '全音与半音',
        blocks: [
          {
            t: 'note',
            kind: 'key',
            text: '七个音里，**只有 mi–fa 和 si–do 是半音关系**，其余相邻音都是全音。',
          },
          {
            t: 'list',
            items: [
              '吉他上**每一个品之间都是半音**，所以全音就是隔两品',
              '把半音关系记牢，音阶图上「为什么这里跳一格、那里跳两格」就全通了',
            ],
          },
        ],
      },
      {
        title: '音符时值',
        blocks: [
          {
            t: 'p',
            text: '练节奏**需要用节拍器打节奏**，不要凭感觉。',
          },
          {
            t: 'table',
            head: ['音符', '弹几拍'],
            rows: [
              ['全音符', '四拍'],
              ['二分音符', '两拍'],
              ['四分音符', '一拍'],
            ],
          },
          {
            t: 'note',
            kind: 'tip',
            text: '本站带了一个[节拍器](metronome.html)，可以直接开着练。',
          },
        ],
      },
      {
        title: '高音音阶',
        blocks: [
          { t: 'fretboard', id: 'treble' },
          {
            t: 'p',
            text: '高音区集中在 1、2 弦：高音 1、2 在 2 弦，高音 3、4、5 在 1 弦。数字上方的点表示高八度。',
          },
        ],
      },
    ],
  },

  {
    id: 2,
    title: '中音音阶、十二平均律、升降音、简单换把位',
    summary: '把音阶往低音弦延伸，并补上升降号和十二平均律这套底层规则。',
    tags: ['乐理', '音阶', '升降音'],
    sections: [
      {
        title: '中音音阶',
        blocks: [
          { t: 'fretboard', id: 'middle' },
          {
            t: 'p',
            text: '中音 1 在 **5 弦 3 品**，中音 2 是 4 弦空弦，中音 5 是 3 弦空弦。和高音音阶接起来，手不用挪位。',
          },
        ],
      },
      {
        title: '升降音',
        blocks: [
          {
            t: 'p',
            text: '升号 **♯**、降号 **♭**，**写在音符的左上角**。全音之间的那个音，就是升降音。',
          },
          {
            t: 'table',
            head: ['记号', '含义', '例'],
            rows: [
              ['♯', '升高半音（向高音方向一品）', '♯4、♯F'],
              ['♭', '降低半音（向低音方向一品）', '♭5、♭G'],
            ],
          },
          {
            t: 'note',
            kind: 'key',
            text: '同一个音有两种写法：♯4 和 ♭5 在吉他上是同一个品，叫等音。',
          },
        ],
      },
      {
        title: '十二平均律',
        blocks: [
          {
            t: 'formula',
            lines: [
              '1　♯1/♭2　2　♯2/♭3　3　4　♯4/♭5　5　♯5/♭6　6　♯6/♭7　7',
            ],
          },
          {
            t: 'p',
            text: '以上一共十二个音，**每个音之间的距离都是半音**，所以叫十二平均律。对应到吉他上就是连续的十二个品，到第十二品回到同一个音的高八度。',
          },
          {
            t: 'table',
            caption: '一个八度内的半音阶（含等音与半音位置）',
            head: ['简谱', '1', '♯1/♭2', '2', '♯2/♭3', '3', '4', '♯4/♭5', '5', '♯5/♭6', '6', '♯6/♭7', '7'],
            rows: [
              ['音名', 'C', '♯C/♭D', 'D', '♯D/♭E', 'E', 'F', '♯F/♭G', 'G', '♯G/♭A', 'A', '♯A/♭B', 'B'],
            ],
          },
          {
            t: 'note',
            kind: 'key',
            text: '注意 **3→4** 和 **7→1** 中间没有升降音，它们本身就是半音，所以在吉他上只隔一品。',
          },
        ],
      },
    ],
  },

  {
    id: 3,
    title: '八分音符、4/4 拍',
    summary: '时值继续往下切一半，并读懂拍号。',
    tags: ['节奏'],
    sections: [
      {
        title: '八分音符',
        blocks: [
          {
            t: 'p',
            text: '八分音符 = 半拍，记法是**音符下面一条横线**。两个八分音符连在一起时，横线可以连成一条。',
          },
          {
            t: 'notation',
            label: '八分音符',
            rows: [
              { notes: [{ n: '1', lines: 1 }] },
              { beam: true, notes: [{ n: '1', lines: 1 }, { n: '1', lines: 1 }] },
            ],
            caption: '音符下面一条横线；两个八分音符并写时，横线连成一条',
          },
        ],
      },
      {
        title: '4/4 拍',
        blocks: [
          {
            t: 'timesig',
            top: '4',
            bottom: '4',
            topText: '（分子）：每小节有几拍',
            bottomText: '（分母）：以几分音符为一拍',
            caption: '4/4 拍：四四拍，每小节四拍，以四分音符为一拍',
          },
          {
            t: 'table',
            head: ['位置', '叫法', '含义'],
            rows: [
              ['上面的 4', '分子', '每小节有几拍'],
              ['下面的 4', '分母', '以几分音符为一拍'],
            ],
          },
          {
            t: 'p',
            text: '所以 **4/4 拍 = 以四分音符为一拍，每小节四拍**。',
          },
        ],
      },
    ],
  },

  {
    id: 4,
    title: '低音音阶应用、认识六线谱、排指练习',
    summary: '补齐低音弦的音，把三段音阶拼成完整的 C 大调 Mi 指型。',
    tags: ['音阶', '六线谱', '练习'],
    sections: [
      {
        title: '低音音阶',
        blocks: [
          { t: 'fretboard', id: 'bass' },
          {
            t: 'p',
            text: '低音区在 6、5 弦：6 弦空弦是低音 3，5 弦 3 品已经是中音 1。数字下方的点表示低八度。',
          },
        ],
      },
      {
        title: 'C 大调全音阶（Mi 指型）',
        blocks: [
          { t: 'fretboard', id: 'cmajor' },
          {
            t: 'p',
            text: '把低音、中音、高音三段接起来，就是 C 大调全音阶的 **Mi 指型**：前三品、六根弦，**1 品归食指、2 品归中指、3 品归无名指**，整只手不用移动。',
          },
        ],
      },
      {
        title: '六线谱怎么读',
        blocks: [
          {
            t: 'p',
            text: '六线谱的六条线对应六根弦，**最上面一条是 1 弦，最下面一条是 6 弦**；线上的数字表示按第几品，`0` 表示空弦。后面几节课的谱例都按这个规则读。',
          },
          {
            t: 'note',
            kind: 'warn',
            text: '六线谱是「上为细弦」，和前面指板图的方向一致，但和把琴抱在怀里时看到的方向相反，刚开始容易看串。',
          },
        ],
      },
      {
        title: '排指练习',
        blocks: [
          {
            t: 'practice',
            items: ['1234', '4321'],
            note: '跟着节拍器，每个音都要清楚，速度宁慢不乱。',
          },
        ],
      },
    ],
  },

  {
    id: 5,
    title: '休止符、延音线、和弦起步、排指练习',
    summary: '开始碰和弦：先把 C 和 G 按响，顺手补上休止符、延音线和音程概念。',
    tags: ['和弦', '记号', '乐理'],
    sections: [
      {
        title: '延音线',
        blocks: [
          {
            t: 'tie',
            label: '连音线（延音线）',
            caption: '一条弧线把两个音连起来',
          },
          {
            t: 'tie',
            notes: ['1', '1'],
            caption: '例：两个 1 之间连弧线',
          },
          {
            t: 'note',
            kind: 'key',
            text: '两个音一样时，**后面那个音不发**，它的时值（拍子、时长）算到前面的音上。',
          },
        ],
      },
      {
        title: '休止符',
        blocks: [
          { t: 'p', text: '休止符就是**空拍，不弹**。简谱里用 `0` 表示。' },
          {
            t: 'rest',
            items: [
              { name: '八分休止符', kind: 'eighth', jp: '0' },
              { name: '四分休止符', kind: 'quarter', jp: '0' },
            ],
            caption: '八分休止符、四分休止符，简谱里都写成 0',
          },
        ],
      },
      {
        title: '和弦',
        blocks: [
          {
            t: 'note',
            kind: 'key',
            title: '什么是和弦',
            text: '**至少三个以上、具有一定音程关系的音的组合。**',
          },
          { t: 'chords', names: ['C', 'G'] },
          {
            t: 'note',
            kind: 'tip',
            title: '换和弦',
            text: '切换和弦时，**从低音开始按**——先落低音弦上的手指，高音弦的手指随后跟上。',
          },
        ],
      },
      {
        title: '音程',
        blocks: [
          {
            t: 'p',
            text: '**两个音之间的距离叫做音程**，单位是「度」。',
          },
          {
            t: 'interval',
            label: '八度关系',
            low: '1',
            high: '1',
            highDot: true,
            caption: '例：中音 1 和高音 1 之间是八度关系',
          },
          {
            t: 'p',
            text: '吉他上同一根弦相隔十二品，也正好是八度——这就是十二平均律的直接体现。',
          },
        ],
      },
      {
        title: '排指练习',
        blocks: [{ t: 'practice', items: ['1234', '4321'] }],
      },
    ],
  },

  {
    id: 6,
    title: '附点节奏、反复号、和弦练习、排指练习',
    summary: '节奏细分到十六分音符，加上附点和反复号，和弦加入 F。',
    tags: ['节奏', '记号', '和弦'],
    sections: [
      {
        title: '附点节奏',
        blocks: [
          {
            t: 'note',
            kind: 'key',
            text: '**附点即延长前一个音的一半。**',
          },
          {
            t: 'notation',
            rows: [{ notes: [{ n: '1', lines: 0, dot: 1 }, { op: '=' }, { n: '1', lines: 0 }, { op: '+' }, { n: '1', lines: 1 }] }],
            caption: '四分音符附点 = 1 拍 + 半拍 = 1.5 拍',
          },
          {
            t: 'notation',
            rows: [{ notes: [{ n: '1', lines: 1, dot: 1 }, { op: '=' }, { n: '1', lines: 1 }, { op: '+' }, { n: '1', lines: 2 }] }],
            caption: '八分音符附点 = 半拍 + 1/4 拍',
          },
          {
            t: 'notation',
            rows: [{ beam: true, notes: [{ n: '1', lines: 1, dot: 1 }, { n: '1', lines: 2 }] }],
            caption: '也等价于这种写法',
          },
        ],
      },
      {
        title: '十六分音符',
        blocks: [
          {
            t: 'p',
            text: '十六分音符 = 1/4 拍，记法是**音符下面两条横线**。',
          },
          {
            t: 'notation',
            rows: [{ notes: [{ n: '1', lines: 2 }] }],
            caption: '下加两横 = 十六分音符',
          },
          {
            t: 'table',
            caption: '时值一览',
            head: ['音符', '横线', '拍数（4/4 拍）'],
            rows: [
              ['全音符', '—', '4'],
              ['二分音符', '—', '2'],
              ['四分音符', '—', '1'],
              ['八分音符', '一条', '1/2'],
              ['十六分音符', '两条', '1/4'],
              ['附点', '加点', '前一个音 × 1.5'],
            ],
          },
        ],
      },
      {
        title: '反复号',
        blocks: [
          {
            t: 'p',
            text: '看到右边的反复号，就回头找左边的反复号；**如果没有左边的反复号，就从头开始**。',
          },
          {
            t: 'repeat',
            caption: '左反复号、右反复号',
          },
        ],
      },
      {
        title: '和弦练习',
        blocks: [
          { t: 'chords', names: ['F'] },
          {
            t: 'note',
            kind: 'warn',
            text: 'F 需要食指小横按，是第一个有门槛的和弦。按不响先别加速，把食指稍微侧立、压在靠品丝的位置。',
          },
        ],
      },
      {
        title: '排指练习',
        blocks: [{ t: 'practice', items: ['234'] }],
      },
    ],
  },

  {
    id: 7,
    title: '圈房子、反复跳跃记号',
    summary: '看懂「第几遍进第几个房子」，把带反复的谱子读完整。',
    tags: ['记号', '结构'],
    sections: [
      {
        title: '房子（反复跳跃记号）',
        blocks: [
          {
            t: 'note',
            kind: 'key',
            text: '**第几遍就进第几个房子**——看左上角的数字。',
          },
          {
            t: 'volta',
            index: 1,
            caption: '「房子」= 横线 + 左上角编号',
          },
          {
            t: 'volta',
            pair: true,
            caption: '1 号房子走第一遍，2 号房子走第二遍',
          },
          {
            t: 'p',
            text: '第一遍走 1 号房子，弹到反复号回头；第二遍跳过 1 号，直接进 2 号房子。结尾不一样的歌几乎都这么写。',
          },
        ],
      },
    ],
  },

  {
    id: 8,
    title: '3/4 拍、还原号、靠弦法、勾弦法',
    summary: '换一种拍子，并把右手的两种发力方式分清用途。',
    tags: ['节奏', '记号', '右手'],
    sections: [
      {
        title: '3/4 拍',
        blocks: [
          {
            t: 'p',
            text: '**以四分音符为一拍，每小节有 3 拍**，就是常说的圆舞曲节奏。',
          },
          {
            t: 'timesig',
            top: '3',
            bottom: '4',
            topText: '（分子）：每小节有三拍',
            bottomText: '（分母）：以四分音符为一拍',
            caption: '3/4 拍：圆舞曲节奏，每小节三拍',
          },
        ],
      },
      {
        title: '还原号',
        blocks: [
          {
            t: 'accidental',
            label: '还原号',
            caption: '还原号 ♮',
          },
          {
            t: 'p',
            text: '升降号在**同一个小节内持续生效**。例如下图，♯5 之后的 5 都按 ♯5 弹，**直到遇到还原号，5 才回到正常的 5**。',
          },
          {
            t: 'accidental-example',
            segments: [
              { n: '5', mark: '正' },
              { bar: true },
              { n: '5', mark: '正' },
              { n: '5', acc: '♯', mark: '升' },
              { n: '5', mark: '升' },
              { n: '3', mark: '升' },
              { n: '5', mark: '升' },
              { n: '4', mark: '正' },
              { n: '5', acc: '♮', mark: '正' },
              { n: '5', mark: '正' },
              { bar: true },
              { n: '5' },
            ],
            caption: '小节内升号持续生效，还原号之后恢复',
          },
        ],
      },
      {
        title: '靠弦法与勾弦法',
        blocks: [
          {
            t: 'note',
            kind: 'key',
            text: '**单音用靠弦法，和弦用勾弦法。** 靠弦法比较实，勾弦法有些飘。',
          },
          {
            t: 'list',
            items: [
              '靠弦法：弹完靠在下一根弦上，音头扎实，适合旋律单音',
              '勾弦法：手指向手心勾起、不碰下一根弦，适合和弦与伴奏',
            ],
          },
          {
            t: 'note',
            kind: 'tip',
            title: '找勾弦的发力感',
            text: '**握紧拳头**，感受那一下发力的时机；找到感觉之后就不用每下都握紧了。',
          },
        ],
      },
    ],
  },

  {
    id: 9,
    title: '根音、琶音、排指练习',
    summary: '伴奏的两块地基：根音从哪来，琶音怎么弹。',
    tags: ['和弦', '伴奏', '练习'],
    sections: [
      {
        title: '根音',
        blocks: [
          {
            t: 'note',
            kind: 'key',
            text: '**所有和弦的根音，都是和弦字母的那个音。**',
          },
          {
            t: 'table',
            caption: '常用和弦的根音位置',
            head: ['和弦', '根音', '在哪根弦'],
            rows: [
              ['C / C7', 'C = 中音 1', '5 弦 3 品'],
              ['G / G7', 'G = 低音 5', '6 弦 3 品'],
              ['F', 'F = 中音 4', '4 弦 3 品（小横按型）'],
              ['Am', 'A = 低音 6', '5 弦空弦'],
              ['Dm / Dm7', 'D = 中音 2', '4 弦空弦'],
              ['Em', 'E = 低音 3', '6 弦空弦'],
            ],
          },
        ],
      },
      {
        title: '琶音',
        blocks: [
          {
            t: 'p',
            text: '琶音就是把和弦的音**自下而上依次扫出来**，谱上用一条带箭头的波浪线表示。',
          },
          {
            t: 'arpeggio',
            chords: ['G', 'C'],
            bars: [
              [5, null],
              [4, null],
            ],
            jianpu: [{ n: '2' }, { n: '5', low: true }, { n: '1' }, { n: '—' }],
            caption: '琶音谱例：G → C，波浪箭头向上',
          },
        ],
      },
      {
        title: '排指练习',
        blocks: [{ t: 'practice', items: ['1434', '2434'] }],
      },
    ],
  },

  {
    id: 10,
    title: '和弦分解、换和弦技巧',
    summary: '一条很实用的换和弦心法：利用时间差。',
    tags: ['和弦', '技巧'],
    sections: [
      {
        title: '换和弦技巧',
        blocks: [
          {
            t: 'note',
            kind: 'key',
            text: '**先按出声的那个弦**，利用时间差再按后面要弹的那根弦。',
          },
          {
            t: 'p',
            text: '分解和弦里，六根弦不是同时响的。换和弦时不必等整个手型落齐——把第一个要响的音先按稳，剩下的手指趁着前面几拍的空隙补上，听起来就是连贯的。',
          },
        ],
      },
    ],
  },

  {
    id: 11,
    title: '小和弦、模进音阶',
    summary: '一次补齐 Am / Dm / Em / G7 / C7，加上扫弦与模进练习。',
    tags: ['和弦', '扫弦', '练习'],
    sections: [
      {
        title: '七和弦：G7、C7',
        blocks: [
          { t: 'chords', names: ['G7', 'C7'] },
        ],
      },
      {
        title: '小三和弦：Am、Dm、Em',
        blocks: [
          { t: 'chords', names: ['Am', 'Dm', 'Em'] },
        ],
      },
      {
        title: '延音线的另一种情况',
        blocks: [
          {
            t: 'tab',
            chord: 'F',
            columns: [
              [{ string: 4, text: '×', beat: true }],
              [
                { string: 1, text: '×', beat: true },
                { string: 2, text: '×' },
                { string: 3, text: '×' },
              ],
              [
                { string: 1, text: '×', beat: true },
                { string: 2, text: '×' },
                { string: 3, text: '×' },
              ],
            ],
            ties: [[0, 1]],
            jianpu: [
              { n: '7', low: true },
              { n: '6', low: true },
              { n: '4', under: true },
              { n: '4', under: true },
            ],
            lyrics: ['乐', null, '祝', '你'],
            barEnd: true,
            caption: '不同音之间的延音线',
          },
          {
            t: 'note',
            kind: 'key',
            text: '**不同音之间的延音线，都需要弹出来**，可以无视这条线。它的作用是说明歌词里一个字要唱多个音。',
          },
        ],
      },
      {
        title: '扫弦',
        blocks: [
          {
            t: 'tab',
            columns: [
              [{ strum: 'up', beat: true }],
              [{ string: 5, beat: true }],
              [{ strum: 'up', beat: true }],
              [{ string: 5, beat: true }],
            ],
            caption: '例：向下扫弦（谱上箭头朝上，指向细弦方向）',
          },
          {
            t: 'p',
            text: '扫弦时右手放松，用手腕带动，整把和弦一次扫过，音量比分解大很多。',
          },
        ],
      },
      {
        title: '模进练习',
        blocks: [
          {
            t: 'p',
            text: '音阶排指练习，**按三个音或四个音为一组**往上推：',
          },
          {
            t: 'formula',
            lines: ['do re mi　→　re mi so　→　mi so la　→　……'],
          },
          {
            t: 'note',
            kind: 'tip',
            text: '模进的价值在于把音阶从「背顺序」变成「按组合随取随用」，对后面即兴和旋律记忆都有帮助。',
          },
        ],
      },
    ],
  },

  {
    id: 12,
    title: '《友谊地久天长》练习',
    summary: '第一首完整曲子，顺手记住一条很常用的伴奏旋律型。',
    tags: ['曲目', '练习'],
    sections: [
      {
        title: '伴奏旋律型',
        blocks: [
          {
            t: 'formula',
            lines: ['5 3 2 3 1 3 2 3'],
          },
          {
            t: 'p',
            text: '把这组数字当成右手的固定走法练熟，换和弦时只换左手，右手不变。',
          },
          {
            t: 'note',
            kind: 'tip',
            text: '曲子慢练时先只弹根音，确认每个和弦都按响了，再加上完整的分解型。',
          },
        ],
      },
    ],
  },

  {
    id: 13,
    title: '和弦加旋律变化',
    summary: '在和弦伴奏里穿入旋律音。',
    tags: ['和弦', '伴奏'],
    sections: [
      {
        title: '本节内容',
        blocks: [
          {
            t: 'note',
            kind: 'quote',
            text: '原笔记这一节只记了标题，没有展开内容。课上的练习方向是：在已经按住的和弦手型上，让某根弦弹出旋律音，形成「和弦 + 旋律」的双声部效果。',
          },
        ],
      },
    ],
  },

  {
    id: 14,
    title: '《初恋的地方》练习',
    summary: '第二首练习曲。',
    tags: ['曲目', '练习'],
    sections: [
      {
        title: '本节内容',
        blocks: [
          {
            t: 'note',
            kind: 'quote',
            text: '原笔记这一节只记了标题，没有展开内容。',
          },
        ],
      },
    ],
  },

  {
    id: 15,
    title: '和弦练习、装饰音与滑音',
    summary: '补上 Dm7，认识装饰音与滑音两种装饰性技巧。',
    tags: ['和弦', '记号', '技巧'],
    sections: [
      {
        title: 'Dm7 和弦',
        blocks: [{ t: 'chords', names: ['Dm7'] }],
      },
      {
        title: '装饰音',
        blocks: [
          {
            t: 'note',
            kind: 'key',
            text: '装饰音**对后面的音起装饰作用，是一个快速音，基本不占时值**，唱谱时可以不发。',
          },
          {
            t: 'grace',
            grace: '3',
            main: '5',
            label: '装饰音',
            caption: '小号数字是装饰音，快速带过、基本不占时值',
          },
        ],
      },
      {
        title: '滑音',
        blocks: [
          {
            t: 'note',
            kind: 'key',
            text: '**滑音 = 手指按在弦上不松，从一个品直接滑到另一个品**。中间的音是「抹」过去的，不是一个个弹出来。',
          },
          {
            t: 'slide-notation',
            from: '3',
            to: '5',
            label: '简谱写法',
            caption: '两个音之间的连音线上加一条斜线，表示从 3 滑到 5',
          },
          {
            t: 'p',
            text: '滑音分两种：**上滑音**从低品滑向高品（音变高），**下滑音**反过来。滑的时候手指压住弦保持按实，滑到位再停，中间不能松。',
          },
          {
            t: 'slide',
            string: 3,
            fromFret: 3,
            toFret: 5,
            notes: ['3', '5'],
            label: '上滑音',
            caption: '3 弦 3 品按住不放，滑到 5 品：3 滑到 5',
          },
          {
            t: 'list',
            items: [
              '按住起始品，**手指不要离弦**，用手腕带动手指整体移动',
              '速度均匀，滑得慢一点音更清楚，太快像「打滑」',
              '滑到位后停住，让目标音站稳再往下弹',
              '按不实会滑出「呲」的杂音，宁可慢也要按紧',
            ],
          },
          {
            t: 'note',
            kind: 'tip',
            text: '滑音是味道，不是炫技：一句旋律里用一两处就够，多了会糊。',
          },
        ],
      },
    ],
  },
];

// 公众号「老姚吉他 · 从零起步基础教学」原课配套资料。
// 微信有「00 先导集」，所以微信期号比本站小节号大 1，直到微信 07 期
// 之后两边内容顺序又各自调整，故用 LESSON_EPISODES 显式映射，不能按序号推算。
// 视频为腾讯视频官方外链；音频是微信内嵌组件，只能在微信里播放，故只链回原文。
export const EPISODES = {
  '00': {
    title: '先导集：想说的话 持琴姿势 左右手指法',
    video: 'd0621ngip75',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247483987&idx=1&sn=f7c86a1d3d20d9e690857b6a77cd932b&chksm=fa11db44cd665252696657204fd308a0f59433aa2f0f81b3431629067a1ea14d17dcf435beec',
    sheets: [],
  },
  '01': {
    title: '认识简谱 全半音关系 节奏入门 高音音阶',
    video: 'k0627j3zsis',
    audio: '粉刷匠伴奏',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484021&idx=1&sn=c53a66cd1aa59f7559d5709e9a06ba6d&chksm=fa11db62cd665274960c86702415e505e45d3abfb23ed788573030e1967b9a18c3cd05cd788c',
    sheets: ['ep01-0.jpg'],
    songs: ['粉刷匠'],
  },
  '02': {
    title: '中音音阶 十二平均律 升降音 简单换把位',
    video: 'l0632s9iilt',
    audio: '小蜜蜂',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484039&idx=1&sn=c20da893f11f7041f811528a1af6d893&chksm=fa11db90cd66528687559cf9d786b21b9cc5800d418687b38c9635797beb6750b64ad2a38218',
    sheets: ['ep02-0.jpg'],
    songs: ['小蜜蜂', '小星星'],
  },
  '03': {
    title: '八分音符 4/4 拍 高音中音组合',
    video: 'e0637bzh5jg',
    audio: '四季歌',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484055&idx=1&sn=0c351ba89be374a9a22f74569f519816&chksm=fa11db80cd665296647c0c03941c6cedac7bb2b90a083c50f174673f3a2376b8c471a258711e',
    sheets: ['ep03-0.jpg'],
    songs: ['四季歌'],
  },
  '04': {
    title: '低音音阶 认识六线谱 排指练习',
    video: 'w0642apgus9',
    audio: '杨基歌',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484082&idx=1&sn=2066245e97530addc6f79ee6b1b4c66a&chksm=fa11dba5cd6652b3bc622f00e0bfc675706a8730db07635ff1f3cb340e350f007b682cfcd713',
    sheets: ['ep04-0.jpg'],
    songs: ['杨基歌'],
  },
  '05': {
    title: '休止符 延音线 和弦起步 排指练习',
    video: 'd06483h9tou',
    audio: '嘀嗒',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484090&idx=1&sn=a6704c91b412887b00c98366fc35c086&chksm=fa11dbadcd6652bb5e5b8783f4820fb3595a9fde69f56c6a5afb00cd644bf43ee442e2a2b410',
    sheets: ['ep05-0.jpg'],
    songs: ['嘀嗒'],
  },
  '06': {
    title: '附点节奏 反复号 和弦练习 排指练习',
    video: 'j0656e0imtd',
    audio: '虫儿飞',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484120&idx=1&sn=e32047c52810c46569bd1baa1b938e87&chksm=fa11dbcfcd6652d9520e9f9d95ebca22bbdc13342f8fcce576457a29c2a2ea66d7364f6c74fd',
    sheets: ['ep06-0.jpg'],
    songs: ['虫儿飞'],
  },
  '07': {
    title: '升降音 房子反复号 切分节奏 唱准谱子',
    video: 'a0663d8cbol',
    audio: '莫斯科郊外的晚上',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484135&idx=1&sn=b13b0489305e83a28669280a59c7bc64&chksm=fa11dbf0cd6652e61005fd1c227eb76c4036a95b87e6bedec163e3e85b2ae1635336de7e4415',
    sheets: ['ep07-0.jpg'],
    songs: ['莫斯科郊外的晚上'],
  },
  '08': {
    title: '弱起 升降还原号详解 3/4 拍 右手勾弦弹法',
    video: 'c06712euep1',
    audio: '绿袖子',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484143&idx=1&sn=bf91e3cc18f66ed31e654f3491169f8a&chksm=fa11dbf8cd6652eef63859f2dc5b5e5c2e06ff454fc06393d60b8be57a80a73ea6ec14d23c2a',
    sheets: ['ep08-0.jpg'],
    songs: ['绿袖子'],
  },
  '09': {
    title: '和弦弹唱 和弦根音 琶音技巧 排指练习',
    video: 'm0679vn5ypu',
    audio: '小蜜蜂',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484163&idx=1&sn=8d3a49ff27e5b108e022f3652d62a100&chksm=fa11da14cd66530232fe51d598634ac9bff310e6bb4fccafa6653475fec2e1b17cf4a61c3966',
    sheets: ['ep09-0.jpg'],
    songs: ['小蜜蜂', '两只老虎'],
  },
  '10': {
    title: '分解和弦 换和弦技巧',
    video: 'j06887qzs0d',
    audio: '小星星',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484173&idx=1&sn=43d411fb41c1bf5d06c1f197bd66c499&chksm=fa11da1acd66530c807a965bdf2cfd2b5dcb9158abddfdc7c2d79165c2e211805fd42097c288',
    sheets: ['ep10-0.jpg', 'ep10-1.jpg'],
    songs: ['小星星', 'You Are My Sunshine'],
  },
  '11': {
    title: '休止符 小和弦 模进音阶',
    video: 'f0697jipmpu',
    audio: '生日歌',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484192&idx=1&sn=6c1ad9cdc4d9d52f54ef9ed64cf4eff3&chksm=fa11da37cd66532143ef84e2623ce9daf51ed65a2a2a188900aacbc070133a39ac69b3c8b879',
    sheets: ['ep11-0.jpg'],
    songs: ['生日歌'],
  },
  '12': {
    title: '53231323 节奏型',
    video: 'x0704somrcn',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484206&idx=1&sn=5eb9a7d5645cecb74746d261e3078f0e&chksm=fa11da39cd66532f9079cc2b3feef179f627e8e755027132803652c5dc775be72aadb7782a7d',
    sheets: ['ep12-0.jpg', 'ep12-1.jpg'],
    songs: ['友谊地久天长'],
  },
  '13': {
    title: '和弦加旋律变化',
    video: 'x0712hp7ow3',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484230&idx=1&sn=16ce1f8690c40da80852cb3e02498bec&chksm=fa11da51cd66534725b8ece01cffb9ce6de8c80856c2fd8ee7d83a0b58541e69a27a07576f25',
    sheets: ['ep13-0.jpg'],
    songs: ['送别'],
  },
  '14': {
    title: '3/4 · 6/8 拍节奏型 手指琶音',
    video: 'b0719blfb72',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484241&idx=1&sn=325e562d33354daaaf88be3e9eaadec1&chksm=fa11da46cd6653501f2e07815ac4b1fe63fe02e3b8858aeda59d43b93afa0f2a9eca2e445b57',
    sheets: ['ep14-0.jpg'],
    songs: ['初恋的地方'],
  },
  '15': {
    title: '装饰音 Dm7 和弦 滑音',
    video: 'y07264bs295',
    article: 'https://mp.weixin.qq.com/s?__biz=MzUyNjMyMzgzMg==&mid=2247484247&idx=1&sn=c9a0749548f34b8db87c362d5c7ea859&chksm=fa11da40cd66535680ee35eb70ba54f228c22d96d2e4feb3a811d510fad9eb6f87e38c8f2908',
    sheets: ['ep15-0.jpg', 'ep15-1.jpg'],
    songs: ['月亮代表我的心'],
  },
};

// 本站小节 → 对应的微信期号（第 N 节 = 第 N 期）
// 本站小节 → 对应的微信期号（第 N 节 = 第 N 期）
export const LESSON_EPISODES = {
  0: ['00'],
  1: ['01'],
  2: ['02'],
  3: ['03'],
  4: ['04'],
  5: ['05'],
  6: ['06'],
  7: ['07'],
  8: ['08'],
  9: ['09'],
  10: ['10'],
  11: ['11'],
  12: ['12'],
  13: ['13'],
  14: ['14'],
  15: ['15'],
};
export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));

export function lessonSlug(id) {
  return `lesson-${String(id).padStart(2, '0')}`;
}
