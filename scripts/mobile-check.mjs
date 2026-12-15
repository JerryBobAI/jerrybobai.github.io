// 手机端适配检查（2026-12-15）：375×667（iPhone SE 逻辑宽）视口扫横向溢出——
// 发文前的手机端回归层，补齐「验证全桌面视角」的缺口（波形断口/表格挤压都是真机踩雷后才发现的病）。
// 断言：① document.scrollWidth ≤ 375（页面无横向溢出）；② prose 表格右缘不超容器
// （typography 表格挤压病，global.css 已 block 化兜底，此断言防回归）。
// 覆盖：全站骨架页 + dist/blog 全部文章。跑法：npm run test:mobile（先 build 再测）。
// 截图落 /tmp/mobile-check/（自检图不 open，全局纪律）。
import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const VIEW_W = 375;

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  ({ chromium } = await import('/Users/baoxiehao/Workspace/Creation/cat-chores/node_modules/playwright/index.mjs'));
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.json': 'application/json',
};

const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const safe = path.normalize(pathname).replace(/^\.\.+/, '');
    const candidates = [path.join(DIST, safe), path.join(DIST, safe, 'index.html')];
    let body, ext = '.html';
    for (const file of candidates) {
      try {
        body = await fs.readFile(file);
        ext = path.extname(file).toLowerCase();
        break;
      } catch {}
    }
    if (!body) throw new Error('not found');
    res.writeHead(200, { 'content-type': MIME[ext] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});
const cleanup = () => {
  try { server.close(); } catch {}
};
process.on('exit', cleanup);
process.on('SIGINT', () => process.exit(130));
process.on('SIGTERM', () => process.exit(143));

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

// 文章清单 = dist/blog 目录；骨架页手工列
const blogSlugs = (await fs.readdir(path.join(DIST, 'blog'), { withFileTypes: true }))
  .filter((d) => d.isDirectory())
  .map((d) => `/blog/${d.name}/`);
const framePages = ['/', '/blog/', '/about/', '/projects/', '/log/'];
const pages = [...framePages, ...blogSlugs];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: VIEW_W, height: 667 } });
// GoatCounter async 脚本网络不通会挂死 load——只用 domcontentloaded（2026-12-15 实锤）

const shotDir = '/tmp/mobile-check';
await fs.mkdir(shotDir, { recursive: true });

const failures = [];
let done = 0;
for (const p of pages) {
  let r;
  try {
    await page.goto(base + p, { waitUntil: 'domcontentloaded', timeout: 15000 });
    r = await page.evaluate((vw) => {
      const doc = document.documentElement;
      const tables = [...document.querySelectorAll('.prose table')];
      return {
        scrollW: doc.scrollWidth,
        tableOverflow: tables.some((t) => t.getBoundingClientRect().right > doc.clientWidth + 1),
      };
    }, VIEW_W);
  } catch (e) {
    failures.push(`${p} — 页面加载/求值失败: ${e.message.split('\n')[0]}`);
    done++;
    continue;
  }
  const bad = r.scrollW > VIEW_W || r.tableOverflow;
  if (bad) failures.push(`${p} — scrollWidth=${r.scrollW} tableOverflow=${r.tableOverflow}`);
  done++;
  if (done % 20 === 0) console.log(`  …${done}/${pages.length}`);
}

// 关键页截图（骨架 3 页 + 首篇含表格文章），供目检
const shots = ['/', '/blog/', blogSlugs.find((p) => !p.includes('hands-on-mle')) ?? blogSlugs[0]];
for (const p of shots) {
  await page.goto(base + p, { waitUntil: 'domcontentloaded', timeout: 15000 });
  const file = path.join(shotDir, (p === '/' ? 'home' : p.replaceAll('/', '_').slice(1, -1)) + '.png');
  await page.screenshot({ path: file, fullPage: false });
}

await browser.close();
cleanup();

console.log(`\n手机端检查（${VIEW_W}px × ${pages.length} 页）：${failures.length === 0 ? '✓ 全部通过' : '✗ ' + failures.length + ' 页失败'}`);
for (const f of failures) console.log('  ✗ ' + f);
console.log(`截图（目选用，不自动打开）：${shots.map((p) => path.join(shotDir, (p === '/' ? 'home' : p.replaceAll('/', '_').slice(1, -1)) + '.png')).join(' ')}`);
process.exit(failures.length === 0 ? 0 : 1);
