import { page, SITE } from './lib/layout.js';
import { esc, fretboardDiagram, rhythmSample } from './lib/diagram.js';
import { renderBlocks, chordCard } from './lib/render.js';
import { LESSONS, EPISODES, LESSON_EPISODES, lessonSlug } from './content/lessons.js';
import { CHORDS } from './content/chords.js';
import { SCALE_LIST } from './content/scales.js';

/* ---------------------------------------------------------------- 学习路线 */

const STAGES = [
  {
    name: '上手',
    lessons: [0],
    desc: '持琴、认弦、左右手基本型，右手靠弦法与左手按弦。',
  },
  {
    name: '读谱与音阶',
    lessons: [1, 2, 3, 4],
    desc: '简谱与音名、全半音、音符时值，三段音阶拼成 C 大调 Mi 指型。',
  },
  {
    name: '记号与和弦',
    lessons: [5, 6, 7, 8],
    desc: '休止符、延音线、附点、反复号、房子、还原号，C、G、F 三个基础和弦。',
  },
  {
    name: '伴奏与曲目',
    lessons: [9, 10, 11, 12, 13, 14, 15],
    desc: '根音、琶音、分解与扫弦，补齐小和弦与七和弦，开始弹完整曲子。',
  },
];

/* -------------------------------------------------------------------- 首页 */

export function indexPage() {
  const lessonCards = LESSONS.map(
    (l) => `<a class="lesson-card" href="lessons/${lessonSlug(l.id)}.html">
  <span class="lesson-num">第 ${l.id} 节</span>
  <span class="lesson-title">${esc(l.title)}</span>
  <span class="lesson-summary">${esc(l.summary)}</span>
  <span class="tag-row">${l.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</span>
</a>`,
  ).join('');

  const stageRows = STAGES.map(
    (s, i) => `<li class="stage">
  <div class="stage-index">${i + 1}</div>
  <div class="stage-body">
    <h3>${esc(s.name)}</h3>
    <p>${esc(s.desc)}</p>
    <p class="stage-lessons">${s.lessons
      .map(
        (id) =>
          `<a href="lessons/${lessonSlug(id)}.html">第 ${id} 节</a>`,
      )
      .join('')}</p>
  </div>
</li>`,
  ).join('');

  const chordStrip = CHORDS.map(
    (c) => `<a class="chip-chord" href="chords.html#chord-${esc(c.name)}">${esc(c.name)}</a>`,
  ).join('');

  const body = `
<section class="hero">
  <div class="shell hero-inner">
    <div class="hero-text">
      <p class="eyebrow">个人学习笔记</p>
      <h1>吉他入门<br>十六节课</h1>
      <p class="lede">从怎么抱琴开始，到能用和弦伴奏弹完一首歌。每节课都保留了课上记下的要点，和弦图、音阶指板图全部重绘为矢量图。</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="lessons/lesson-01.html">从第 1 节开始</a>
        <a class="btn" href="lessons.html">看全部课程</a>
      </div>
      <dl class="hero-stats">
        <div><dt>课程</dt><dd>16 节</dd></div>
        <div><dt>和弦</dt><dd>9 个</dd></div>
        <div><dt>音阶图</dt><dd>4 张</dd></div>
      </dl>
    </div>
    <div class="hero-figure">
      ${fretboardDiagram(SCALE_LIST.find((s) => s.id === 'cmajor'))}
      <p class="hero-figure-cap">C 大调全音阶 · Mi 指型</p>
    </div>
  </div>
</section>

<section class="shell section">
  <h2 class="section-title">学习路线</h2>
  <p class="section-sub">十六节课大致分成四个阶段，前一阶段是后一阶段的地基。</p>
  <ol class="stages">${stageRows}</ol>
</section>

<section class="shell section">
  <h2 class="section-title">全部课程</h2>
  <p class="section-sub">点进任意一节，查看当节的要点、图示与练习。</p>
  <div class="lesson-grid">${lessonCards}</div>
</section>

<section class="shell section">
  <h2 class="section-title">常用工具</h2>
  <div class="tool-grid">
    <a class="tool-card" href="chords.html">
      <h3>和弦图册</h3>
      <p>9 个常用和弦的指法图、根音位置和按弦提示，按类型分组。</p>
      <p class="chip-row">${chordStrip}</p>
    </a>
    <a class="tool-card" href="scales.html">
      <h3>音阶指板图</h3>
      <p>高音 / 中音 / 低音三段音阶，以及拼合后的 C 大调 Mi 指型。</p>
    </a>
    <a class="tool-card" href="theory.html">
      <h3>乐理速查</h3>
      <p>简谱对照、十二平均律、音符时值、常用记号，一页看完。</p>
    </a>
    <a class="tool-card" href="metronome.html">
      <h3>节拍器</h3>
      <p>笔记里反复强调「需要用节拍器打节奏」，这里直接开着练。</p>
    </a>
  </div>
</section>
`;

  return {
    path: 'index.html',
    html: page({
      title: '首页',
      active: 'index.html',
      body,
      bodyClass: 'page-home',
      description: SITE.description,
    }),
  };
}

/* ---------------------------------------------------------------- 课程总览 */

export function lessonsIndexPage() {
  const rows = LESSONS.map(
    (l) => `<li class="lesson-row">
  <a href="lessons/${lessonSlug(l.id)}.html">
    <span class="lesson-row-num">${String(l.id).padStart(2, '0')}</span>
    <span class="lesson-row-main">
      <strong>${esc(l.title)}</strong>
      <span class="dim">${esc(l.summary)}</span>
      <span class="lesson-row-sections">${l.sections.map((s) => esc(s.title)).join(' · ')}</span>
    </span>
    <span class="lesson-row-arrow" aria-hidden="true">→</span>
  </a>
</li>`,
  ).join('');

  const body = `
<section class="shell section">
  <nav class="crumbs"><a href="index.html">首页</a> / 课程</nav>
  <h1 class="page-title">课程目录</h1>
  <p class="section-sub">共 16 节，与「老姚吉他」从零起步基础教学 00–15 期一一对应。</p>
  <ol class="lesson-list">${rows}</ol>
</section>`;

  return {
    path: 'lessons.html',
    html: page({
      title: '课程目录',
      active: 'lessons.html',
      body,
      description: '吉他入门十六节课的完整目录，含每节要点概览。',
    }),
  };
}

/* ---------------------------------------------------------------- 课程详情 */

/** 原课配套：每节可对应一期或多期微信课（视频 / 音频 / 示范曲谱） */
function renderLessonMedia(id, base) {
  const eps = LESSON_EPISODES[id];
  if (!eps || !eps.length) return '';

  const blocks = eps
    .map((ep) => {
      const m = EPISODES[ep];
      if (!m) return '';
      const songs = (m.songs ?? []).map((s) => `《${esc(s)}》`).join('、');

      const rows = [];
      if (m.video) {
        rows.push(`<li class="media-row">
    <span class="media-label">配套视频</span>
    <span class="media-value">腾讯视频 ${esc(m.video)}</span>
    <a class="media-link" href="https://v.qq.com/x/page/${esc(m.video)}.html" target="_blank" rel="noopener">打开视频 ↗</a>
  </li>`);
      }
      if (m.audio) {
        rows.push(`<li class="media-row">
    <span class="media-label">伴奏 / 示范音频</span>
    <span class="media-value">${esc(m.audio)}（需在微信中收听）</span>
    <a class="media-link" href="${m.article}" target="_blank" rel="noopener">在微信原文中收听 ↗</a>
  </li>`);
      }
      if (m.article) {
        rows.push(`<li class="media-row">
    <span class="media-label">对应原文</span>
    <span class="media-value">第 ${esc(ep)} 期 · ${esc(m.title)}</span>
    <a class="media-link" href="${m.article}" target="_blank" rel="noopener">查看原文 ↗</a>
  </li>`);
      }

      const sheets = (m.sheets ?? [])
        .map(
          (src) => `<figure class="figure figure-wide figure-keep sheet-figure">
  <a href="${base}images/songs/${esc(src)}" target="_blank" rel="noopener" title="在新窗口打开原图">
    <img src="${base}images/songs/${esc(src)}" alt="第 ${esc(ep)} 期示范曲谱${songs ? ' ' + songs : ''}" decoding="async">
  </a>
</figure>`,
        )
        .join('');

      return `<div class="media-episode">
  <h3 class="media-ep-title">第 ${esc(ep)} 期 · ${esc(m.title)}${songs ? `　<span class="dim">示范曲 ${songs}</span>` : ''}</h3>
  <ul class="media-list">${rows.join('')}</ul>
  ${sheets}
</div>`;
    })
    .join('\n');

  return `<section class="lesson-section lesson-media" id="media">
  <h2>原课配套资料</h2>
  <p class="media-source">来自公众号「老姚吉他 · 从零起步基础教学」，含配套视频、伴奏音频与示范曲谱。</p>
  ${blocks}
</section>`;
}

function sectionId(i) {
  return `sec-${i + 1}`;
}

export function lessonPage(lesson) {
  const base = '../';
  const idx = LESSONS.findIndex((l) => l.id === lesson.id);
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];

  const sideList = LESSONS.map((l) => {
    const on = l.id === lesson.id;
    // 当前所在课程展开它的小节，可直接跳转
    const sub = on
      ? `<ul class="side-sub">${l.sections
          .map(
            (s, i) =>
              `<li><a href="#${sectionId(i)}">${esc(s.title)}</a></li>`,
          )
          .join('')}</ul>`
      : '';
    return `<li${on ? ' class="on"' : ''}><a href="${lessonSlug(l.id)}.html"${on ? ' aria-current="page"' : ''}>
      <span class="side-num">${String(l.id).padStart(2, '0')}</span><span>${esc(l.title)}</span>
    </a>${sub}</li>`;
  }).join('');

  const mediaBlock = renderLessonMedia(lesson.id, base);

  const toc = lesson.sections
    .map(
      (s, i) => `<li><a href="#${sectionId(i)}">${esc(s.title)}</a></li>`,
    )
    .concat(mediaBlock ? ['<li><a href="#media">原课配套资料</a></li>'] : [])
    .join('');

  const sections = lesson.sections
    .map(
      (s, i) => `<section class="lesson-section" id="${sectionId(i)}">
  <h2>${esc(s.title)}</h2>
  ${renderBlocks(s.blocks, { base })}
</section>`,
    )
    .join('\n');

  const pager = `<nav class="pager">
  ${prev ? `<a class="pager-prev" href="${lessonSlug(prev.id)}.html"><span>← 上一节</span><strong>${esc(prev.title)}</strong></a>` : '<span></span>'}
  ${next ? `<a class="pager-next" href="${lessonSlug(next.id)}.html"><span>下一节 →</span><strong>${esc(next.title)}</strong></a>` : '<span></span>'}
</nav>`;

  const body = `
<div class="shell lesson-layout">
  <aside class="lesson-side">
    <div class="side-sticky">
      <div class="side-title">课程目录</div>
      <ol class="side-list">${sideList}</ol>
    </div>
  </aside>

  <article class="lesson-article">
    <nav class="crumbs"><a href="${base}index.html">首页</a> / <a href="${base}lessons.html">课程</a> / 第 ${lesson.id} 节</nav>
    <header class="lesson-head">
      <p class="eyebrow">第 ${lesson.id} 节 / 共 ${LESSONS.length} 节</p>
      <h1>${esc(lesson.title)}</h1>
      <p class="lede">${esc(lesson.summary)}</p>
      <div class="tag-row">${lesson.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
    </header>

    <nav class="toc" aria-label="本节目录">
      <div class="toc-title">本节内容</div>
      <ol>${toc}</ol>
    </nav>

    ${sections}
    ${mediaBlock}
    ${pager}
  </article>
</div>`;

  return {
    path: `lessons/${lessonSlug(lesson.id)}.html`,
    html: page({
      title: `第 ${lesson.id} 节：${lesson.title}`,
      active: 'lessons.html',
      depth: 1,
      body,
      bodyClass: 'page-lesson',
      description: lesson.summary,
    }),
  };
}

/* ------------------------------------------------------------------ 和弦页 */

export function chordsPage() {
  const groups = [];
  for (const c of CHORDS) {
    let g = groups.find((x) => x.name === c.group);
    if (!g) groups.push((g = { name: c.group, items: [] }));
    g.items.push(c);
  }

  const nav = CHORDS.map(
    (c) => `<a href="#chord-${esc(c.name)}">${esc(c.name)}</a>`,
  ).join('');

  const sections = groups
    .map(
      (g) => `<section class="section">
  <h2 class="section-title">${esc(g.name)}</h2>
  <div class="chord-grid chord-grid-wide">${g.items
    .map((c) => chordCard(c, '', { withTips: true }))
    .join('')}</div>
</section>`,
    )
    .join('');

  const body = `
<section class="shell section">
  <nav class="crumbs"><a href="index.html">首页</a> / 和弦</nav>
  <h1 class="page-title">和弦图册</h1>
  <p class="section-sub">笔记里出现过的 9 个和弦。图下方数字是弦号（左 6 弦、右 1 弦），圆圈里的数字是用哪根手指：<strong>1 食指、2 中指、3 无名指、4 小指</strong>；<span class="legend-open">○</span> 空弦，<span class="legend-mute">×</span> 不弹。卡片里的两行数字是「弦号 / 该弦按第几品」的紧凑写法。</p>
  <nav class="jump-row">${nav}</nav>
</section>
<div class="shell">${sections}</div>

<section class="shell section">
  <h2 class="section-title">换和弦的两条心法</h2>
  <div class="two-col">
    <aside class="callout callout-key">
      <div class="callout-head"><span class="callout-icon" aria-hidden="true">🎯</span>从低音开始按</div>
      <div class="callout-body">切换和弦时先落低音弦上的手指，高音弦的手指随后跟上。（第 6 节）</div>
    </aside>
    <aside class="callout callout-key">
      <div class="callout-head"><span class="callout-icon" aria-hidden="true">🎯</span>利用时间差</div>
      <div class="callout-body">先按出声的那根弦，剩下的手指趁前面几拍的空隙补上。（第 10 节）</div>
    </aside>
  </div>
</section>`;

  return {
    path: 'chords.html',
    html: page({
      title: '和弦图册',
      active: 'chords.html',
      body,
      description:
        'C、G、F、Am、Dm、Em、G7、C7、Dm7 共 9 个常用吉他和弦的指法图、根音位置与按弦提示。',
    }),
  };
}

/* ------------------------------------------------------------------ 音阶页 */

export function scalesPage() {
  const sections = SCALE_LIST.map(
    (s) => `<section class="section" id="scale-${esc(s.id)}">
  <h2 class="section-title">${esc(s.name)}</h2>
  <p class="section-sub">${esc(s.desc)}　<a class="dim" href="lessons/${lessonSlug(s.lesson)}.html">见第 ${s.lesson} 节 →</a></p>
  <figure class="figure figure-wide fretboard-figure">${fretboardDiagram(s)}</figure>
  ${
    s.order
      ? `<p class="scale-order">弹奏顺序：${s.order
          .map((n) => `<span class="note-chip">${esc(n)}</span>`)
          .join('<span class="note-sep">→</span>')}</p>`
      : ''
  }
</section>`,
  ).join('');

  const body = `
<section class="shell section">
  <nav class="crumbs"><a href="index.html">首页</a> / 音阶</nav>
  <h1 class="page-title">音阶指板图</h1>
  <p class="section-sub">图中 1 弦在最上方，琴枕在左侧。圆圈里是简谱数字，<strong>上方小点表示高八度、下方小点表示低八度</strong>；空心圆是空弦音。</p>
  <nav class="jump-row">${SCALE_LIST.map((s) => `<a href="#scale-${esc(s.id)}">${esc(s.name)}</a>`).join('')}</nav>
</section>
<div class="shell">${sections}</div>`;

  return {
    path: 'scales.html',
    html: page({
      title: '音阶指板图',
      active: 'scales.html',
      body,
      description:
        '吉他高音、中音、低音音阶指板图，以及 C 大调全音阶 Mi 指型的完整指位。',
    }),
  };
}

/* -------------------------------------------------------------- 乐理速查页 */

const THEORY = [
  {
    id: 'notation',
    title: '简谱 · 音名 · 唱名',
    blocks: [
      {
        t: 'table',
        head: ['简谱', '1', '2', '3', '4', '5', '6', '7'],
        rows: [
          ['音名', 'C', 'D', 'E', 'F', 'G', 'A', 'B'],
          ['唱名', 'do', 're', 'mi', 'fa', 'sol', 'la', 'si（ti）'],
        ],
      },
      {
        t: 'note',
        kind: 'key',
        title: '半音在哪里',
        text: '七个音里只有 **mi–fa** 和 **si–do** 是半音关系，其余相邻音都是全音。吉他上一品 = 半音。',
      },
    ],
  },
  {
    id: 'twelve',
    title: '十二平均律',
    blocks: [
      {
        t: 'table',
        caption: '一个八度 = 十二个半音 = 十二个品',
        head: ['简谱', '1', '♯1/♭2', '2', '♯2/♭3', '3', '4', '♯4/♭5', '5', '♯5/♭6', '6', '♯6/♭7', '7'],
        rows: [
          ['音名', 'C', '♯C/♭D', 'D', '♯D/♭E', 'E', 'F', '♯F/♭G', 'G', '♯G/♭A', 'A', '♯A/♭B', 'B'],
        ],
      },
      {
        t: 'p',
        text: '3→4 与 7→1 之间没有升降音，所以在吉他上只隔一品；其他相邻音都隔两品。',
      },
    ],
  },
  {
    id: 'duration',
    title: '音符时值',
    blocks: [
      {
        t: 'table',
        caption: '以 4/4 拍为例',
        head: ['音符', '记法', '拍数'],
        rows: [
          ['全音符', '—', '4'],
          ['二分音符', '—', '2'],
          ['四分音符', '—', '1'],
          ['八分音符', '下加一横', '1/2'],
          ['十六分音符', '下加两横', '1/4'],
          ['附点', '音符右加点', '前一个音 × 1.5'],
        ],
      },
      {
        t: 'note',
        kind: 'tip',
        text: '拍号的分子是「每小节几拍」，分母是「以几分音符为一拍」。所以 4/4 = 四分音符一拍、每小节四拍；3/4 = 四分音符一拍、每小节三拍。',
      },
    ],
  },
  {
    id: 'marks',
    title: '常用记号',
    blocks: [
      {
        t: 'table',
        head: ['记号', '含义', '出现在'],
        rows: [
          ['♯ 升号', '升高半音，写在音符左上角', '第 3 节'],
          ['♭ 降号', '降低半音，写在音符左上角', '第 3 节'],
          ['♮ 还原号', '取消本小节内的升降，恢复本音', '第 8 节'],
          ['延音线（相同音）', '后面的音不发，时值并入前一个音', '第 6 节'],
          ['延音线（不同音）', '照样弹出来，只表示一字多音', '第 11 节'],
          ['休止符 0', '空拍，不弹', '第 6 节'],
          ['反复号', '见右反复号就回头找左反复号，没有则从头来', '第 7 节'],
          ['房子', '第几遍进第几个房子，看左上角编号', '第 7 节'],
          ['装饰音', '快速音，基本不占时值，唱谱可不发', '第 15 节'],
        ],
      },
    ],
  },
  {
    id: 'hands',
    title: '左右手速查',
    blocks: [
      {
        t: 'table',
        caption: '右手手指代号',
        head: ['代号', '手指', '负责'],
        rows: [
          ['p', '拇指', '6、5、4 弦'],
          ['i', '食指', '3 弦'],
          ['m', '中指', '2 弦'],
          ['a', '无名指', '1 弦'],
          ['ch', '小指', '一般不用'],
        ],
      },
      {
        t: 'note',
        kind: 'key',
        title: '两种右手触弦',
        text: '**单音用靠弦法，和弦用勾弦法。** 靠弦法比较实，勾弦法有些飘。',
      },
      {
        t: 'note',
        kind: 'key',
        title: '弦序别搞反',
        text: '**最细的是 1 弦，最粗的是 6 弦。** 六线谱里最上面一条线是 1 弦。',
      },
    ],
  },
];

export function theoryPage() {
  const sections = THEORY.map(
    (g) => `<section class="section" id="${g.id}">
  <h2 class="section-title">${esc(g.title)}</h2>
  ${renderBlocks(g.blocks, { base: '' })}
</section>`,
  ).join('');

  const body = `
<section class="shell section">
  <nav class="crumbs"><a href="index.html">首页</a> / 乐理速查</nav>
  <h1 class="page-title">乐理速查</h1>
  <p class="section-sub">把十六节课里散落的乐理点收在一页，练琴时随手翻。</p>
  <nav class="jump-row">${THEORY.map((g) => `<a href="#${g.id}">${esc(g.title)}</a>`).join('')}</nav>
</section>
<div class="shell">${sections}</div>`;

  return {
    path: 'theory.html',
    html: page({
      title: '乐理速查',
      active: 'theory.html',
      body,
      description:
        '吉他入门乐理速查：简谱音名唱名对照、十二平均律、音符时值、升降还原号、反复号与装饰音等常用记号。',
    }),
  };
}

/* ----------------------------------------------------------------- 节拍器 */

const RHYTHMS = [
  { name: '四分音符', beats: ['1000', '1000', '1000', '1000'], tip: '一拍一下，最基础的走拍' },
  { name: '八分音符', beats: ['1010', '1010', '1010', '1010'], tip: '一拍两下，上下扫弦的节奏' },
  { name: '十六分音符', beats: ['1111', '1111', '1111', '1111'], tip: '一拍四下，速度快一倍' },
  { name: '前八后十六', beats: ['1011', '1011', '1011', '1011'], tip: '前半拍一个音、后半拍两个音' },
  { name: '前十六后八', beats: ['1101', '1101', '1101', '1101'], tip: '前半拍两个音、后半拍一个音' },
  { name: '切分', beats: ['0110', '0110', '0110', '0110'], tip: '重音挪到弱拍，节奏有「抢」的感觉' },
  { name: '摇摆（长短）', beats: ['1001', '1001', '1001', '1001'], tip: '前一音长、后一音短，摇摆风常用' },
  { name: '进行曲', beats: ['1011', '1010', '1011', '1010'], tip: '长短交替，走步子的感觉' },
];

export function metronomePage() {
  const body = `
<section class="shell section">
  <nav class="crumbs"><a href="index.html">首页</a> / 节拍器</nav>
  <h1 class="page-title">节拍器</h1>
  <p class="section-sub">笔记第 2 节：「需要用节拍器打节奏」。点开始即可，重音落在每小节第一拍。</p>

  <div class="metronome" id="metronome">
    <div class="met-display">
      <div class="met-bpm">
        <button class="met-step" type="button" data-bpm-delta="-5" aria-label="减慢 5">−</button>
        <div class="met-bpm-value"><input class="met-bpm-input" id="met-bpm-out" type="number" min="40" max="208" value="80" aria-label="速度 BPM" inputmode="numeric"><span>BPM</span></div>
        <button class="met-step" type="button" data-bpm-delta="5" aria-label="加快 5">+</button>
      </div>
      <input class="met-slider" id="met-bpm" type="range" min="40" max="208" value="80" step="1" aria-label="速度 BPM">
      <div class="met-beats" id="met-beats" aria-hidden="true"></div>
    </div>

    <div class="met-controls">
      <button class="btn btn-primary met-play" id="met-play" type="button">开始</button>
      <label class="met-field">
        <span>拍号</span>
        <select id="met-meter">
          <option value="4">4/4</option>
          <option value="3">3/4</option>
          <option value="2">2/4</option>
          <option value="6">6/8</option>
        </select>
      </label>
      <label class="met-field">
        <span>节奏型</span>
        <select id="met-pattern">
          <option value="quarter">四分音符</option>
          <option value="eighth">八分音符</option>
          <option value="sixteenth">十六分音符</option>
          <option value="e16">前八后十六</option>
          <option value="e16alt">前十六后八</option>
          <option value="sync">切分</option>
          <option value="shuffle">三连音摇摆</option>
          <option value="march">进行曲</option>
        </select>
      </label>
      <label class="met-field">
        <span>人声</span>
        <select id="met-voice-mode">
          <option value="off">关</option>
          <option value="count">数拍（1 2 3 4）</option>
          <option value="sub">全念（含「哒」）</option>
        </select>
      </label>
      <label class="met-field met-field-check">
        <input type="checkbox" id="met-accent" checked>
        <span>第一拍重音</span>
      </label>
    </div>

    <div class="met-pattern-row">
      <div class="met-pattern-chart" id="met-pattern-chart" aria-hidden="true"></div>
    </div>

    <div class="met-presets">
      <span class="dim">常用速度：</span>
      <button class="chip-btn" type="button" data-bpm="60">60 慢练</button>
      <button class="chip-btn" type="button" data-bpm="72">72</button>
      <button class="chip-btn" type="button" data-bpm="80">80</button>
      <button class="chip-btn" type="button" data-bpm="96">96</button>
      <button class="chip-btn" type="button" data-bpm="120">120</button>
    </div>
    <p class="met-hint">空格键开始 / 停止，← → 微调速度。</p>
  </div>
</section>

<section class="shell section">
  <h2 class="section-title">配合练习</h2>
  <div class="two-col">
    <aside class="callout callout-tip">
      <div class="callout-head"><span class="callout-icon" aria-hidden="true">💡</span>排指练习</div>
      <div class="callout-body">60 BPM 起，每拍一个音，把 <code>1234</code> / <code>4321</code> / <code>234</code> / <code>1434</code> / <code>2434</code> 挨个过一遍，稳了再加 4 BPM。</div>
    </aside>
    <aside class="callout callout-tip">
      <div class="callout-head"><span class="callout-icon" aria-hidden="true">💡</span>节奏型</div>
      <div class="callout-body">分解和弦用「节奏型：八分音符」听半拍位置；3/4 拍练圆舞曲型，重音务必落在第一拍。</div>
    </aside>
  </div>
</section>

<section class="shell section">
  <h2 class="section-title">节奏型图例</h2>
  <p class="section-sub">每张谱是 4/4 拍一小节。<b>前八后十六</b>是第一拍前半个八分、后两个十六分；<b>前十六后八</b>反过来。横线数量代表时值：无横线=四分音符，一条=八分，两条=十六分。</p>
  <div class="rhythm-grid">
    ${RHYTHMS.map((r) => `<figure class="figure figure-wide rhythm-figure">
  ${rhythmSample({ name: r.name, beats: r.beats, caption: r.tip })}
  <figcaption><b>${esc(r.name)}</b><span class="dim">${esc(r.tip)}</span></figcaption>
</figure>`).join('')}
  </div>
</section>`;

  return {
    path: 'metronome.html',
    html: page({
      title: '节拍器',
      active: 'metronome.html',
      body,
      scripts: ['metronome.js'],
      description: '为吉他练习准备的在线节拍器，支持 40–208 BPM、2/4 3/4 4/4 6/8 拍号与音符细分。',
    }),
  };
}

/* ------------------------------------------------------------------ 调音器页 */

// 标准调弦 EADGBE（6 弦 → 1 弦）
const STRINGS = [
  { no: 6, note: 'E', sub: '2', freq: 82.41, label: '低音 E' },
  { no: 5, note: 'A', sub: '2', freq: 110.0, label: 'A' },
  { no: 4, note: 'D', sub: '3', freq: 146.83, label: 'D' },
  { no: 3, note: 'G', sub: '3', freq: 196.0, label: 'G' },
  { no: 2, note: 'B', sub: '3', freq: 246.94, label: 'B' },
  { no: 1, note: 'E', sub: '4', freq: 329.63, label: '高音 E' },
];

export function tunerPage() {
  const strings = STRINGS.map(
    (s) => `<li class="tu-string" data-no="${s.no}" data-freq="${s.freq}">
      <span class="tu-no">${s.no}</span>
      <span class="tu-note">${s.note}<i>${s.sub}</i></span>
      <span class="tu-freq">${s.freq.toFixed(2)} Hz</span>
      <button class="tu-play" type="button" aria-label="试听 ${s.label} 标准音">试听</button>
      <span class="tu-mark" aria-hidden="true"></span>
    </li>`,
  ).join('');

  const body = `
<section class="shell section">
  <nav class="crumbs"><a href="index.html">首页</a> / 调音器</nav>
  <h1 class="page-title">木吉他调音器</h1>
  <p class="section-sub">标准调弦 E A D G B E（6 弦→1 弦）。打开麦克风后拨弦，表盘会指出偏高还是偏低。</p>

  <div class="tuner" id="tuner">
    <div class="tu-actions">
      <button class="btn btn-primary" id="tu-toggle" type="button">打开麦克风</button>
      <span class="tu-status" id="tu-status">未开始</span>
    </div>

    <div class="tu-gauge" aria-hidden="true">
      <div class="tu-arc"></div>
      <div class="tu-ticks">
        <span style="--p:-50"><b>-50</b></span>
        <span style="--p:-25"><b>-25</b></span>
        <span style="--p:0"><b>0</b></span>
        <span style="--p:25"><b>+25</b></span>
        <span style="--p:50"><b>+50</b></span>
      </div>
      <div class="tu-needle" id="tu-needle"></div>
    </div>

    <div class="tu-readout">
      <div class="tu-current">
        <output id="tu-note">--</output>
        <span class="tu-cents" id="tu-cents">0 音分</span>
      </div>
      <div class="tu-hint" id="tu-hint">拨一根弦试试</div>
    </div>

    <ul class="tu-strings">${strings}</ul>

    <p class="met-hint">单位「音分」是百分之一半音：±5 以内就算调准，会响一声提示。每根弦右侧的「试听」可以听标准音对照。手机请关掉降噪或换外放环境，拾音更准。</p>
  </div>
</section>

<section class="shell section">
  <h2 class="section-title">调弦顺序</h2>
  <div class="two-col">
    <aside class="callout callout-tip">
      <div class="callout-head"><span class="callout-icon" aria-hidden="true">🎸</span>一根一根来</div>
      <div class="callout-body">从 6 弦低音 E 开始，由低到高依次调到 1 弦高音 E。每次只调一根，调完拨一下让它稳定再换下一根。</div>
    </aside>
    <aside class="callout callout-tip">
      <div class="callout-head"><span class="callout-icon" aria-hidden="true">🔄</span>从低往高调</div>
      <div class="callout-body">弦偏紧时先松到比目标低，再往上调到准，音更稳、不容易断。调完再整体过一遍。</div>
    </aside>
  </div>
</section>`;

  return {
    path: 'tuner.html',
    html: page({
      title: '调音器',
      active: 'tuner.html',
      body,
      scripts: ['tuner.js'],
      description: '木吉他在线调音器：麦克风拾音，实时显示音名与音分偏差，支持标准 EADGBE 调弦。',
    }),
  };
}

/* ------------------------------------------------------------------ 鼓机页 */

export function drumMachinePage() {
  const body = `
<section class="shell section">
  <nav class="crumbs"><a href="index.html">首页</a> / 鼓机</nav>
  <h1 class="page-title">鼓机</h1>
  <p class="section-sub">16 步音序器，底鼓 / 军鼓 / 踩镲三轨。点格子开关，跟着鼓点练扫弦和分解。</p>

  <div class="drummachine" id="drummachine">
    <div class="dm-head">
      <button class="btn btn-primary dm-play" id="dm-play" type="button">开始</button>
      <label class="met-field">
        <span>速度</span>
        <input class="dm-bpm-slider" id="dm-bpm" type="range" min="40" max="208" value="90" step="1" aria-label="速度 BPM">
        <output id="dm-bpm-out">90</output>
        <span class="dim">BPM</span>
      </label>
      <label class="met-field">
        <span>音量</span>
        <input class="dm-vol-slider" id="dm-volume" type="range" min="0" max="100" value="80" step="1" aria-label="音量">
      </label>
      <span class="dm-step-indicator">第 <output id="dm-step">1</output> 步</span>
    </div>

    <div class="dm-meter" id="dm-meter" aria-hidden="true"></div>

    <div class="dm-grid-wrap">
      <div class="dm-grid" id="dm-grid" role="group" aria-label="鼓点音序器"></div>
    </div>

    <div class="dm-foot">
      <label class="met-field">
        <span>节奏型</span>
        <select id="dm-preset">
          <option value="rock">基础摇滚</option>
          <option value="pop">流行八拍</option>
          <option value="folk">民谣分解</option>
          <option value="fourfour">四四踩</option>
          <option value="ballad">慢歌</option>
          <option value="empty">清空</option>
        </select>
      </label>
      <button class="chip-btn" id="dm-clear" type="button">清空后手绘</button>
    </div>

    <p class="met-hint">每小节 16 步（十六分音符），粗线是拍点。先挑一个节奏型，再按格子微调。</p>
  </div>
</section>

<section class="shell section">
  <h2 class="section-title">怎么用</h2>
  <div class="two-col">
    <aside class="callout callout-tip">
      <div class="callout-head"><span class="callout-icon" aria-hidden="true">🥁</span>先跟住底鼓与军鼓</div>
      <div class="callout-body">底鼓落在 1、3 拍，军鼓落在 2、4 拍。扫弦时让下扫对上底鼓，上扫对上军鼓后的空拍。</div>
    </aside>
    <aside class="callout callout-tip">
      <div class="callout-head"><span class="callout-icon" aria-hidden="true">🎸</span>配合分解和弦</div>
      <div class="callout-body">用「民谣分解」节奏型，踩镲走八分音符，正好可以对着 53231323 的右手型练。</div>
    </aside>
  </div>
</section>`;

  return {
    path: 'drummachine.html',
    html: page({
      title: '鼓机',
      active: 'drummachine.html',
      body,
      scripts: ['drummachine.js'],
      description: '在线鼓机：16 步音序器，底鼓 / 军鼓 / 踩镲，支持自定义节奏型，适合吉他扫弦与分解练习。',
    }),
  };
}

/* ------------------------------------------------------------------ 404 页 */

export function notFoundPage() {
  const body = `
<section class="shell section center-block">
  <h1 class="page-title">页面走丢了</h1>
  <p class="section-sub">这个地址没有对应的内容。</p>
  <p><a class="btn btn-primary" href="index.html">回首页</a> <a class="btn" href="lessons.html">看课程目录</a></p>
</section>`;
  return { path: '404.html', html: page({ title: '页面未找到', body }) };
}

/* -------------------------------------------------------------- 全部页面 */

export function allPages() {
  return [
    indexPage(),
    lessonsIndexPage(),
    ...LESSONS.map(lessonPage),
    chordsPage(),
    scalesPage(),
    theoryPage(),
    metronomePage(),
    drumMachinePage(),
    tunerPage(),
    notFoundPage(),
  ];
}
