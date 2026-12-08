// 构建后 SEO 长度闸门：标题 ≤ 65 字符、描述 ≤ 160 字符，超限直接让构建失败。
// 描述侧 BaseHead 已统一截断到 158；这里再扫一遍产物，防止绕过布局的页面重新变长。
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
