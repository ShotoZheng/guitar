// 纯函数 SVG 生成：和弦图 + 指板音阶图
// 颜色全部走 CSS 变量，因此同一份 SVG 在亮/暗主题下都正确。

const STROKE = 'var(--diagram-line)';
const INK = 'var(--diagram-ink)';
const DOT = 'var(--diagram-dot)';
const DOT_INK = 'var(--diagram-dot-ink)';
const MUTED = 'var(--diagram-muted)';

/* ------------------------------------------------------------------ 和弦图 */

/**
 * 竖向和弦图。frets/fingers 按 6弦→1弦 排列。
 * @param {object} chord
 * @param {{scale?: number, showName?: boolean}} [opts]
 */
export function chordDiagram(chord, opts = {}) {
  const g = chordDiagramParts(chord, opts);
  return `<svg class="chord-svg" viewBox="0 0 ${g.W} ${g.H}" role="img" aria-label="${esc(chord.name)} 和弦指法图：${describeChord(chord)}" xmlns="http://www.w3.org/2000/svg">${g.parts.join('')}</svg>`;
}

/**
 * 和弦图的绘制片段，供六线谱等组合图内嵌。
 * @returns {{W: number, H: number, parts: string[]}}
 */
export function chordDiagramParts(chord, opts = {}) {
  const { showName = true } = opts;
  const nFrets = 3;
  const sp = 16; // 弦间距
  const fh = 26; // 品间距
  const left = 22;
  const top = showName ? 42 : 24;
  const right = left + sp * 5;
  const bottom = top + fh * nFrets;
  const H = bottom + 22;
  const W = right + 22;

  const sx = (i) => left + i * sp; // i: 0 = 6弦
  const parts = [];

  if (showName) {
    parts.push(
      `<text x="${W / 2}" y="22" text-anchor="middle" class="cd-name">${esc(chord.name)}</text>`,
    );
  }

  // 空弦 / 不弹 标记
  chord.frets.forEach((f, i) => {
    const x = sx(i);
    const y = top - 11;
    if (f === null) {
      const r = 3.6;
      parts.push(
        `<path d="M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}" stroke="${MUTED}" stroke-width="1.6" stroke-linecap="round"/>`,
      );
    } else if (f === 0) {
      parts.push(
        `<circle cx="${x}" cy="${y}" r="3.8" fill="none" stroke="${INK}" stroke-width="1.5"/>`,
      );
    }
  });

  // 琴枕（第一品起始时画粗线）/ 品丝
  parts.push(
    `<rect x="${left}" y="${top - 3}" width="${sp * 5}" height="3.2" fill="${INK}"/>`,
  );
  for (let f = 1; f <= nFrets; f++) {
    const y = top + f * fh;
    parts.push(
      `<line x1="${left}" y1="${y}" x2="${right}" y2="${y}" stroke="${STROKE}" stroke-width="1.4"/>`,
    );
  }
  for (let i = 0; i < 6; i++) {
    const x = sx(i);
    parts.push(
      `<line x1="${x}" y1="${top}" x2="${x}" y2="${bottom}" stroke="${STROKE}" stroke-width="1.4"/>`,
    );
  }

  // 横按
  if (chord.barre) {
    const { fret, from, to } = chord.barre;
    // 弦号 1~6 → 绘图索引（6弦在左）
    const i1 = 6 - Math.max(from, to);
    const i2 = 6 - Math.min(from, to);
    const y = top + (fret - 0.5) * fh;
    parts.push(
      `<rect x="${sx(i1) - 7}" y="${y - 7}" width="${sx(i2) - sx(i1) + 14}" height="14" rx="7" fill="${DOT}"/>`,
    );
  }

  // 按弦点
  chord.frets.forEach((f, i) => {
    if (!f) return;
    const x = sx(i);
    const y = top + (f - 0.5) * fh;
    const finger = chord.fingers?.[i];
    parts.push(`<circle cx="${x}" cy="${y}" r="7" fill="${DOT}"/>`);
    if (finger) {
      parts.push(
        `<text x="${x}" y="${y + 3.6}" text-anchor="middle" class="cd-finger" fill="${DOT_INK}">${finger}</text>`,
      );
    }
  });

  // 底部弦号
  for (let i = 0; i < 6; i++) {
    parts.push(
      `<text x="${sx(i)}" y="${bottom + 15}" text-anchor="middle" class="cd-string">${6 - i}</text>`,
    );
  }

  return { W, H, parts };
}

/** 给和弦图生成无障碍文字描述，同时可用于正文 */
export function describeChord(chord) {
  const bits = [];
  chord.frets.forEach((f, i) => {
    const s = 6 - i;
    if (f === null) bits.push(`${s} 弦不弹`);
    else if (f === 0) bits.push(`${s} 弦空弦`);
    else bits.push(`${s} 弦 ${f} 品`);
  });
  return bits.join('，');
}

/* ------------------------------------------------------------- 指板音阶图 */

/**
 * 横向指板图（1 弦在上，琴枕在左）。
 * @param {object} scale
 */
export function fretboardDiagram(scale) {
  const nFrets = scale.frets ?? 3;
  const sp = 30; // 弦间距
  const cell = 86; // 品宽
  const labelW = 34; // 左侧弦号
  const openW = 40; // 空弦列
  const top = scale.fingerRow ? 46 : 26;
  const nutX = labelW + openW;
  const right = nutX + cell * nFrets;
  const bottom = top + sp * 5;
  const W = right + 16;
  const H = bottom + 46; // 给 6 弦的音符圆圈和底部品位标注留出空间

  const sy = (s) => top + (s - 1) * sp; // s: 1弦 在上
  const openCx = labelW + openW / 2 - 6; // 空弦列圆心
  const fx = (f) => (f === 0 ? openCx : nutX + (f - 0.5) * cell);

  const parts = [];

  // 品位背景条（交替）
  for (let f = 1; f <= nFrets; f++) {
    if (f % 2 === 0) continue;
    parts.push(
      `<rect x="${nutX + (f - 1) * cell}" y="${top}" width="${cell}" height="${sp * 5}" fill="var(--diagram-band)"/>`,
    );
  }

  // 弦
  for (let s = 1; s <= 6; s++) {
    const y = sy(s);
    parts.push(
      `<line x1="${openCx - 12}" y1="${y}" x2="${right}" y2="${y}" stroke="${STROKE}" stroke-width="${0.9 + (s - 1) * 0.22}"/>`,
    );
    parts.push(
      `<text x="${labelW - 12}" y="${y + 4}" text-anchor="end" class="fb-string">${s}弦</text>`,
    );
  }

  // 琴枕 + 品丝
  parts.push(
    `<rect x="${nutX - 3.4}" y="${top}" width="3.4" height="${sp * 5}" fill="${INK}"/>`,
  );
  for (let f = 1; f <= nFrets; f++) {
    const x = nutX + f * cell;
    parts.push(
      `<line x1="${x}" y1="${top}" x2="${x}" y2="${bottom}" stroke="${STROKE}" stroke-width="1.4"/>`,
    );
  }

  // 顶部手指分工
  if (scale.fingerRow) {
    scale.fingerRow.forEach((name, idx) => {
      if (!name) return;
      parts.push(
        `<text x="${fx(idx + 1)}" y="${top - 16}" text-anchor="middle" class="fb-finger">${esc(name)}</text>`,
      );
    });
  }

  // 音符
  for (const n of scale.notes) {
    const x = fx(n.f);
    const y = sy(n.s);
    const open = n.f === 0;
    parts.push(
      open
        ? `<circle cx="${x}" cy="${y}" r="12" fill="var(--diagram-open)" stroke="${DOT}" stroke-width="1.6"/>`
        : `<circle cx="${x}" cy="${y}" r="12" fill="${DOT}"/>`,
    );
    parts.push(
      `<text x="${x}" y="${y + 5}" text-anchor="middle" class="fb-note" fill="${open ? INK : DOT_INK}">${n.l}</text>`,
    );
    // 八度点
    if (n.o === 1) {
      parts.push(
        `<circle cx="${x}" cy="${y - 8.5}" r="1.5" fill="${open ? INK : DOT_INK}"/>`,
      );
    } else if (n.o === -1) {
      parts.push(
        `<circle cx="${x}" cy="${y + 8.5}" r="1.5" fill="${open ? INK : DOT_INK}"/>`,
      );
    }
  }

  // 底部品位标注
  const labelY = bottom + 34;
  parts.push(
    `<text x="${fx(0)}" y="${labelY}" text-anchor="middle" class="fb-fret">空弦</text>`,
  );
  for (let f = 1; f <= nFrets; f++) {
    parts.push(
      `<text x="${fx(f)}" y="${labelY}" text-anchor="middle" class="fb-fret">${f}品</text>`,
    );
  }

  return `<svg class="fretboard-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(scale.name)} 指板图" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/* --------------------------------------------------------------- 简谱谱例 */

/**
 * 简谱时值谱例。
 * notes 中每个记号形如：
 *   { n: '1', lines: 1 }          数字 + 下方减时线
 *   { n: '1', lines: 1, dot: 1 }  附点音符（右侧加点）
 *   { op: '=' } / { op: '+' }     算式符号
 * rows 中 beam 为 true 时相邻数字的减时线连成一条（并写）。
 * @param {{rows: object[], label?: string}} spec
 */
export function notationSample(spec) {
  const step = 32; // 相邻字符的横向步距
  const halfW = 13; // 减时线的半宽
  const digitSize = 40;
  const lineGap = 6; // 减时线与数字基线的间距
  const rowGap = 26;
  const labelH = spec.label ? 30 : 0;

  const rows = spec.rows ?? [{ notes: spec.notes, beam: spec.beam }];
  const isNote = (t) => t.n !== undefined;
  const linesOf = (t) => (isNote(t) ? t.lines : 0);
  const rowMaxLines = rows.map((r) => Math.max(1, ...r.notes.map(linesOf)));
  const rowH = rowMaxLines.map((m) => digitSize + lineGap + (m - 1) * 5);

  const widths = rows.map((r) => (r.notes.length - 1) * step + halfW * 2);
  const W = Math.max(160, ...widths.map((w) => w + 44));
  const H = labelH + rowH.reduce((a, b) => a + b, 0) + rowGap * (rows.length - 1) + 20;

  const parts = [];

  if (spec.label) {
    parts.push(
      `<text x="${W / 2}" y="22" text-anchor="middle" class="nt-label">${esc(spec.label)}</text>`,
    );
  }

  let y = labelH + 10;
  rows.forEach((row, ri) => {
    const baseline = y + digitSize;
    const rowW = (row.notes.length - 1) * step + halfW * 2;
    const startX = (W - rowW) / 2 + halfW;
    const cx = (i) => startX + i * step;

    row.notes.forEach((nt, i) => {
      const x = cx(i);

      if (nt.op) {
        // 算式符号（等号、加号）
        parts.push(
          `<text x="${x}" y="${baseline}" text-anchor="middle" class="nt-op">${esc(nt.op)}</text>`,
        );
        return;
      }

      parts.push(
        `<text x="${x}" y="${baseline}" text-anchor="middle" class="nt-note">${esc(nt.n)}</text>`,
      );

      // 附点：数字右侧、靠下的空白处
      if (nt.dot) {
        parts.push(`<circle cx="${x + 15}" cy="${baseline - 4}" r="3" fill="${INK}"/>`);
      }

      if (!row.beam) {
        for (let l = 0; l < nt.lines; l++) {
          const ly = baseline + lineGap + l * 5;
          parts.push(
            `<line x1="${x - halfW}" y1="${ly}" x2="${x + halfW}" y2="${ly}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
          );
        }
      }
    });

    if (row.beam) {
      // 减时线按「电平」绘制：某电平上只有部分音符带线时，只连接这些相邻音符
      for (let l = 0; l < rowMaxLines[ri]; l++) {
        const ly = baseline + lineGap + l * 5;
        let runStart = null;
        row.notes.forEach((nt, i) => {
          const hasLine = linesOf(nt) > l;
          if (hasLine && runStart === null) runStart = i;
          const isLast = i === row.notes.length - 1;
          if (runStart !== null && (!hasLine || isLast)) {
            const end = hasLine ? i : i - 1;
            parts.push(
              `<line x1="${cx(runStart) - halfW}" y1="${ly}" x2="${cx(end) + halfW}" y2="${ly}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
            );
            runStart = null;
          }
        });
      }
    }

    y += rowH[ri] + rowGap;
  });

  const label = spec.label ? `${esc(spec.label)}：` : '';
  return `<svg class="notation-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}简谱时值谱例" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/* ---------------------------------------------------------------- 拍号 */

/**
 * 拍号示意：大大的分子/分母，右侧分别注明含义。
 * @param {{top: string, bottom: string, topText: string, bottomText: string}} spec
 */
export function timeSignature(spec) {
  const W = 460;
  const H = 190;
  const numSize = 58;
  const barX1 = 40;
  const barX2 = 104;
  const barY = H / 2;
  const numMid = numSize * 0.35; // 数字视觉中线相对基线的偏移
  const upperBase = barY - 14;
  const lowerBase = barY + 14 + numSize;
  const arrowX = barX2 + 16;
  const textX = arrowX + 26;

  const parts = [
    `<text x="${(barX1 + barX2) / 2}" y="${upperBase}" text-anchor="middle" class="ts-num">${esc(spec.top)}</text>`,
    `<line x1="${barX1}" y1="${barY}" x2="${barX2}" y2="${barY}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    `<text x="${(barX1 + barX2) / 2}" y="${lowerBase}" text-anchor="middle" class="ts-num">${esc(spec.bottom)}</text>`,
    `<text x="${arrowX}" y="${upperBase - numMid}" class="ts-arrow">→</text>`,
    `<text x="${textX}" y="${upperBase - numMid}" class="ts-note">${esc(spec.topText)}</text>`,
    `<text x="${arrowX}" y="${lowerBase - numMid}" class="ts-arrow">→</text>`,
    `<text x="${textX}" y="${lowerBase - numMid}" class="ts-note">${esc(spec.bottomText)}</text>`,
  ];

  return `<svg class="timesig-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="拍号 ${esc(spec.top)}/${esc(spec.bottom)}：${esc(spec.topText)}，${esc(spec.bottomText)}" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/* --------------------------------------------------------------- 还原号 */

// 还原号轮廓取自 iconfont（https://www.iconfont.cn），viewBox 0 0 1024 1024。
const NATURAL_GLYPH = {
  path: 'M579.39 419.92c-49.36 9-91 14.67-130.46 25.08-15.73 5.81-26.74 16.87-29.62 29.73-3.2 44.7-1.33 89.2-1.33 140.94 51.76-9.91 93.38-16 132.46-25.77 13.95-4.4 24.22-13.51 27.62-24.48 3.2-47.08 1.33-93.96 1.33-145.5zM411 145.55v203.21l204.37-36.87v566.56H585V687.63l-202.84 33.5V146.54z',
  box: { x: 382.16, y: 145.55, w: 233.21, h: 732.9 },
};

/**
 * 还原号记号：♮ 字形 + 说明文字。
 * @param {{label?: string, caption?: string}} spec
 */
export function accidentalSample(spec) {
  const W = 180;
  const H = 140;
  const cx = W / 2;
  const glyphH = 74;
  const scale = glyphH / NATURAL_GLYPH.box.h;
  const gx = cx - (NATURAL_GLYPH.box.x + NATURAL_GLYPH.box.w / 2) * scale;
  const gy = 58 + (H - 58) / 2 - (NATURAL_GLYPH.box.y + NATURAL_GLYPH.box.h / 2) * scale;

  const parts = [];

  if (spec.label) {
    parts.push(
      `<text x="${cx}" y="26" text-anchor="middle" class="nt-label">${esc(spec.label)}</text>`,
    );
  }

  parts.push(
    `<g transform="translate(${gx} ${gy}) scale(${scale})"><path d="${NATURAL_GLYPH.path}" fill="${INK}"/></g>`,
  );

  return `<svg class="notation-svg" viewBox="0 0 ${W} ${H}" style="max-width:200px" role="img" aria-label="${spec.label ? esc(spec.label) + '：' : ''}还原号" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/**
 * 小节内升降号谱例：简谱数字 + 升/还原记号 + 小节线 + 下方标注。
 * @param {{segments: object[], marks?: string[], caption?: string}} spec
 */
export function accidentalExample(spec) {
  const step = 46;
  const digitSize = 40;
  const labelH = spec.label ? 30 : 0;
  const baseline = labelH + 16 + digitSize;
  const markBase = baseline + 26;
  const barTop = baseline - digitSize + 4;
  const barBot = baseline + 10;

  const W = Math.max(340, spec.segments.length * step + 60);
  const H = markBase + 18;
  const startX = (W - (spec.segments.length - 1) * step) / 2;

  const parts = [];
  const cx = (i) => startX + i * step;

  spec.segments.forEach((seg, i) => {
    const x = cx(i);

    if (seg.bar) {
      parts.push(
        `<line x1="${x}" y1="${barTop}" x2="${x}" y2="${barBot}" stroke="${INK}" stroke-width="2"/>`,
      );
      return;
    }

    parts.push(`<text x="${x}" y="${baseline}" text-anchor="middle" class="nt-note">${esc(seg.n)}</text>`);

    // 升降 / 还原记号写在音符左上角
    if (seg.acc) {
      const accH = 26;
      const s = accH / NATURAL_GLYPH.box.h;
      const ax = x - 16 - (NATURAL_GLYPH.box.x + NATURAL_GLYPH.box.w / 2) * s;
      const ay = baseline - digitSize + 6 - (NATURAL_GLYPH.box.y + NATURAL_GLYPH.box.h / 2) * s + accH / 2;
      if (seg.acc === '♮') {
        parts.push(
          `<g transform="translate(${ax} ${ay}) scale(${s})"><path d="${NATURAL_GLYPH.path}" fill="${INK}"/></g>`,
        );
      } else {
        parts.push(
          `<text x="${x - 17}" y="${baseline - digitSize + 10}" text-anchor="middle" class="acc-mark">${esc(seg.acc)}</text>`,
        );
      }
    }

    if (seg.mark) {
      parts.push(
        `<text x="${x}" y="${markBase}" text-anchor="middle" class="acc-mark-label">${esc(seg.mark)}</text>`,
      );
    }
  });

  return `<svg class="notation-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(spec.caption ?? '升降号与还原号谱例')}" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/* -------------------------------------------------------------- 延音线 */

/**
 * 延音线示意：两个数字之间（或单独）画一条弧线。
 * @param {{notes?: string[], label?: string}} spec  notes 省略时只画一条弧
 */
export function tieSample(spec) {
  const notes = spec.notes ?? [];
  const hasNotes = notes.length > 0;
  const gap = 150;
  const arcH = 34;
  const W = hasNotes ? Math.max(320, gap + 80) : 320;
  const labelH = spec.label ? 30 : 0;
  const noteBase = labelH + 20 + 50;
  const arcY = hasNotes ? noteBase - 52 : labelH + 60;
  const x1 = hasNotes ? W / 2 - gap / 2 : W / 2 - 90;
  const x2 = hasNotes ? W / 2 + gap / 2 : W / 2 + 90;
  const H = hasNotes ? noteBase + 22 : arcY + arcH + 24;

  const parts = [];

  if (spec.label) {
    parts.push(
      `<text x="${W / 2}" y="22" text-anchor="middle" class="nt-label">${esc(spec.label)}</text>`,
    );
  }

  // 弧线：两端略收，中间隆起
  parts.push(
    `<path d="M${x1} ${arcY} Q${(x1 + x2) / 2} ${arcY - arcH} ${x2} ${arcY}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
  );

  if (hasNotes) {
    const step = (x2 - x1) / (notes.length - 1 || 1);
    notes.forEach((n, i) => {
      parts.push(
        `<text x="${x1 + i * step}" y="${noteBase}" text-anchor="middle" class="nt-note">${esc(n)}</text>`,
      );
    });
  }

  return `<svg class="notation-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${spec.label ? esc(spec.label) + '：' : ''}延音线示意" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/* --------------------------------------------------------------- 休止符 */

// 休止符轮廓取自 iconfont（https://www.iconfont.cn），viewBox 均为 0 0 1024 1024。
// box 是轮廓在原始坐标系里的包围盒，用于居中缩放。
const REST_GLYPHS = {
  eighth: {
    path: 'M444.25 428.62c-48.75-2.74-87.25-36.57-87.25-77.9 0-43.12 41.95-78.08 93.7-78.08s93.7 35 93.7 78.08a67.57 67.57 0 0 1-10.4 35.7c52-17.05 86.62-50.46 103.37-82.55l29.63 9.84-138.59 437.65-29.77-9.43 114.3-355.56c-38.3 29.92-97.14 44.07-162.27 42.43z',
    box: { x: 357, y: 272.64, w: 310, h: 478.72 },
  },
  quarter: {
    path: 'M431.22 111.43l225.67 252.35q-118.35 57.54-112.84 189.53 2.84 67.5 79.5 172.62-158.38-48.55-158.39 34.39t44.4 152.25q-144-88.4-144-186.64c0-98.25 101.69-117.33 160.49-80.42 0 0-157.14-171.59-143.06-194.43s82.16-47.37 82.16-148.67q0-101.3-47.94-174.31z',
    box: { x: 365.56, y: 111.43, w: 291.33, h: 801.14 },
  },
};

/**
 * 休止符示意：五线谱记号 + 下方简谱写法。
 * 音符轮廓取自 iconfont「八分休止符」图示，等比缩放进谱表。
 * @param {{items: {name: string, kind: 'eighth'|'quarter', jp: string}[], label?: string}} spec
 */
export function restSample(spec) {
  const cellW = 170;
  const labelH = spec.label ? 30 : 0;
  const staffH = 54; // 五线谱（4 条间隔 5 线）
  const staffTop = labelH + 26;
  const staffBottom = staffTop + staffH + 46;
  const H = staffBottom + 18;
  const W = cellW * spec.items.length + 20;


  const parts = [];

  if (spec.label) {
    parts.push(
      `<text x="${W / 2}" y="22" text-anchor="middle" class="nt-label">${esc(spec.label)}</text>`,
    );
  }

  spec.items.forEach((it, i) => {
    const cx = 10 + cellW * (i + 0.5);

    parts.push(
      `<text x="${cx}" y="${labelH + 14}" text-anchor="middle" class="nt-label">${esc(it.name)}</text>`,
    );

    // 五线谱
    for (let l = 0; l < 5; l++) {
      const ly = staffTop + l * (staffH / 4);
      parts.push(
        `<line x1="${cx - 66}" y1="${ly}" x2="${cx + 66}" y2="${ly}" stroke="${STROKE}" stroke-width="1.3"/>`,
      );
    }

    // 符号按包围盒等比缩放（八分占约 2.5 个间距、四分约 3 个间距），垂直居中到五线谱
    const glyph = REST_GLYPHS[it.kind];
    const targetH = staffH * (it.kind === 'eighth' ? 0.62 : 0.8);
    const scale = targetH / glyph.box.h;
    const gx = cx - (glyph.box.x + glyph.box.w / 2) * scale;
    const gy = staffTop + staffH / 2 - (glyph.box.y + glyph.box.h / 2) * scale;
    parts.push(
      `<g transform="translate(${gx} ${gy}) scale(${scale})"><path d="${glyph.path}" fill="${INK}"/></g>`,
    );

    // 简谱写法
    const jpBase = staffTop + staffH + 34;
    parts.push(
      `<text x="${cx}" y="${jpBase}" text-anchor="middle" class="nt-note">${esc(it.jp)}</text>`,
    );
    if (it.kind === 'eighth') {
      parts.push(
        `<line x1="${cx - 13}" y1="${jpBase + 8}" x2="${cx + 13}" y2="${jpBase + 8}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
      );
    }
  });

  const label = spec.label ? `${esc(spec.label)}：` : '';
  return `<svg class="notation-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}休止符示意" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/* --------------------------------------------------------------- 反复号 */

/**
 * 反复号示意：左反复号（|:）与右反复号（:|）。
 * @param {{label?: string, caption?: string}} spec
 */
export function repeatSample(spec) {
  const W = 340;
  const labelH = spec.label ? 30 : 0;
  const top = labelH + 24;
  const staffH = 84;
  const bottom = top + staffH;
  const H = bottom + 44;

  const thin = 2.2;
  const thick = 7;

  const parts = [];

  if (spec.label) {
    parts.push(
      `<text x="${W / 2}" y="22" text-anchor="middle" class="nt-label">${esc(spec.label)}</text>`,
    );
  }

  // 谱表（5 线）
  for (let l = 0; l < 5; l++) {
    const ly = top + (l * staffH) / 4;
    parts.push(
      `<line x1="30" y1="${ly}" x2="${W - 30}" y2="${ly}" stroke="${STROKE}" stroke-width="1.3"/>`,
    );
  }

  const dotY1 = top + staffH / 2 - 13;
  const dotY2 = top + staffH / 2 + 13;
  const dotR = 4;

  // 左反复号 |: —— 细线在外、粗线在内，两个点在右侧
  const lx = 100;
  parts.push(`<rect x="${lx}" y="${top}" width="${thin}" height="${staffH}" fill="${INK}"/>`);
  parts.push(
    `<rect x="${lx + thin + 6}" y="${top}" width="${thick}" height="${staffH}" fill="${INK}"/>`,
  );
  parts.push(`<circle cx="${lx + thin + 6 + thick + 15}" cy="${dotY1}" r="${dotR}" fill="${INK}"/>`);
  parts.push(`<circle cx="${lx + thin + 6 + thick + 15}" cy="${dotY2}" r="${dotR}" fill="${INK}"/>`);

  // 右反复号 :| —— 两点在左，粗线在内、细线在外
  const rx = W - 100 - thin;
  parts.push(
    `<rect x="${rx - 6 - thick}" y="${top}" width="${thick}" height="${staffH}" fill="${INK}"/>`,
  );
  parts.push(`<rect x="${rx}" y="${top}" width="${thin}" height="${staffH}" fill="${INK}"/>`);
  parts.push(`<circle cx="${rx - 6 - thick - 15}" cy="${dotY1}" r="${dotR}" fill="${INK}"/>`);
  parts.push(`<circle cx="${rx - 6 - thick - 15}" cy="${dotY2}" r="${dotR}" fill="${INK}"/>`);

  const label = spec.label ? `${esc(spec.label)}：` : '';
  return `<svg class="notation-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}左右反复号示意" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/* ------------------------------------------------------------- 音程括线 */

/**
 * 音程示意：两个音之间加一条括线。
 * @param {{low: string, high: string, label?: string}} spec
 */
export function intervalSample(spec) {
  const W = 360;
  const labelH = spec.label ? 30 : 0;
  const noteBase = labelH + 16 + 58;
  const bracketY = labelH + 22;
  const x1 = 44;
  const x2 = W - 44;
  const H = noteBase + 18;

  const parts = [];

  if (spec.label) {
    parts.push(
      `<text x="${W / 2}" y="22" text-anchor="middle" class="nt-label">${esc(spec.label)}</text>`,
    );
  }

  // 括线：两端下弯贴住音符，中段平直，中央收一个尖峰（原笔记的形状）
  const mid = (x1 + x2) / 2;
  parts.push(
    `<path d="M${x1} ${bracketY + 14} Q${x1 + 10} ${bracketY + 2} ${x1 + 46} ${bracketY + 2} L${mid - 26} ${bracketY + 2} Q${mid - 10} ${bracketY + 2} ${mid} ${bracketY - 6} Q${mid + 10} ${bracketY + 2} ${mid + 26} ${bracketY + 2} L${x2 - 46} ${bracketY + 2} Q${x2 - 10} ${bracketY + 2} ${x2} ${bracketY + 14}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  );

  parts.push(
    `<text x="${x1}" y="${noteBase}" text-anchor="middle" class="nt-note">${esc(spec.low)}</text>`,
  );
  parts.push(
    `<text x="${x2}" y="${noteBase}" text-anchor="middle" class="nt-note">${esc(spec.high)}</text>`,
  );
  // 高音点：数字正上方
  if (spec.highDot) {
    parts.push(`<circle cx="${x2}" cy="${noteBase - 34}" r="2.8" fill="${INK}"/>`);
  }

  const label = spec.label ? `${esc(spec.label)}：` : '';
  return `<svg class="notation-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}音程示意" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/* --------------------------------------------------------------- 琶音谱例 */

// 琶音记号轮廓取自 iconfont（https://www.iconfont.cn），viewBox 0 0 1024 1024。
const ARPEGGIO_GLYPH = {
  path: 'M473 502c1.33 10.67 6.67 21 16 31s18.83 18.67 28.5 26 14.5 13.67 14.5 19c0.67 7.33-8 18.83-26 34.5S479.33 642 480 654c0.67 12.67 10.5 27.33 29.5 44s28.5 27.33 28.5 32c0 6.67-8.83 18.33-26.5 35s-26.17 30.33-25.5 41 10.5 24.33 29.5 41 28.83 28.33 29.5 35c0 6.67-4.5 14-13.5 22s-17.83 16.5-26.5 25.5-12.67 18.83-12 29.5c0 13.33 7.83 24.83 23.5 34.5s29.83 15.17 42.5 16.5c-14-16.67-21.33-29-22-37 0-6.67 7.83-17.83 23.5-33.5S584 911 584 901c-0.67-12-9.5-26.83-26.5-44.5S532 826.67 532 820c-1.33-5.33 6-16.33 22-33s24-30 24-40c-0.67-12-9.67-26.33-27-43s-26-28-26-34c-0.67-8 7-19.67 23-35s23.67-27.67 23-37c0-14-8.67-29.17-26-45.5s-26-27.83-26-34.5c0-8 7.83-19.33 23.5-34s23.17-27.67 22.5-39c-0.67-24.67-14-41.33-40-50 13.33 0 27 3.33 41 10l-55-149-43 153c10-6.67 21.33-11 34-13 16 13.33 24.33 24.33 25 33 0 6-9 17.17-27 33.5S473 492 473 502z',
  box: { x: 468, y: 256, w: 116, h: 754 },
};

/**
 * 琶音谱例：上方和弦小图，中间六线谱（琶音记号 + 向上箭头），下方简谱。
 * @param {{chords: object[], bars: number[][], jianpu: (string|object)[], label?: string}} spec
 *   bars 每小节是一个数组，元素为弦号（1 弦在上）或 null 表示休止
 */
export function arpeggioSample(spec) {
  const barW = 150;
  const barGap = 12;
  const left = 26;
  const staffTop = 168;
  const stringGap = 13;
  const staffH = stringGap * 5;
  const jpTop = staffTop + staffH + 24;
  const W = left * 2 + spec.bars.length * barW + (spec.bars.length - 1) * barGap;
  const H = jpTop + 44;

  const sy = (s) => staffTop + (s - 1) * stringGap; // s: 1 弦在上
  const parts = [];

  if (spec.label) {
    parts.push(
      `<text x="${W / 2}" y="16" text-anchor="middle" class="nt-label">${esc(spec.label)}</text>`,
    );
  }

  // 和弦小图（复用站内标准和弦图，保持风格一致）
  spec.chords.forEach((c, i) => {
    const g = chordDiagramParts(c);
    const x0 = left + i * (barW + barGap) + (barW - g.W) / 2;
    const y0 = staffTop - 16 - g.H;
    parts.push(`<g transform="translate(${x0} ${y0})">${g.parts.join('')}</g>`);
  });

  // 六线谱
  for (let s = 1; s <= 6; s++) {
    parts.push(
      `<line x1="${left - 8}" y1="${sy(s)}" x2="${W - left + 8}" y2="${sy(s)}" stroke="${STROKE}" stroke-width="1"/>`,
    );
  }

  spec.bars.forEach((bar, bi) => {
    const bx = left + bi * (barW + barGap);
    // 小节线
    parts.push(
      `<line x1="${bx}" y1="${staffTop}" x2="${bx}" y2="${staffTop + staffH}" stroke="${INK}" stroke-width="1.6"/>`,
    );
    const isLast = bi === spec.bars.length - 1;
    parts.push(
      `<line x1="${bx + barW}" y1="${staffTop}" x2="${bx + barW}" y2="${staffTop + staffH}" stroke="${INK}" stroke-width="${isLast ? 3.4 : 1.6}"/>`,
    );

    bar.forEach((s, ni) => {
      if (!s) return;
      const x = bx + (barW * (ni + 0.5)) / bar.length;
      const top = sy(1) - 10;
      const bot = sy(6) + 2;

      // 琶音记号（iconfont 图标）：等比缩放到整个谱表高度
      const glyphH = bot - top;
      const sc = glyphH / ARPEGGIO_GLYPH.box.h;
      const gx = x - (ARPEGGIO_GLYPH.box.x + ARPEGGIO_GLYPH.box.w / 2) * sc;
      const gy = top - ARPEGGIO_GLYPH.box.y * sc;
      parts.push(
        `<g transform="translate(${gx} ${gy}) scale(${sc})"><path d="${ARPEGGIO_GLYPH.path}" fill="${INK}"/></g>`,
      );
    });
  });

  // 简谱：首尾是小节线，中间依次排音符
  const spanL = left + 6;
  const spanR = W - left - 6;
  const noteTokens = spec.jianpu.filter((t) => !(t === '|' || t === '‖'));

  parts.push(
    `<text x="${spanL}" y="${jpTop}" text-anchor="middle" class="jp-bar">|</text>`,
  );
  parts.push(
    `<text x="${spanR}" y="${jpTop}" text-anchor="middle" class="jp-bar">‖</text>`,
  );

  noteTokens.forEach((t, i) => {
    const x = spanL + ((spanR - spanL) * (i + 0.5)) / noteTokens.length;
    const n = typeof t === 'object' ? t.n : t;
    parts.push(
      `<text x="${x}" y="${jpTop}" text-anchor="middle" class="jp-note">${esc(n ?? '')}</text>`,
    );
    // 低八度：数字下方的点
    if (typeof t === 'object' && t.low) {
      parts.push(`<circle cx="${x}" cy="${jpTop + 7}" r="2.2" fill="${INK}"/>`);
    }
  });

  return `<svg class="tab-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(spec.caption ?? spec.label ?? '琶音谱例')}" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/* --------------------------------------------------------------- 六线谱谱例 */

/**
 * 六线谱谱例：可选上方和弦小图，谱内音符（数字 / ×）、延音线、扫弦箭头，
 * 下方可带简谱与歌词。
 *
 * spec:
 *   chord?: object            上方和弦图
 *   columns: object[][]       每列一个数组，元素为 { string: 1..6, text?: '×'|数字, label?: string, strum?: 'up' }
 *   ties?: [fromIndex, toIndex][]   列之间的延音线（连接 column 内的单个音符）
 *   jianpu?: (string|object)[]      简谱：{ n, low? } 或 null（占位）
 *   lyrics?: string[]               歌词，与 jianpu 一一对应
 *   barEnd?: boolean                末尾是否画终止线
 */
export function tabSample(spec) {
  const left = 34;
  const colStep = 62;
  const stringGap = 13;
  const staffTop = spec.chord ? 168 : 30;
  const staffH = stringGap * 5;
  const staffBottom = staffTop + staffH;

  const cols = spec.columns;
  const W = Math.max(300, left * 2 + (cols.length - 1) * colStep);

  const jpTop = staffBottom + 86;
  const lyTop = jpTop + 30;
  const H = (spec.lyrics ? lyTop : jpTop) + 22;

  const sy = (s) => staffTop + (s - 1) * stringGap; // 1 弦在上
  const cx = (i) => left + i * colStep;
  const parts = [];

  // 上方和弦图（复用站内标准和弦图，保持风格一致）
  if (spec.chord) {
    const g = chordDiagramParts(spec.chord);
    const x0 = W / 2 - g.W / 2;
    const y0 = staffTop - 16 - g.H;
    parts.push(
      `<g transform="translate(${x0} ${y0})">${g.parts.join('')}</g>`,
    );
  }

  // 六线
  for (let s = 1; s <= 6; s++) {
    parts.push(
      `<line x1="${left - 10}" y1="${sy(s)}" x2="${W - left + 10}" y2="${sy(s)}" stroke="${STROKE}" stroke-width="1"/>`,
    );
  }

  // 每列音符
  cols.forEach((col, i) => {
    const x = cx(i);
    col.forEach((n) => {
      if (n.strum) {
        // 扫弦箭头：从 6 弦指向 1 弦（谱上朝上），下方带一根节奏竖线
        const yTop = sy(1) - 12;
        const yBot = sy(6);
        parts.push(
          `<line x1="${x}" y1="${yBot}" x2="${x}" y2="${yTop + 8}" stroke="${INK}" stroke-width="1.8"/>`,
        );
        parts.push(
          `<path d="M${x - 4.5} ${yTop + 8} L${x} ${yTop} L${x + 4.5} ${yTop + 8}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
        );
        return;
      }
      const y = sy(n.string);
      // × 与数字都居中画在弦线上
      if (n.text) {
        parts.push(
          `<text x="${x}" y="${y + 5.5}" text-anchor="middle" class="tab-note">${esc(n.text)}</text>`,
        );
      }
      // 节奏竖线：从 6 弦向下延伸
      if (n.beat) {
        parts.push(
          `<line x1="${x}" y1="${sy(6)}" x2="${x}" y2="${sy(6) + 34}" stroke="${INK}" stroke-width="1.4"/>`,
        );
      }
      if (n.label) {
        parts.push(
          `<text x="${x}" y="${y + 5.5}" text-anchor="middle" class="tab-note" dy="26">${esc(n.label)}</text>`,
        );
      }
    });
  });

  // 延音线：画在简谱数字正上方，连接相邻的两个音
  (spec.ties ?? []).forEach(([a, b]) => {
    const x1 = cx(a);
    const x2 = cx(b);
    const y = jpTop - 32;
    const mid = (x1 + x2) / 2;
    parts.push(
      `<path d="M${x1 + 4} ${y} Q${mid} ${y - 16} ${x2 - 4} ${y}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`,
    );
  });

  // 首尾竖线
  parts.push(
    `<line x1="${left - 10}" y1="${staffTop}" x2="${left - 10}" y2="${staffBottom}" stroke="${INK}" stroke-width="1.6"/>`,
  );
  const endX = W - left + 10;
  parts.push(
    `<line x1="${endX - (spec.barEnd ? 5 : 0)}" y1="${staffTop}" x2="${endX - (spec.barEnd ? 5 : 0)}" y2="${staffBottom}" stroke="${INK}" stroke-width="${spec.barEnd ? 3.4 : 1.6}"/>`,
  );
  if (spec.barEnd) {
    parts.push(
      `<line x1="${endX}" y1="${staffTop}" x2="${endX}" y2="${staffBottom}" stroke="${INK}" stroke-width="1.2"/>`,
    );
  }

  // 简谱
  if (spec.jianpu) {
    // 连续同一组的减时线：提前算出「带横线」的音符区间
    let runStart = null;
    const underlineRuns = [];
    spec.jianpu.forEach((t, i) => {
      const has = t && typeof t === 'object' && t.under;
      if (has && runStart === null) runStart = i;
      if (runStart !== null && (!has || i === spec.jianpu.length - 1)) {
        underlineRuns.push([runStart, has ? i : i - 1]);
        runStart = null;
      }
    });

    spec.jianpu.forEach((t, i) => {
      const x = cx(i);
      if (t === null) return;
      const n = typeof t === 'object' ? t.n : t;
      parts.push(
        `<text x="${x}" y="${jpTop}" text-anchor="middle" class="jp-note">${esc(n ?? '')}</text>`,
      );
      if (typeof t === 'object' && t.low) {
        parts.push(`<circle cx="${x}" cy="${jpTop + 8}" r="2.2" fill="${INK}"/>`);
      }
    });

    // 减时线：一条横线覆盖一组相邻音符（原图里两个 4 共用一条下横线）
    underlineRuns.forEach(([s, e]) => {
      parts.push(
        `<line x1="${cx(s) - 13}" y1="${jpTop + 9}" x2="${cx(e) + 13}" y2="${jpTop + 9}" stroke="${INK}" stroke-width="2.2"/>`,
      );
    });
  }

  // 歌词
  if (spec.lyrics) {
    spec.lyrics.forEach((t, i) => {
      if (t === null) return;
      parts.push(
        `<text x="${cx(i)}" y="${lyTop}" text-anchor="middle" class="tab-lyric">${esc(t)}</text>`,
      );
    });
  }

  return `<svg class="tab-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(spec.caption ?? '六线谱谱例')}" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/* --------------------------------------------------------------- 房子（反复跳跃记号） */

/**
 * 一号房子：一条横线 + 左上角编号 + 左侧短竖线。
 * @param {{index?: number, label?: string, showNotes?: boolean}} spec
 */
export function voltaSample(spec) {
  const idx = spec.index ?? 1;
  const W = 340;
  const labelH = spec.label ? 30 : 0;
  const top = labelH + 26;
  const H = top + (spec.showNotes ? 96 : 48);

  const x0 = 26;
  const x1 = W - 26;
  const bracketDrop = 22;

  const parts = [];

  if (spec.label) {
    parts.push(
      `<text x="${W / 2}" y="22" text-anchor="middle" class="nt-label">${esc(spec.label)}</text>`,
    );
  }

  // 房子的括线：横线 + 左端下折
  parts.push(
    `<path d="M${x0} ${top + bracketDrop} L${x0} ${top} L${x1} ${top}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  );
  // 编号写在括线内侧（横线下方、竖线右边）
  parts.push(
    `<text x="${x0 + 12}" y="${top + 17}" text-anchor="middle" class="volta-num">${idx}</text>`,
  );

  if (spec.showNotes) {
    const base = top + 66;
    const notes = ['1', '2', '3'];
    notes.forEach((n, i) => {
      parts.push(
        `<text x="${x0 + 54 + i * 40}" y="${base}" text-anchor="middle" class="jp-note">${n}</text>`,
      );
    });
    parts.push(
      `<text x="${x0 + 54 + 140}" y="${base}" text-anchor="middle" class="jp-bar">|</text>`,
    );
  }

  return `<svg class="notation-svg" viewBox="0 0 ${W} ${H}" style="max-width:420px" role="img" aria-label="${esc(spec.label ?? '反复跳跃记号')}：${idx} 号房子" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/**
 * 两段房子对比：1 号房子（第一遍）与 2 号房子（第二遍）。
 */
export function voltaPairSample() {
  const W = 420;
  const rowH = 84;
  const H = 40 + rowH * 2;
  const x0 = 40;
  const x1 = W - 30;

  const parts = [];
  const row = (y, idx, desc, dash) => {
    parts.push(
      `<path d="M${x0} ${y + 22} L${x0} ${y} L${x1} ${y}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"${dash ? ' stroke-dasharray="7 5"' : ''}/>`,
    );
    parts.push(
      `<text x="${x0 + 12}" y="${y + 17}" text-anchor="middle" class="volta-num">${idx}</text>`,
    );
    parts.push(
      `<text x="${x0 + 34}" y="${y + 42}" class="volta-desc">${esc(desc)}</text>`,
    );
  };

  row(40, 1, '第一遍：弹这一段，然后回到反复号');
  row(40 + rowH, 2, '第二遍：跳过 1 号，直接进 2 号', true);

  return `<svg class="notation-svg" viewBox="0 0 ${W} ${H}" style="max-width:${W}px" role="img" aria-label="房子示意：第一遍走 1 号房子，第二遍跳过 1 号直接进 2 号" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

// 装饰音图形：两条细横线 + 一条自下横线延伸、末端不带箭头的细曲线。
// 整个「= + 曲线」图形与装饰音数字 3 同高；主音单独放大。
const GRACE_VB = { x: 392, y: 205, w: 220, h: 230 };
const GRACE_BAR_X1 = 430;
const GRACE_BAR_X2 = 500;
const GRACE_BAR_Y1 = 268;
const GRACE_BAR_Y2 = 294;
const GRACE_LINE_W = 5;

/**
 * 装饰音：细线条的「= + 曲线」为底，等号上方标装饰音、曲线末端标主音。
 * @param {{grace: string, main: string, label?: string}} spec
 */
export function graceNoteSample(spec) {
  const parts = [
    // 两条细横线
    `<line x1="${GRACE_BAR_X1}" y1="${GRACE_BAR_Y1}" x2="${GRACE_BAR_X2}" y2="${GRACE_BAR_Y1}" stroke="${INK}" stroke-width="${GRACE_LINE_W}" stroke-linecap="round"/>`,
    `<line x1="${GRACE_BAR_X1}" y1="${GRACE_BAR_Y2}" x2="${GRACE_BAR_X2}" y2="${GRACE_BAR_Y2}" stroke="${INK}" stroke-width="${GRACE_LINE_W}" stroke-linecap="round"/>`,
    // 曲线：从下横线中部延伸，向右下弯，末端接到主音左侧（无箭头）
    `<path d="M465 ${GRACE_BAR_Y2} C465 330 478 348 506 358" fill="none" stroke="${INK}" stroke-width="${GRACE_LINE_W}" stroke-linecap="round"/>`,
    // 装饰音数字：等号正上方，与图形同量级
    `<text x="${(GRACE_BAR_X1 + GRACE_BAR_X2) / 2}" y="${GRACE_BAR_Y1 - 26}" text-anchor="middle" class="grace-num">${esc(spec.grace)}</text>`,
    // 主音：曲线末端右侧，字号更大
    `<text x="556" y="404" text-anchor="middle" class="grace-main">${esc(spec.main)}</text>`,
  ];

  return `<svg class="notation-svg grace-svg" viewBox="${GRACE_VB.x} ${GRACE_VB.y} ${GRACE_VB.w} ${GRACE_VB.h}" role="img" aria-label="${spec.label ? esc(spec.label) + '：' : ''}装饰音 ${esc(spec.grace)} 快速带过 ${esc(spec.main)}" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/* ---------------------------------------------------------------- 滑音 */

/**
 * 滑音示意：指板上手指从起始品沿弦滑到目标品。
 * @param {{string?: number, fromFret?: number, toFret?: number, notes?: [string,string], label?: string}} spec
 */
export function slideSample(spec) {
  const str = spec.string ?? 2;
  const from = spec.fromFret ?? 1;
  const to = spec.toFret ?? 3;
  const W = 560;
  const labelH = spec.label ? 30 : 0;

  const staffTop = labelH + 34;
  const gap = 15;
  const nFrets = 5;
  const cell = 74;
  const labelW = 44;
  const nutX = labelW + 30;
  const right = nutX + cell * nFrets;
  const H = staffTop + gap * 5 + 56;

  const sy = (s) => staffTop + (s - 1) * gap;
  const fx = (f) => nutX + (f - 0.5) * cell;

  const parts = [];

  if (spec.label) {
    parts.push(
      `<text x="${W / 2}" y="22" text-anchor="middle" class="nt-label">${esc(spec.label)}</text>`,
    );
  }

  // 只画目标弦，突出「在同一根弦上滑」
  parts.push(
    `<line x1="${nutX - 14}" y1="${sy(str)}" x2="${right - 10}" y2="${sy(str)}" stroke="${STROKE}" stroke-width="3"/>`,
  );
  parts.push(
    `<text x="${nutX - 22}" y="${sy(str) + 4}" text-anchor="end" class="fb-string">${str} 弦</text>`,
  );

  // 品丝
  for (let f = 1; f <= nFrets; f++) {
    parts.push(
      `<line x1="${nutX + f * cell}" y1="${sy(str) - gap}" x2="${nutX + f * cell}" y2="${sy(str) + gap}" stroke="${STROKE}" stroke-width="1.2"/>`,
    );
    parts.push(
      `<text x="${fx(f)}" y="${sy(str) + gap + 22}" text-anchor="middle" class="fb-fret">${f} 品</text>`,
    );
  }
  // 琴枕
  parts.push(
    `<rect x="${nutX - 4}" y="${sy(str) - gap}" width="4" height="${gap * 2}" fill="${INK}"/>`,
  );

  const y = sy(str);
  const x1 = fx(from);
  const x2 = fx(to);

  // 滑动轨迹：虚线 + 实心箭头
  parts.push(
    `<line x1="${x1}" y1="${y}" x2="${x2 - 22}" y2="${y}" stroke="${INK}" stroke-width="2.4" stroke-dasharray="7 5" stroke-linecap="round"/>`,
  );
  parts.push(
    `<path d="M${x2 - 26} ${y - 8} L${x2 - 6} ${y} L${x2 - 26} ${y + 8} Z" fill="${INK}"/>`,
  );

  // 起止音
  const [n1, n2] = spec.notes ?? ['3', '5'];
  parts.push(`<circle cx="${x1}" cy="${y}" r="13" fill="${DOT}"/>`);
  parts.push(
    `<text x="${x1}" y="${y + 5}" text-anchor="middle" class="fb-note" fill="${DOT_INK}">${esc(n1)}</text>`,
  );
  parts.push(
    `<circle cx="${x2}" cy="${y}" r="15" fill="${DOT}" stroke="${DOT_INK}" stroke-width="2"/>`,
  );
  parts.push(
    `<text x="${x2}" y="${y + 5}" text-anchor="middle" class="fb-note" fill="${DOT_INK}">${esc(n2)}</text>`,
  );

  // 手指提示
  parts.push(
    `<text x="${x1}" y="${y - 40}" text-anchor="middle" class="fb-finger">按住</text>`,
  );
  parts.push(
    `<text x="${(x1 + x2) / 2}" y="${y - 40}" text-anchor="middle" class="fb-finger">沿弦滑动</text>`,
  );

  return `<svg class="notation-svg slide-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${spec.label ? esc(spec.label) + '：' : ''}滑音，手指从 ${from} 品沿 ${str} 弦滑到 ${to} 品" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/* ------------------------------------------------------- 简谱滑音与装饰音对照 */

/**
 * 简谱上的滑音写法：两个数字之间一条弧线，弧顶标英文 S。
 * @param {{from?: string, to?: string, label?: string}} spec
 */
export function slideNotationSample(spec) {
  const from = spec.from ?? '3';
  const to = spec.to ?? '5';
  const W = 320;
  const labelH = spec.label ? 30 : 0;
  const baseline = labelH + 22 + 54;
  const H = baseline + 40;

  const x1 = W / 2 - 52;
  const x2 = W / 2 + 52;
  const arcY = baseline - 34;

  const parts = [];

  if (spec.label) {
    parts.push(
      `<text x="${W / 2}" y="22" text-anchor="middle" class="nt-label">${esc(spec.label)}</text>`,
    );
  }

  // 滑音：向上开口的弧线，弧顶标英文 S
  parts.push(
    `<path d="M${x1} ${arcY} Q${(x1 + x2) / 2} ${arcY - 26} ${x2} ${arcY}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`,
  );
  parts.push(
    `<text x="${(x1 + x2) / 2}" y="${arcY - 32}" text-anchor="middle" class="slide-mark">S</text>`,
  );

  parts.push(
    `<text x="${x1}" y="${baseline}" text-anchor="middle" class="jp-note">${esc(from)}</text>`,
  );
  parts.push(
    `<text x="${x2}" y="${baseline}" text-anchor="middle" class="jp-note">${esc(to)}</text>`,
  );

  return `<svg class="notation-svg" viewBox="0 0 ${W} ${H}" style="max-width:340px" role="img" aria-label="${spec.label ? esc(spec.label) + '：' : ''}简谱滑音记号 ${from} 滑到 ${to}" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/* ------------------------------------------------------------- 节奏型谱例 */

/**
 * 一拍内的节奏型简谱写法规格：
 *   pattern 为 4 个字符，每个字符是该十六分位置的长度（'4'=十六分，'8'=八分，'-'=延音占位）
 *   例如「前八后十六」= 8 4 4，写成 `1` 带一条横线 + 两个十六分音符带两条横线
 * @param {{name: string, beats: string[], caption?: string, label?: string}} spec
 */
export function rhythmSample(spec) {
  const beats = spec.beats ?? ['1000'];
  const W = 420;
  const labelH = spec.label ? 30 : 0;
  const baseline = labelH + 26 + 42;
  const H = baseline + 44;
  const left = 44;
  const beatW = (W - left * 2) / beats.length;

  const parts = [];

  if (spec.label) {
    parts.push(
      `<text x="${W / 2}" y="22" text-anchor="middle" class="nt-label">${esc(spec.label)}</text>`,
    );
  }

  beats.forEach((bp, bi) => {
    const bx = left + bi * beatW;
    const slots = bp.split('');

    // 小节线（最后一拍后画细线）
    parts.push(
      `<line x1="${bx}" y1="${baseline - 46}" x2="${bx}" y2="${baseline + 16}" stroke="${STROKE}" stroke-width="1.2" opacity="0.5"/>`,
    );

    // 按「时值」推断横线：一个音符若独占 1 个十六分位置 → 两条横线；
    // 若占 2 个位置（后一个位置为 0）→ 一条横线；占 4 个 → 无横线
    const marks = [];
    for (let i = 0; i < slots.length; i++) {
      if (slots[i] !== '1') continue;
      let len = 1;
      while (i + len < slots.length && slots[i + len] === '0') len++;
      // 但如果下一位置也是 1，说明它是十六分音符
      marks.push({ i, len });
    }

    // 每个音符的横线数
    const linesFor = (len) => (len >= 4 ? 0 : len === 2 ? 1 : 2);

    // 拍内图形
    const unit = beatW / 4;
    const beatsWithBeam = [];

    marks.forEach((m, mi) => {
      const x = bx + (m.i + 0.5) * unit;
      const nLines = linesFor(m.len);
      parts.push(
        `<text x="${x}" y="${baseline}" text-anchor="middle" class="jp-note">1</text>`,
      );
      if (nLines > 0) {
        beatsWithBeam.push({ x, nLines, mi });
      }
    });

    // 减时线：本拍内相邻且横线数相同的音符连成一条，不跨拍
    let k = 0;
    while (k < beatsWithBeam.length) {
      let j = k;
      const n = beatsWithBeam[k].nLines;
      while (j + 1 < beatsWithBeam.length && beatsWithBeam[j + 1].nLines === n) j++;
      const x1 = beatsWithBeam[k].x - 14;
      const x2 = beatsWithBeam[j].x + 14;
      for (let l = 0; l < n; l++) {
        const y = baseline + 8 + l * 6;
        parts.push(
          `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`,
        );
      }
      k = j + 1;
    }

    // 拍号标注
    parts.push(
      `<text x="${bx + beatW / 2}" y="${baseline + 38}" text-anchor="middle" class="rhythm-beat">${bi + 1}</text>`,
    );
  });

  // 末尾小节线
  const endX = left + beats.length * beatW;
  parts.push(
    `<line x1="${endX}" y1="${baseline - 46}" x2="${endX}" y2="${baseline + 16}" stroke="${INK}" stroke-width="2.4"/>`,
  );

  return `<svg class="notation-svg rhythm-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(spec.name ?? '节奏型')}：${esc(spec.caption ?? '')}" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

/* --------------------------------------------------------------- 工具函数 */

export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
