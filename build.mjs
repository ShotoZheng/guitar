#!/usr/bin/env node
/**
 * 零依赖静态站点构建：src/ 的内容 + public/ 的静态资源 → dist/
 *
 *   node build.mjs          构建
 *   node build.mjs --serve  构建 + 本地预览（默认 4321 端口）
 *   node build.mjs --watch  构建 + 监听改动 + 本地预览
 */

import { mkdir, writeFile, rm, cp, readFile, readdir, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { extname, join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');
const PUBLIC = join(ROOT, 'public');

const args = process.argv.slice(2);
const want = (f) => args.includes(f);
const PORT = Number(
  (args.find((a) => a.startsWith('--port=')) ?? '').split('=')[1] || 4321,
);

const SITE_URL = process.env.SITE_URL ?? '';

/* ------------------------------------------------------------------ 构建 */

async function build() {
  const t0 = Date.now();

  // 每次都重新 import，--watch 下才能拿到最新内容
  const { allPages } = await import(`./src/pages.js?v=${Date.now()}`);
  const { LESSONS, lessonSlug } = await import(
    `./src/content/lessons.js?v=${Date.now()}`
  );

  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  // 静态资源
  await cp(PUBLIC, DIST, { recursive: true });

  // 页面
  const pages = allPages();
  for (const p of pages) {
    const out = join(DIST, p.path);
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, p.html, 'utf8');
  }

  // sitemap + robots（有 SITE_URL 时才生成绝对地址的 sitemap）
  if (SITE_URL) {
    const base = SITE_URL.replace(/\/$/, '');
    const urls = pages
      .filter((p) => p.path !== '404.html')
      .map((p) => `  <url><loc>${base}/${p.path}</loc></url>`)
      .join('\n');
    await writeFile(
      join(DIST, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      'utf8',
    );
    await writeFile(
      join(DIST, 'robots.txt'),
      `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`,
      'utf8',
    );
  }

  // GitHub Pages 不需要 Jekyll 处理
  await writeFile(join(DIST, '.nojekyll'), '', 'utf8');

  // 简单自检：所有站内链接和图片是否存在
  const problems = await checkLinks(pages);

  const ms = Date.now() - t0;
  console.log(
    `✓ 构建完成：${pages.length} 个页面（${LESSONS.length} 节课）→ dist/  ${ms}ms`,
  );
  if (problems.length) {
    console.warn('\n⚠ 发现以下问题：');
    for (const p of problems) console.warn('  - ' + p);
    process.exitCode = 1;
  }
  return { pages, lessonSlug };
}

/* -------------------------------------------------------------- 链接自检 */

async function listFiles(dir, prefix = '') {
  const out = new Set();
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${e.name}` : e.name;
    if (e.isDirectory()) {
      for (const f of await listFiles(join(dir, e.name), rel)) out.add(f);
    } else {
      out.add(rel);
    }
  }
  return out;
}

async function checkLinks(pages) {
  const files = await listFiles(DIST);
  const problems = [];

  for (const p of pages) {
    const html = p.html;
    const dir = dirname(p.path) === '.' ? '' : dirname(p.path);
    const refs = [
      ...html.matchAll(/(?:href|src)="([^"]+)"/g),
    ].map((m) => m[1]);

    for (const ref of refs) {
      if (/^(https?:|mailto:|#|data:)/.test(ref)) continue;
      const [pathPart, hash] = ref.split('#');
      if (!pathPart) continue;
      const target = relative(DIST, resolve(DIST, dir, pathPart));
      if (!files.has(target)) {
        problems.push(`${p.path} → 失效引用 ${ref}`);
        continue;
      }
      // 同页锚点校验
      if (hash && target === p.path && !html.includes(`id="${hash}"`)) {
        problems.push(`${p.path} → 锚点不存在 #${hash}`);
      }
    }
  }
  return problems;
}

/* ------------------------------------------------------------ 本地预览 */

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

function serve() {
  const server = createServer(async (req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const file = resolve(DIST, '.' + p);
    if (!file.startsWith(DIST)) {
      res.writeHead(403).end('forbidden');
      return;
    }
    try {
      const s = await stat(file);
      if (!s.isFile()) throw new Error('not a file');
      res.writeHead(200, {
        'content-type': MIME[extname(file)] ?? 'application/octet-stream',
        'cache-control': 'no-store',
      });
      createReadStream(file).pipe(res);
    } catch {
      const nf = join(DIST, '404.html');
      try {
        const body = await readFile(nf);
        res.writeHead(404, { 'content-type': MIME['.html'] }).end(body);
      } catch {
        res.writeHead(404).end('not found');
      }
    }
  });
  server.listen(PORT, () => {
    console.log(`→ 预览： http://localhost:${PORT}/`);
  });
}

/* ------------------------------------------------------------- 监听改动 */

async function watch() {
  const { watch: fsWatch } = await import('node:fs');
  let t = null;
  for (const dir of ['src', 'public']) {
    fsWatch(join(ROOT, dir), { recursive: true }, () => {
      clearTimeout(t);
      t = setTimeout(() => {
        build().catch((e) => console.error('构建失败：', e.message));
      }, 80);
    });
  }
  console.log('→ 正在监听 src/ 与 public/ 的改动…');
}

/* ----------------------------------------------------------------- main */

await build();
if (want('--watch')) {
  await watch();
  serve();
} else if (want('--serve')) {
  serve();
}
