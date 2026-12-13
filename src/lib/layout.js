import { esc } from './diagram.js';

export const SITE = {
  title: '吉他入门笔记',
  tagline: '十六节课，从持琴姿势到和弦伴奏',
  description:
    '一份从零开始的古典/民谣吉他入门学习笔记：持琴姿势、右手靠弦与勾弦、简谱与基本乐理、三段音阶与 C 大调 Mi 指型、九个常用和弦指法图，以及节奏记号速查、内置节拍器和 16 步鼓机。',
};

const NAV = [
  { href: 'index.html', label: '首页' },
  { href: 'lessons.html', label: '课程' },
  { href: 'chords.html', label: '和弦' },
  { href: 'scales.html', label: '音阶' },
  { href: 'theory.html', label: '乐理速查' },
  { href: 'metronome.html', label: '节拍器' },
  { href: 'drummachine.html', label: '鼓机' },
  { href: 'tuner.html', label: '调音器' },
];

/**
 * @param {object} o
 * @param {string} o.title      页面标题（不含站名）
 * @param {string} o.body       主体 HTML
 * @param {number} [o.depth]    相对根目录的层级，用于算相对路径
 * @param {string} [o.active]   当前导航项 href
 * @param {string} [o.description]
 * @param {string} [o.bodyClass]
 * @param {string[]} [o.scripts] 额外脚本（相对 base）
 */
export function page(o) {
  const depth = o.depth ?? 0;
  const base = '../'.repeat(depth);
  const nav = NAV.map((n) => {
    const on = n.href === o.active;
    return `<a href="${base}${n.href}"${on ? ' aria-current="page"' : ''}>${n.label}</a>`;
  }).join('');

  const scripts = (o.scripts ?? [])
    .map((s) => `<script src="${base}${s}" defer></script>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="zh-CN" data-theme="auto">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)} · ${esc(SITE.title)}</title>
<meta name="description" content="${esc(o.description ?? SITE.description)}">
<meta name="color-scheme" content="light dark">
<meta property="og:title" content="${esc(o.title)} · ${esc(SITE.title)}">
<meta property="og:description" content="${esc(o.description ?? SITE.description)}">
<meta property="og:type" content="article">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${base}style.css">
<script>
// 尽早应用主题，避免闪白
try {
  var t = localStorage.getItem('guitar-theme');
  if (t) document.documentElement.dataset.theme = t;
} catch (e) {}
</script>
</head>
<body class="${o.bodyClass ?? ''}">
<a class="skip-link" href="#main">跳到正文</a>

<header class="site-header">
  <div class="shell header-inner">
    <a class="brand" href="${base}index.html">
      <span class="brand-mark" aria-hidden="true">🎸</span>
      <span class="brand-text">
        <strong>${esc(SITE.title)}</strong>
        <small>${esc(SITE.tagline)}</small>
      </span>
    </a>
    <nav class="site-nav" aria-label="主导航">${nav}</nav>
    <div class="header-actions">
      <button class="icon-btn" id="theme-toggle" type="button" aria-label="切换深色/浅色主题" title="切换主题">
        <span class="theme-icon-light" aria-hidden="true">☀️</span>
        <span class="theme-icon-dark" aria-hidden="true">🌙</span>
      </button>
      <button class="icon-btn nav-toggle" id="nav-toggle" type="button" aria-label="展开导航菜单" aria-expanded="false">☰</button>
    </div>
  </div>
  <nav class="mobile-nav" id="mobile-nav" aria-label="移动端导航" hidden>${nav}</nav>
</header>

<main id="main">
${o.body}
</main>

<footer class="site-footer">
  <div class="shell">
    <p>${esc(SITE.title)} · 内容整理自个人吉他课学习笔记</p>
    <p class="dim">和弦图与指板图由代码生成为 SVG，谱例为原笔记插图。</p>
  </div>
</footer>

<script src="${base}app.js" defer></script>
${scripts}
</body>
</html>
`;
}
