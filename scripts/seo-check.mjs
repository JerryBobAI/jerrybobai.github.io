// 构建后 SEO 长度闸门：标题 ≤ 65 字符、描述 ≤ 160 字符，超限直接让构建失败。
// BaseHead 不做截断——本脚本是长度控制的唯一强制层，防止超长页面混进产物（2026-12-11 修正旧注释）。
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const TITLE_MAX = 65;
const DESC_MAX = 160;
const ROOT = 'dist';

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

const pages = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html')) pages.push(p);
  }
})(ROOT);

const problems = [];
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const head = html.slice(0, html.indexOf('</head>') + 7);
  const title = decode((head.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ?? [])[1] ?? '').trim();
  const desc = decode(
    (head.match(/<meta name="description" content="([^"]*)"/) ?? [])[1] ?? '',
  ).trim();
  const url = file.replace(/^dist/, '').replace(/index\.html$/, '');

  if (title.length > TITLE_MAX) {
    problems.push(`标题 ${title.length}/${TITLE_MAX} 字符 ← ${url}\n      ${title}`);
  }
  if (desc.length > DESC_MAX) {
    problems.push(`描述 ${desc.length}/${DESC_MAX} 字符 ← ${url}\n      ${desc.slice(0, 80)}…`);
  }
}

if (problems.length) {
  console.error(`✗ SEO 长度检查未通过（${problems.length} 处）：\n`);
  for (const p of problems) console.error(`  - ${p}\n`);
  process.exit(1);
}
console.log(`✓ SEO 长度检查通过（${pages.length} 页）`);

// 静态 HTML 与 Astro 路由共用同一份最终地图。防止设置页和已下线归档回流。
const maps = readdirSync(ROOT).filter(name => /^sitemap-\d+\.xml$/.test(name));
if (!maps.length) throw new Error('缺少站点地图');
for (const map of maps) {
  const xml = readFileSync(join(ROOT, map), 'utf8');
  for (const [, loc] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const path = decodeURIComponent(new URL(loc).pathname);
    const file = join(ROOT, path, path.endsWith('/') ? 'index.html' : '');
    if (path.startsWith('/docs/') || /<meta\b(?=[^>]*name=["']robots["'])[^>]*noindex/i.test(readFileSync(file, 'utf8'))) {
      throw new Error('不可索引的地图网址 ' + path);
    }
  }
}
if (pages.some(p => p.startsWith('dist/docs/'))) throw new Error('旧文章归档仍在构建产物中');
