import {
  esc,
  chordDiagram,
  fretboardDiagram,
  describeChord,
  notationSample,
  timeSignature,
  tieSample,
  restSample,
  intervalSample,
  repeatSample,
  accidentalSample,
  accidentalExample,
  arpeggioSample,
  tabSample,
  voltaSample,
  voltaPairSample,
  graceNoteSample,
  slideSample,
  slideNotationSample,
} from './diagram.js';
import { CHORD_MAP } from '../content/chords.js';
import { SCALES } from '../content/scales.js';

/* --------------------------------------------------------- 极简行内标记 */

/** 支持 **粗体**、`等宽`、[文字](链接) */
export function inline(text, base = '') {
  let s = esc(text);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, href) => {
    const url = /^(https?:|#|mailto:)/.test(href) ? href : base + href;
    return `<a href="${url}">${label}</a>`;
  });
  return s;
}

/* ------------------------------------------------------------- block 渲染 */

const NOTE_META = {
  tip: { label: '小贴士', icon: '💡' },
  warn: { label: '注意', icon: '⚠️' },
  key: { label: '要点', icon: '🎯' },
  quote: { label: '笔记原文', icon: '📝' },
};

export function renderBlock(b, ctx = {}) {
  const base = ctx.base ?? '';
  switch (b.t) {
    case 'p':
      return `<p>${inline(b.text, base)}</p>`;

    case 'list':
      return `<ul class="bullets">${b.items.map((i) => `<li>${inline(i, base)}</li>`).join('')}</ul>`;

    case 'ol':
      return `<ol class="steps">${b.items.map((i) => `<li>${inline(i, base)}</li>`).join('')}</ol>`;

    case 'note': {
      const m = NOTE_META[b.kind] ?? NOTE_META.tip;
      const title = b.title ?? m.label;
      return `<aside class="callout callout-${b.kind ?? 'tip'}">
  <div class="callout-head"><span class="callout-icon" aria-hidden="true">${m.icon}</span>${esc(title)}</div>
  <div class="callout-body">${inline(b.text, base)}</div>
</aside>`;
    }

    case 'img': {
      const cls = [
        'figure',
        b.wide ? 'figure-wide' : '',
        b.keepColor ? 'figure-keep' : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `<figure class="${cls}">
  <img src="${base}images/${esc(b.src)}" alt="${esc(b.alt ?? '')}" loading="lazy" decoding="async">
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;
    }

    case 'notation':
      return `<figure class="figure notation-figure">
  ${notationSample({
    label: b.label,
    rows: b.rows ?? [{ notes: b.notes, beam: b.beam }],
  })}
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;

    case 'tie':
      return `<figure class="figure notation-figure">
  ${tieSample(b)}
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;

    case 'rest':
      return `<figure class="figure notation-figure">
  ${restSample(b)}
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;

    case 'interval':
      return `<figure class="figure notation-figure">
  ${intervalSample(b)}
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;

    case 'repeat':
      return `<figure class="figure notation-figure">
  ${repeatSample(b)}
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;

    case 'accidental':
      return `<figure class="figure notation-figure">
  ${accidentalSample(b)}
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;

    case 'accidental-example':
      return `<figure class="figure notation-figure">
  ${accidentalExample(b)}
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;

    case 'arpeggio':
      return `<figure class="figure figure-wide notation-figure">
  ${arpeggioSample({ ...b, chords: b.chords.map((n) => CHORD_MAP[n]) })}
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;

    case 'tab':
      return `<figure class="figure figure-wide notation-figure">
  ${tabSample({ ...b, chord: b.chord ? CHORD_MAP[b.chord] : undefined })}
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;

    case 'volta':
      return `<figure class="figure notation-figure">
  ${b.pair ? voltaPairSample() : voltaSample(b)}
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;

    case 'grace':
      return `<figure class="figure notation-figure">
  ${graceNoteSample(b)}
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;

    case 'slide':
      return `<figure class="figure figure-wide notation-figure">
  ${slideSample(b)}
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;

    case 'slide-notation':
      return `<figure class="figure notation-figure">
  ${slideNotationSample(b)}
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;

    case 'timesig':
      return `<figure class="figure timesig-figure">
  ${timeSignature(b)}
  ${b.caption ? `<figcaption>${inline(b.caption, base)}</figcaption>` : ''}
</figure>`;

    case 'chords': {
      const cards = b.names
        .map((n) => {
          const c = CHORD_MAP[n];
          if (!c) throw new Error(`未知和弦：${n}`);
          return chordCard(c, base);
        })
        .join('');
      return `<div class="chord-grid">${cards}</div>`;
    }

    case 'fretboard': {
      const sc = SCALES[b.id];
      if (!sc) throw new Error(`未知音阶：${b.id}`);
      return `<figure class="figure figure-wide fretboard-figure">
  ${fretboardDiagram(sc)}
  <figcaption>${esc(sc.name)}　<span class="dim">${esc(sc.desc)}</span></figcaption>
</figure>`;
    }

    case 'table': {
      const head = `<tr>${b.head.map((h) => `<th>${inline(h, base)}</th>`).join('')}</tr>`;
      const body = b.rows
        .map(
          (r) =>
            `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${inline(c, base)}</th>` : `<td>${inline(c, base)}</td>`)).join('')}</tr>`,
        )
        .join('');
      return `<div class="table-wrap"><table>
  ${b.caption ? `<caption>${inline(b.caption, base)}</caption>` : ''}
  <thead>${head}</thead><tbody>${body}</tbody>
</table></div>`;
    }

    case 'practice':
      return `<div class="practice">
  <div class="practice-label">排指练习</div>
  <div class="practice-items">${b.items.map((i) => `<span class="practice-chip">${esc(i)}</span>`).join('')}</div>
  ${b.note ? `<p class="practice-note">${inline(b.note, base)}</p>` : ''}
</div>`;

    case 'formula':
      return `<div class="formula">${b.lines.map((l) => `<div>${esc(l)}</div>`).join('')}</div>`;

    default:
      throw new Error(`未知 block 类型：${b.t}`);
  }
}

/** 和弦卡片（图 + 指法文字） */
export function chordCard(c, base = '', opts = {}) {
  const { withTips = false, link = false } = opts;
  const title = link
    ? `<a href="${base}chords.html#chord-${c.name}">${esc(c.name)}</a>`
    : esc(c.name);

  // 紧凑指位行：上排弦号 6→1，下排品位（× 不弹，0 空弦）
  const strings = ['6', '5', '4', '3', '2', '1'];
  const posRow = `<div class="chord-pos" title="${esc(describeChord(c))}">
    <div class="chord-pos-line">${strings.map((s) => `<span>${s}</span>`).join('')}</div>
    <div class="chord-pos-line chord-pos-vals">${c.frets
      .map((f) => `<span${f === null ? ' class="mute"' : ''}>${f === null ? '×' : f}</span>`)
      .join('')}</div>
  </div>`;

  return `<div class="chord-card" id="chord-${esc(c.name)}">
  <div class="chord-card-figure">${chordDiagram(c, { showName: false })}</div>
  <div class="chord-card-meta">
    <div class="chord-card-name">${title}</div>
    <div class="chord-card-full">${esc(c.full)}</div>
    ${posRow}
    <div class="chord-card-root">根音 ${esc(c.root)}</div>
    ${withTips ? `<ul class="bullets small">${c.tips.map((t) => `<li>${inline(t, base)}</li>`).join('')}</ul>` : ''}
  </div>
</div>`;
}

export function renderBlocks(blocks, ctx) {
  return blocks.map((b) => renderBlock(b, ctx)).join('\n');
}
