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
  ({ chromium } = await import('/Users/baoxiehao/Workspace/.tools/browser/node_modules/playwright/index.mjs'));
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
// 排除 collection：public/ 下的重定向壳（meta refresh 0s 跳线上），扫它会打断本地导航造成连锁失败（2026-12-23 实锤）
const blogSlugs = (await fs.readdir(path.join(DIST, 'blog'), { withFileTypes: true }))
  .filter((d) => d.isDirectory() && d.name !== 'collection')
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
      // 竖排检测（2026-12-15 naval 四问表/mle 变体表两次实锤）：窄列与长句列混排时 auto layout
      // 按比例挤压，短词列被压到一字一行。信号=单元格渲染宽 <40px、多行高、内容 ≥2 字符。
      // 页面级溢出抓不到它（容器内行为），必须逐格查
      let squished = 0;
      for (const t of tables) {
        for (const c of t.querySelectorAll('th,td')) {
          const r = c.getBoundingClientRect();
          const fs = parseFloat(getComputedStyle(c).fontSize) || 16;
          if (r.width < 40 && r.height > fs * 2.2 && c.textContent.trim().length >= 2) squished++;
        }
      }
      return {
        scrollW: doc.scrollWidth,
        // wrapper 内的表被 .table-scroll 裁剪横滑（2026-12-15 起管道表格全走 wrapper），
        // 表格元素超视口是期望行为，页面级溢出由 scrollW 兜底抓；无 wrapper 的表（组件模板）
        // 仍按原口径——右缘超视口即破版
        tableOverflow: tables.some(
          (t) => !t.closest('.table-scroll') && t.getBoundingClientRect().right > doc.clientWidth + 1
        ),
        squished,
      };
    }, VIEW_W);
  } catch (e) {
    failures.push(`${p} — 页面加载/求值失败: ${e.message.split('\n')[0]}`);
    done++;
    continue;
  }
  const bad = r.scrollW > VIEW_W || r.tableOverflow || r.squished > 0;
  if (bad)
    failures.push(
      `${p} — scrollWidth=${r.scrollW} tableOverflow=${r.tableOverflow} 竖排格=${r.squished}`
    );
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
