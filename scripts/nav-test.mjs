// 导航链路自动化测试（2026-12-13）：「哪里去哪里回 + 回哪像哪」全链路回归。
// 自起静态服务器伺服 dist/（零依赖 node:http），Playwright 无头跑断言；
// 跑法：npm run test:nav（先 build 再测）。退出码 0 = 全过，1 = 有失败。
// 覆盖：首页/文章页 → 合集页的三条入口返回指向、地址栏清参、三条链路的滚动位置还原。
import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');

// playwright 优先取本项目，装不上时借用 cat-chores 的（本机惯例，见全局纪律）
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
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.json': 'application/json',
  '.txt': 'text/plain',
};

const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const safe = path.normalize(pathname).replace(/^\.\.+/, '');
    // 先按字面路径找（_astro/*.js、图片、字体），目录式 URL 再退 index.html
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

const results = [];
const ok = (name, cond, detail = '') => results.push({ name, pass: Boolean(cond), detail });

// 滚动还原带三次校正（rAF/load/兜底定时），等足校正窗口再读数
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const scrollY = (page) => page.evaluate(() => Math.round(window.scrollY));
const near = (a, b, tol = 150) => Math.abs(a - b) <= tol;
// DOM 程序化点击（不用 page.click：它会自动滚到元素处，污染要记的滚动位置）
const domClick = (page, sel) => page.evaluate((s) => document.querySelector(s).click(), sel);
// 拦截式点击：挂在 document 冒泡阶段——目标锚点上的改写监听器（bubble）先跑完，这里才读到
// 改写后的 href；preventDefault 挡住导航。合集页会 replaceState 清掉 ?from=，导航后断言
// page.url() 测不到带参瞬间，只能在点击瞬间读。
// 坑（2026-12-13 实测）：不能用 capture:true 挂在锚点上——Chrome 里 target 阶段 capture
// 监听器先于 bubble 监听器触发，会读到改写前的 href，误判成「监听器没挂上」。
const clickRewrittenHref = (page, sel) =>
  page.evaluate((s) => {
    let seen = null;
    const onDoc = (e) => {
      const a = e.target.closest('a');
      if (a?.matches(s)) seen = a.getAttribute('href');
      e.preventDefault();
    };
    document.addEventListener('click', onDoc);
    document.querySelector(s).click();
    document.removeEventListener('click', onDoc);
    return seen;
  }, sel);

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
try {
  // —— zh：首页 → 合集 → 返回首页 ——
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, 1200));
  await wait(300);
  const homeY = await scrollY(page);
  const rewritten = await clickRewrittenHref(page, 'a[href^="/blog/collection/"]');
  ok('zh 首页合集卡点击带 from=home', Boolean(rewritten?.includes('from=home')), rewritten);
  await domClick(page, 'a[href^="/blog/collection/"]'); // 真实导航进合集页（href 已被改写）
  await wait(200);
  ok('zh 合集页返回指向首页', (await page.getAttribute('a[data-backlink]', 'href')) === '/', `href=${await page.getAttribute('a[data-backlink]', 'href')}`);
  ok('zh 地址栏参数已清', !page.url().includes('from='), page.url());
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(base + '/');
  await wait(900);
  const homeBackY = await scrollY(page);
  ok('zh 首页滚动位置还原', near(homeBackY, homeY), `离开 ${homeY} → 回来 ${homeBackY}`);

  // —— zh：合集→文章→返回合集——二次进合集返回仍指首页（来源经 sessionStorage 续上）——
  await page.goto(base + '/blog/collection/mle/?from=home', { waitUntil: 'networkidle' });
  await domClick(page, 'a[href*="from=collection/"]');
  await page.waitForURL(/from=collection/);
  await wait(200);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(/collection\/mle/);
  await wait(200);
  ok('zh 二次进合集返回仍指首页', (await page.getAttribute('a[data-backlink]', 'href')) === '/', `href=${await page.getAttribute('a[data-backlink]', 'href')}`);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(base + '/');
  ok('zh 二次返回落回首页', page.url() === base + '/', page.url());

  // —— zh：文章 → 合集 → 返回文章 ——
  await page.goto(base + '/blog/paper-plane/', { waitUntil: 'networkidle' });
  const collHref = await page.getAttribute('a[href*="/blog/collection/"]', 'href');
  ok('zh 收录于合集链接带 from=post/<id>', /from=post\/paper-plane/.test(collHref), collHref);
  await page.evaluate(() => window.scrollTo(0, 2000));
  await wait(300);
  const postY = await scrollY(page);
  await domClick(page, 'a[href*="from=post/"]');
  await page.waitForURL(/collection\/builds/);
  await wait(200);
  ok('zh 合集页返回指向来源文章', (await page.getAttribute('a[data-backlink]', 'href')) === '/blog/paper-plane/?from=collection/builds', `href=${await page.getAttribute('a[data-backlink]', 'href')} title=${await page.getAttribute('a[data-backlink]', 'title')}`);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(base + '/blog/paper-plane/');
  await wait(900);
  const postBackY = await scrollY(page);
  ok('zh 文章滚动位置还原', near(postBackY, postY), `离开 ${postY} → 回来 ${postBackY}`);

  // —— zh：合集 → 文章 → 返回合集（2026-12-11 既有机制，一并锁住）——
  await page.goto(base + '/blog/collection/builds/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, 1500));
  await wait(300);
  const collY = await scrollY(page);
  await domClick(page, 'a[href*="from=collection/"]');
  await page.waitForURL(/\/blog\/.+\/\?from=collection/);
  await wait(300);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(/collection\/builds/);
  await wait(900);
  ok('zh 合集滚动位置还原（合集→文章→返回）', near(await scrollY(page), collY), `离开 ${collY} → 回来 ${await scrollY(page)}`);

  // —— zh：博客页入口（from=blog）只存来源不重写；二次返回仍指合集列表 ——
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/blog/collection/mle/?from=blog', { waitUntil: 'domcontentloaded' });
  ok('zh blog 入口不改写返回', (await page.getAttribute('a[data-backlink]', 'href')) === '/blog/?view=collections', `href=${await page.getAttribute('a[data-backlink]', 'href')}`);
  await domClick(page, 'a[href*="from=collection/"]');
  await page.waitForURL(/from=collection/);
  await wait(200);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(/collection\/mle/);
  await wait(200);
  ok('zh blog 入口二次返回仍指合集列表', (await page.getAttribute('a[data-backlink]', 'href')) === '/blog/?view=collections', `href=${await page.getAttribute('a[data-backlink]', 'href')}`);

  // —— zh：默认（无参进入）返回合集不变 ——
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/blog/collection/mle/', { waitUntil: 'domcontentloaded' });
  ok('zh 默认返回合集不变', (await page.getAttribute('a[data-backlink]', 'href')) === '/blog/?view=collections', `href=${await page.getAttribute('a[data-backlink]', 'href')}`);

  // —— en：同链路抽测 ——
  await page.goto(base + '/en/', { waitUntil: 'networkidle' });
  const enRewritten = await clickRewrittenHref(page, 'a[href^="/en/blog/collection/"]');
  ok('en 首页合集卡点击带 from=home', Boolean(enRewritten?.includes('from=home')), enRewritten);
  await domClick(page, 'a[href^="/en/blog/collection/"]');
  await wait(200);
  const enBack = await page.getAttribute('a[data-backlink]', 'title');
  ok('en 合集页返回指向 /en/', (await page.getAttribute('a[data-backlink]', 'href')) === '/en/' && enBack === 'Back to home', `href=${await page.getAttribute('a[data-backlink]', 'href')} title=${enBack}`);

  await page.goto(base + '/en/blog/paper-plane/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, 2000));
  await wait(300);
  const enPostY = await scrollY(page);
  await domClick(page, 'a[href*="from=post/"]');
  await page.waitForURL(/collection\/builds/);
  await wait(200);
  ok('en 合集页返回指向来源文章', (await page.getAttribute('a[data-backlink]', 'href')) === '/en/blog/paper-plane/?from=collection/builds', `href=${await page.getAttribute('a[data-backlink]', 'href')}`);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(base + '/en/blog/paper-plane/');
  await wait(900);
  ok('en 文章滚动位置还原', near(await scrollY(page), enPostY), `离开 ${enPostY} → 回来 ${await scrollY(page)}`);

  // —— en：二次进合集返回仍指 /en/（来源持久化）——
  await page.goto(base + '/en/blog/collection/mle/?from=home', { waitUntil: 'networkidle' });
  await domClick(page, 'a[href*="from=collection/"]');
  await page.waitForURL(/from=collection/);
  await wait(200);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(/\/en\/blog\/collection\/mle/);
  await wait(200);
  ok('en 二次进合集返回仍指 /en/', (await page.getAttribute('a[data-backlink]', 'href')) === '/en/', `href=${await page.getAttribute('a[data-backlink]', 'href')}`);
} catch (e) {
  results.push({ name: 'UNEXPECTED ERROR', pass: false, detail: e.message });
}
await browser.close();
cleanup();

for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.name}${r.pass ? '' : ' | ' + r.detail}`);
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} passed${failed.length ? ` — ${failed.length} FAILED` : ''}`);
process.exit(failed.length ? 1 : 0);
