// 导航链路自动化测试（2026-12-13）：「哪里去哪里回 + 回哪像哪」全链路回归。
// 自起静态服务器伺服 dist/（零依赖 node:http），Playwright 无头跑断言；
// 跑法：npm run test:nav（先 build 再测）。退出码 0 = 全过，1 = 有失败。
// 覆盖：首页→文章/合集、博客列表三视图（文章/合集/标签）、/tags/ 标签页、
// 合集页来源语义（覆写/刷新保留/未知来源/post 来源二次返回）、站内文章间跳转的
// 来源传播、地址栏清参、各链路的滚动位置还原；zh 全量 + en 抽测。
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
// 返回 icon 的 href+title 一次读齐（断言「指回哪」都走它）
const backInfo = (page) =>
  page.evaluate(() => {
    const a = document.querySelector('a[data-backlink]');
    return { href: a?.getAttribute('href') ?? null, title: a?.getAttribute('title') ?? null };
  });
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
const context = await browser.newContext();
// 中和首页首访语言协商（2026-12-16 补）：无头浏览器默认 en-US，落 / 会被协商脚本弹去 /en/，
// zh 断言全空转（44c8079 之后 test:nav 首项即挂）。套件不测协商本身，落点必须与 goto 严格一致——
// init script 每次导航都重新种 jerrybob-lang，测试里的 localStorage.clear() 不会让它失效。
await context.addInitScript(() => {
  try { localStorage.setItem('jerrybob-lang', 'zh'); } catch {}
});
// 外部资源（GoatCounter 统计脚本等）一律掐断：外网抖动会拖住 load 事件造成假超时（2026-12-13 实锤）
await context.route(/^(?!http:\/\/127\.0\.0\.1)/, (route) => route.abort());
const page = await context.newPage();
try {
  // —— zh：首页 → 文章 → 返回首页（文章卡与合集卡同规；顺带锁文章页地址栏清参）——
  await page.goto(base + '/', { waitUntil: 'networkidle' }); // 全新 context 存储本就是空的
  await page.evaluate(() => window.scrollTo(0, 1100));
  await wait(300);
  const homePostY = await scrollY(page);
  const postRewritten = await clickRewrittenHref(page, 'a.item-link[href^="/blog/"]');
  ok('zh 首页文章卡点击带 from=home', Boolean(postRewritten?.includes('from=home')), postRewritten);
  await domClick(page, 'a.item-link[href^="/blog/"]');
  await page.waitForURL(/\/blog\/.+\//);
  await wait(300);
  const zhPostBack = await backInfo(page);
  ok(
    'zh 文章页返回指向首页',
    zhPostBack.href === '/' && zhPostBack.title === '返回首页',
    `href=${zhPostBack.href} title=${zhPostBack.title}`,
  );
  ok('zh 文章页地址栏参数已清', !page.url().includes('from='), page.url());
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(base + '/');
  await wait(900);
  ok('zh 首页滚动位置还原（文章链路）', near(await scrollY(page), homePostY), `离开 ${homePostY} → 回来 ${await scrollY(page)}`);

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

  // —— zh：合集页来源语义——新参数覆写、刷新保留（sessionStorage）、未知来源 ——
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/blog/collection/mle/?from=home', { waitUntil: 'domcontentloaded' });
  const f1 = await backInfo(page);
  ok('zh 合集首次带参指向首页', f1.href === '/' && f1.title === '返回首页', `href=${f1.href} title=${f1.title}`);
  await page.goto(base + '/blog/collection/mle/?from=post/hands-on-mle-01', { waitUntil: 'domcontentloaded' });
  const f2 = await backInfo(page);
  ok(
    'zh 合集来源被新参数覆写',
    f2.href === '/blog/hands-on-mle-01/?from=collection/mle' && f2.title === '返回文章',
    `href=${f2.href} title=${f2.title}`,
  );
  // 此时地址栏已被 replaceState 清参——reload 后来源只能靠 sessionStorage 续命
  await page.reload({ waitUntil: 'domcontentloaded' });
  const f3 = await backInfo(page);
  ok('zh 合集刷新后来源保留（sessionStorage）', f3.href === '/blog/hands-on-mle-01/?from=collection/mle', `href=${f3.href}`);
  await page.goto(base + '/blog/collection/mle/?from=bogus', { waitUntil: 'domcontentloaded' });
  const f4 = await backInfo(page);
  ok('zh 未知来源保持默认返回合集', f4.href === '/blog/?view=collections', `href=${f4.href}`);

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

  // —— zh：文章A → 合集 → 文章B → 返回合集（无参）→ back 仍指文章A（post 来源经 sessionStorage 续上）——
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/blog/collection/builds/?from=post/paper-plane', { waitUntil: 'domcontentloaded' });
  const g1 = await backInfo(page);
  ok('zh 合集 post 来源返回指向文章A', g1.href === '/blog/paper-plane/?from=collection/builds', `href=${g1.href}`);
  await domClick(page, 'a[href*="from=collection/"]');
  await page.waitForURL(/from=collection/);
  await wait(200);
  const g2 = await backInfo(page);
  ok('zh 中间文章返回仍指合集', g2.href === '/blog/collection/builds/' && g2.title === '返回合集', `href=${g2.href} title=${g2.title}`);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(/collection\/builds/);
  await wait(200);
  const g3 = await backInfo(page);
  ok('zh post 来源二次返回仍指原文章', g3.href === '/blog/paper-plane/?from=collection/builds', `href=${g3.href}`);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(/paper-plane/);
  await wait(200);
  const g4 = await backInfo(page);
  ok('zh 往复后文章A返回仍指合集', g4.href === '/blog/collection/builds/', `href=${g4.href}`);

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

  // —— zh：站内文章间跳转传播来源（系列导航/时间线/相关文章带上 ?from=）——
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/blog/paper-plane/?from=home', { waitUntil: 'domcontentloaded' });
  const s1 = await page.getAttribute('nav[aria-label="系列导航"] a', 'href');
  ok('zh from=home 的系列链接带来源', Boolean(s1?.includes('?from=home')), s1);
  await page.goto(base + '/blog/paper-plane/?from=collection/builds', { waitUntil: 'domcontentloaded' });
  const s2 = await page.getAttribute('nav[aria-label="系列导航"] a', 'href');
  ok(
    'zh from=collection 的系列链接带来源',
    /\/blog\/[^/]+\/\?from=collection\/builds$/.test(s2 ?? '') && !s2.includes('/paper-plane/'),
    s2,
  );
  await page.evaluate(() => document.querySelector('nav[aria-label="系列导航"] a').click());
  await page.waitForURL(/from=collection\/builds/);
  await wait(300);
  const s3 = await backInfo(page);
  ok('zh 跳转到下一篇后返回仍指合集', s3.href === '/blog/collection/builds/' && s3.title === '返回合集', `href=${s3.href} title=${s3.title}`);

  // —— zh：博客列表文章视图 → 文章 → 返回，列表滚动位置还原（2026-12-13 补的缺口）——
  await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  await page.goto(base + '/blog/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, 1300));
  await wait(300);
  const listViewY = await scrollY(page);
  await domClick(page, '#view-posts a[href^="/blog/"]:not([href*="view="])');
  await page.waitForURL(/\/blog\/.+\//);
  await wait(200);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(base + '/blog/');
  await wait(900);
  ok('zh 博客列表滚动位置还原（文章视图）', near(await scrollY(page), listViewY), `离开 ${listViewY} → 回来 ${await scrollY(page)}`);

  // —— zh：文章视图分页（2026-12-16）——翻页写 ?page=；翻页后点文章返回，页码+滚动一起还原，
  // 且落地 URL 保持无参（还原路径不写 URL，滚动记忆 key 才能对上返回链接）——
  await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  await page.goto(base + '/blog/', { waitUntil: 'networkidle' });
  await domClick(page, '#posts-next');
  await wait(500);
  const flipSearch = await page.evaluate(() => location.search);
  const flipInfo = await page.textContent('#posts-info');
  ok('zh 文章视图翻页写 ?page= 与页码文本', flipSearch === '?page=2' && /^第 2 \/ \d+ 页$/.test(flipInfo ?? ''), `search=${flipSearch} info=${flipInfo}`);
  await page.evaluate(() => window.scrollTo(0, 1300));
  await wait(300);
  const pagedViewY = await scrollY(page);
  await domClick(page, '#view-posts a[href^="/blog/"]:not([href*="view="])');
  await page.waitForURL(/\/blog\/.+\//);
  await wait(200);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(base + '/blog/');
  await wait(900);
  const pagedBackInfo = await page.textContent('#posts-info');
  const pagedBackSearch = await page.evaluate(() => location.search);
  ok('zh 翻页后返回页码还原且 URL 无参', /第 2 \/ \d+ 页/.test(pagedBackInfo ?? '') && pagedBackSearch === '', `info=${pagedBackInfo} search=${pagedBackSearch}`);
  ok('zh 翻页后返回滚动位置还原', near(await scrollY(page), pagedViewY), `离开 ${pagedViewY} → 回来 ${await scrollY(page)}`);

  // —— zh：?page= 越界收敛——?page=999 落地钳到末页并把 URL 改写成合法页码 ——
  await page.goto(base + '/blog/?page=999', { waitUntil: 'networkidle' });
  const clampSearch = await page.evaluate(() => location.search);
  const clampInfo = await page.textContent('#posts-info');
  const clampMatch = /^第 (\d+) \/ (\d+) 页$/.exec(clampInfo ?? '');
  ok('zh ?page=999 收敛到末页并改写 URL', Boolean(clampMatch) && clampSearch === `?page=${clampMatch?.[1]}` && clampMatch?.[1] === clampMatch?.[2], `search=${clampSearch} info=${clampInfo}`);
  const lastBtnState = await page.evaluate(() => ({
    next: document.getElementById('posts-next').disabled,
    last: document.getElementById('posts-last').disabled,
    prev: document.getElementById('posts-prev').disabled,
  }));
  ok('zh 末页 ›/» 禁用 ‹ 可用', lastBtnState.next && lastBtnState.last && !lastBtnState.prev, JSON.stringify(lastBtnState));
  await domClick(page, '#posts-first');
  await wait(300);
  const firstInfo = await page.textContent('#posts-info');
  const firstSearch = await page.evaluate(() => location.search);
  const firstBtnState = await page.evaluate(() => ({
    first: document.getElementById('posts-first').disabled,
    prev: document.getElementById('posts-prev').disabled,
  }));
  ok('zh « 回第一页且 ‹/« 禁用、URL 无参', /^第 1 \/ \d+ 页$/.test(firstInfo ?? '') && firstBtnState.first && firstBtnState.prev && firstSearch === '', `info=${firstInfo} state=${JSON.stringify(firstBtnState)} search=${firstSearch}`);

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

  // —— zh：文章页默认返回 / tags-view 返回链接 ——
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/blog/paper-plane/', { waitUntil: 'domcontentloaded' });
  const c1 = await backInfo(page);
  ok('zh 文章页默认返回文章列表', c1.href === '/blog/' && c1.title === '返回文章列表', `href=${c1.href} title=${c1.title}`);
  const encTag = encodeURIComponent('深夜写作');
  await page.goto(base + `/blog/paper-plane/?from=tags-view/${encTag}/2`, { waitUntil: 'domcontentloaded' });
  const c2 = await backInfo(page);
  // URLSearchParams.get 会把编码 tag 解码回中文，拼进 href 的是字面中文；
  // 点击时浏览器才自动 percent-encode，落到过滤视图仍是正确参数
  ok(
    'zh tags-view 返回带过滤与页码',
    c2.href === '/blog/?view=tags&tag=深夜写作&page=2' && c2.title === '返回标签',
    `href=${c2.href} title=${c2.title}`,
  );

  // —— zh：标签视图完整往返——过滤态、页码、滚动位置一起还原 ——
  await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  await page.goto(base + '/blog/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.querySelector('#view-switch [data-view="tags"]').click());
  await wait(500); // hairline 图首次初始化
  const chipTag = await page.evaluate(() => document.querySelectorAll('#tag-cloud [data-tag]')[1]?.dataset.tag);
  await page.evaluate((t) => document.querySelector(`#tag-cloud [data-tag="${CSS.escape(t)}"]`).click(), chipTag);
  await wait(300);
  await page.evaluate(() => window.scrollTo(0, 900));
  await wait(300);
  const tvY = await scrollY(page);
  const tvRewritten = await clickRewrittenHref(page, '#post-list a[href^="/blog/"]');
  ok(
    'zh 标签视图文章链接带 from=tags-view/<tag>/<page>',
    Boolean(tvRewritten?.includes(`from=tags-view/${encodeURIComponent(chipTag)}/1`)),
    tvRewritten,
  );
  await domClick(page, '#post-list a[href^="/blog/"]');
  await page.waitForURL(/from=tags-view/);
  await wait(300);
  const e1 = await backInfo(page);
  ok(
    'zh 标签视图返回链接还原过滤与页码',
    e1.href === `/blog/?view=tags&tag=${encodeURIComponent(chipTag)}&page=1` && e1.title === '返回标签',
    `href=${e1.href} title=${e1.title}`,
  );
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(/view=tags/);
  await wait(1100); // 过滤态还原 + hairline 图重初始化 + 滚动三连校正
  const tvHint = await page.textContent('#tag-hint');
  ok('zh 标签视图过滤态还原', Boolean(tvHint?.includes(chipTag)), tvHint);
  ok('zh 标签视图滚动位置还原', near(await scrollY(page), tvY), `离开 ${tvY} → 回来 ${await scrollY(page)}`);

  // —— zh：/tags/<tag>/ 标签页 → 文章 → 返回标签页（zh 独有链路）——
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/blog/paper-plane/', { waitUntil: 'domcontentloaded' });
  const tagHref = await page.getAttribute('a[href*="view=tags&tag="]', 'href');
  const tagName = decodeURIComponent(new URL(tagHref, base).searchParams.get('tag'));
  await page.goto(base + `/tags/${encodeURIComponent(tagName)}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, 700));
  await wait(300);
  const tagsY = await scrollY(page);
  const tagRewritten = await clickRewrittenHref(page, 'a[href*="from=tag/"]');
  ok('zh 标签页文章链接点击带 from=tag/', Boolean(tagRewritten?.includes('from=tag/')), tagRewritten);
  await domClick(page, 'a[href*="from=tag/"]');
  await page.waitForURL(/from=tag\//);
  await wait(300);
  const t1 = await backInfo(page);
  ok(
    'zh 文章页返回指向标签页',
    t1.href === `/tags/${encodeURIComponent(tagName)}/` && t1.title === '返回标签',
    `href=${t1.href} title=${t1.title}`,
  );
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(/\/tags\//);
  await wait(900);
  ok('zh 标签页滚动位置还原', near(await scrollY(page), tagsY), `离开 ${tagsY} → 回来 ${await scrollY(page)}`);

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

  // —— en：首页 → 文章 → 返回（文章卡改写、返回指向、地址栏清参、滚动还原）——
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/en/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, 1000));
  await wait(300);
  const enHomeY = await scrollY(page);
  const enPostRewritten = await clickRewrittenHref(page, 'a.item-link[href^="/en/blog/"]');
  ok('en 首页文章卡点击带 from=home', Boolean(enPostRewritten?.includes('from=home')), enPostRewritten);
  await domClick(page, 'a.item-link[href^="/en/blog/"]');
  await page.waitForURL(/\/en\/blog\/.+\//);
  await wait(300);
  const enPostBack = await backInfo(page);
  ok(
    'en 文章页返回指向 /en/ 且地址栏清参',
    enPostBack.href === '/en/' && enPostBack.title === 'Back to home' && !page.url().includes('from='),
    `href=${enPostBack.href} title=${enPostBack.title} url=${page.url()}`,
  );
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(base + '/en/');
  await wait(900);
  ok('en 首页滚动位置还原（文章链路）', near(await scrollY(page), enHomeY), `离开 ${enHomeY} → 回来 ${await scrollY(page)}`);

  // —— en：文章视图分页抽测（2026-12-16）——翻页写 ?page=、英文页码文案 ——
  await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  await page.goto(base + '/en/blog/', { waitUntil: 'networkidle' });
  await domClick(page, '#posts-next');
  await wait(500);
  const enFlipSearch = await page.evaluate(() => location.search);
  const enFlipInfo = await page.textContent('#posts-info');
  ok('en 文章视图翻页写 ?page= 与英文页码', enFlipSearch === '?page=2' && /^Page 2 \/ \d+$/.test(enFlipInfo ?? ''), `search=${enFlipSearch} info=${enFlipInfo}`);

  // —— en：合集默认返回 + blog 入口二次返回 ——
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/en/blog/collection/mle/', { waitUntil: 'domcontentloaded' });
  ok('en 默认返回合集列表', (await page.getAttribute('a[data-backlink]', 'href')) === '/en/blog/?view=collections', `href=${await page.getAttribute('a[data-backlink]', 'href')}`);
  await page.goto(base + '/en/blog/collection/mle/?from=blog', { waitUntil: 'domcontentloaded' });
  await domClick(page, 'a[href*="from=collection/"]');
  await page.waitForURL(/from=collection/);
  await wait(200);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(/\/en\/blog\/collection\/mle/);
  await wait(200);
  ok('en blog 入口二次返回仍指合集列表', (await page.getAttribute('a[data-backlink]', 'href')) === '/en/blog/?view=collections', `href=${await page.getAttribute('a[data-backlink]', 'href')}`);

  // —— en：tags-view 返回链接 + 系列导航来源传播 ——
  await page.goto(base + '/en/blog/hands-on-mle-01/?from=tags-view/agent/2', { waitUntil: 'domcontentloaded' });
  const enTv = await backInfo(page);
  ok(
    'en tags-view 返回带过滤与页码',
    enTv.href === '/en/blog/?view=tags&tag=agent&page=2' && enTv.title === 'Back to tags',
    `href=${enTv.href} title=${enTv.title}`,
  );
  await page.goto(base + '/en/blog/hands-on-mle-01/?from=home', { waitUntil: 'domcontentloaded' });
  const enSeries = await page.getAttribute('nav[aria-label="Series navigation"] a', 'href');
  ok('en from=home 的系列链接带来源', Boolean(enSeries?.includes('?from=home')), enSeries);

  // —— zh：列表合集视图 → 合集 → 返回，列表滚动位置与合集视图态一起还原 ——
  await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  await page.goto(base + '/blog/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.querySelector('#view-switch [data-view="collections"]').click());
  await wait(300);
  await page.evaluate(() => window.scrollTo(0, 1000));
  await wait(300);
  const collViewY = await scrollY(page);
  await domClick(page, '#view-collections a[href^="/blog/collection/"]');
  await page.waitForURL(/collection\//);
  await wait(200);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(/view=collections/);
  await wait(900);
  ok(
    'zh 合集视图返回落回合集视图且滚动还原',
    page.url().includes('view=collections') && near(await scrollY(page), collViewY),
    `url=${page.url()} 离开 ${collViewY} → 回来 ${await scrollY(page)}`,
  );

  // —— zh/en 语言切换器——落点正确、无翻译兜底、来源跨语言保留 ——
  await page.evaluate(() => sessionStorage.clear());
  // 有对应翻译：真实路径对映
  await page.goto(base + '/blog/paper-plane/', { waitUntil: 'domcontentloaded' });
  ok('zh 文章切换器指向对应 EN 文章', (await page.getAttribute('a.lang-switch', 'href')) === '/en/blog/paper-plane/', await page.getAttribute('a.lang-switch', 'href'));
  await page.evaluate(() => document.querySelector('a.lang-switch').click());
  await page.waitForURL(base + '/en/blog/paper-plane/');
  ok('zh 切 EN 落点有效且返回默认', (await page.getAttribute('a[data-backlink]', 'href')) === '/en/blog/' && !page.url().includes('from='), `back=${await page.getAttribute('a[data-backlink]', 'href')} url=${page.url()}`);
  await page.goto(base + '/en/blog/paper-plane/', { waitUntil: 'domcontentloaded' });
  ok('en 文章切换器指向对应 zh 文章', (await page.getAttribute('a.lang-switch', 'href')) === '/blog/paper-plane/', await page.getAttribute('a.lang-switch', 'href'));
  await page.evaluate(() => document.querySelector('a.lang-switch').click());
  await page.waitForURL(base + '/blog/paper-plane/');
  ok('en 切 zh 落点有效且返回默认', (await page.getAttribute('a[data-backlink]', 'href')) === '/blog/' && !page.url().includes('from='), `back=${await page.getAttribute('a[data-backlink]', 'href')} url=${page.url()}`);
  await page.goto(base + '/blog/collection/builds/', { waitUntil: 'domcontentloaded' });
  ok('zh 合集切换器指向对应 EN 合集', (await page.getAttribute('a.lang-switch', 'href')) === '/en/blog/collection/builds/', await page.getAttribute('a.lang-switch', 'href'));
  await page.goto(base + '/en/blog/collection/builds/', { waitUntil: 'domcontentloaded' });
  ok('en 合集切换器指向对应 zh 合集', (await page.getAttribute('a.lang-switch', 'href')) === '/blog/collection/builds/', await page.getAttribute('a.lang-switch', 'href'));
  // 列表与首页
  await page.goto(base + '/blog/', { waitUntil: 'domcontentloaded' });
  ok('zh 列表切换器指向 EN 列表', (await page.getAttribute('a.lang-switch', 'href')) === '/en/blog/', await page.getAttribute('a.lang-switch', 'href'));
  await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
  ok('zh 首页切换器指向 /en/', (await page.getAttribute('a.lang-switch', 'href')) === '/en/', await page.getAttribute('a.lang-switch', 'href'));
  await page.goto(base + '/en/', { waitUntil: 'domcontentloaded' });
  ok('en 首页切换器指向 /', (await page.getAttribute('a.lang-switch', 'href')) === '/', await page.getAttribute('a.lang-switch', 'href'));
  // 无翻译页兜底：/tools/ 在 EN 侧没有对应页，切换器必须跳入口页而不是造 404
  // （localePath 生成 /en 无尾斜杠，托管层 301 到 /en/）
  await page.goto(base + '/tools/', { waitUntil: 'domcontentloaded' });
  const toolsSwitch = await page.getAttribute('a.lang-switch', 'href');
  ok('zh 无翻译页切换器兜底到 EN 入口', toolsSwitch === '/en', toolsSwitch);
  // tag 过滤不跨语言、视图跟随（2026-12-13 穷举定版）：静态 href 干净；点击时由
  // BaseLayout 全局接线补 ?view=tags——只跟视图，中文 tag 在 EN 匹配不上不带
  await page.goto(base + '/blog/?view=tags&tag=test', { waitUntil: 'domcontentloaded' });
  const tagFilterSwitch = await clickRewrittenHref(page, 'a.lang-switch');
  ok('zh tag 过滤态切换器点击只带视图不带过滤', tagFilterSwitch === '/en/blog/?view=tags', tagFilterSwitch);
  // 切换保留来源语义：首页→文章→切 EN→返回应落 EN 首页（2026-12-13 用户裁决，
  // 此前「切换重置来源」的设计是错的——返回掉进对侧博客列表还被视图记忆渲染成合集）
  await page.goto(base + '/blog/paper-plane/?from=home', { waitUntil: 'domcontentloaded' });
  const swHref = await page.getAttribute('a.lang-switch', 'href');
  ok('文章页切换器动态带上来源', swHref === '/en/blog/paper-plane/?from=home', swHref);
  await page.evaluate(() => document.querySelector('a.lang-switch').click());
  await page.waitForURL(/\/en\/blog\/paper-plane\/\?from=home/);
  const lb1 = await backInfo(page);
  ok('切 EN 后返回指回 EN 首页', lb1.href === '/en/' && lb1.title === 'Back to home', `href=${lb1.href} title=${lb1.title}`);
  ok('切 EN 后地址栏参数已清', !page.url().includes('from='), page.url());
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(base + '/en/');
  ok('返回落回 EN 首页', page.url() === base + '/en/', page.url());
  // EN→zh 对称
  await page.goto(base + '/en/blog/paper-plane/?from=home', { waitUntil: 'domcontentloaded' });
  const swHref2 = await page.getAttribute('a.lang-switch', 'href');
  ok('en 文章页切换器动态带上来源', swHref2 === '/blog/paper-plane/?from=home', swHref2);
  await page.evaluate(() => document.querySelector('a.lang-switch').click());
  await page.waitForURL(/\/blog\/paper-plane\/\?from=home/);
  const lb2 = await backInfo(page);
  ok('切 zh 后返回指回首页', lb2.href === '/' && lb2.title === '返回首页', `href=${lb2.href} title=${lb2.title}`);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(base + '/');
  ok('返回落回首页', page.url() === base + '/', page.url());

  // —— zh：文章来源持久化——无参二次进入与刷新不丢来源（与合集页同规）——
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/blog/paper-plane/?from=collection/builds', { waitUntil: 'domcontentloaded' });
  const p1 = await backInfo(page);
  ok('zh 文章带参返回指合集', p1.href === '/blog/collection/builds/', `href=${p1.href}`);
  await page.goto(base + '/blog/paper-plane/', { waitUntil: 'domcontentloaded' });
  const p2 = await backInfo(page);
  ok('zh 文章无参二次进入来源保留', p2.href === '/blog/collection/builds/', `href=${p2.href}`);
  await page.reload({ waitUntil: 'domcontentloaded' });
  const p3 = await backInfo(page);
  ok('zh 文章刷新后来源保留（sessionStorage）', p3.href === '/blog/collection/builds/', `href=${p3.href}`);

  // —— zh：合集页切换器带来源——切 EN 后合集返回落 EN 首页 ——
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/blog/collection/builds/?from=home', { waitUntil: 'domcontentloaded' });
  const csHref = await page.getAttribute('a.lang-switch', 'href');
  ok('合集页切换器动态带上来源', csHref === '/en/blog/collection/builds/?from=home', csHref);
  await page.evaluate(() => document.querySelector('a.lang-switch').click());
  await page.waitForURL(/\/en\/blog\/collection\/builds\/\?from=home/);
  const lb3 = await backInfo(page);
  ok('EN 合集返回指回 EN 首页', lb3.href === '/en/' && lb3.title === 'Back to home', `href=${lb3.href} title=${lb3.title}`);

  // —— zh/en 切换的滚动比例保留——对照阅读落点近似对齐（两版文章长度不同，只认比例）——
  const ratioOf = (p) =>
    p.evaluate(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? window.scrollY / max : 0;
    });
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/blog/paper-plane/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - window.innerHeight) / 2));
  await wait(400);
  await domClick(page, 'a.lang-switch');
  await page.waitForURL(/\/en\/blog\/paper-plane\//);
  await wait(1300); // 三重校正（rAF/load/800ms 兜底）+ 懒加载图落位
  const enRatio = await ratioOf(page);
  ok('切 EN 后滚动比例近似保留', Math.abs(enRatio - 0.5) < 0.2, `EN ratio=${enRatio.toFixed(2)}`);
  await domClick(page, 'a.lang-switch');
  await page.waitForURL(/\/blog\/paper-plane\//);
  await wait(1300);
  const zhRatio = await ratioOf(page);
  ok('切回 zh 滚动比例近似保留', Math.abs(zhRatio - 0.5) < 0.2, `zh ratio=${zhRatio.toFixed(2)}`);

  // —— 合集来源跨语言移植：首页→合集→文章→切EN→返回EN合集→二次返回仍落 EN 首页 ——
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/blog/collection/builds/?from=home', { waitUntil: 'domcontentloaded' });
  await domClick(page, 'a[href*="from=collection/"]');
  await page.waitForURL(/from=collection/);
  await wait(300);
  await page.evaluate(() => document.querySelector('a.lang-switch').click());
  await page.waitForURL(/\/en\/blog\/.+\?from=collection/);
  await wait(300);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(/\/en\/blog\/collection\/builds/);
  await wait(300);
  const tr1 = await backInfo(page);
  ok('合集来源移植：EN 合集二次返回指 EN 首页', tr1.href === '/en/' && tr1.title === 'Back to home', `href=${tr1.href} title=${tr1.title}`);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(base + '/en/');
  ok('合集来源移植：返回落回 EN 首页', page.url() === base + '/en/', page.url());
  // 对称：EN 侧同样链路切回 zh
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/en/blog/collection/builds/?from=home', { waitUntil: 'domcontentloaded' });
  await domClick(page, 'a[href*="from=collection/"]');
  await page.waitForURL(/from=collection/);
  await wait(300);
  await page.evaluate(() => document.querySelector('a.lang-switch').click());
  await page.waitForURL(/\/blog\/.+\?from=collection/);
  await wait(300);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(/\/blog\/collection\/builds/);
  await wait(300);
  const tr2 = await backInfo(page);
  ok('合集来源移植对称：zh 合集二次返回指首页', tr2.href === '/' && tr2.title === '返回首页', `href=${tr2.href} title=${tr2.title}`);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(base + '/');
  ok('合集来源移植对称：返回落回首页', page.url() === base + '/', page.url());

  // —— 穷举补全（2026-12-13）：切语言全站保留——滚动比例全站接线 + 列表视图态跟随 ——
  // K1 合集页（用户实测缺口）：合集切语言滚动比例近似保留，往返对称
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/blog/collection/builds/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - window.innerHeight) / 2));
  await wait(400);
  await domClick(page, 'a.lang-switch');
  await page.waitForURL(/\/en\/blog\/collection\/builds\//);
  await wait(1300);
  const k1En = await ratioOf(page);
  ok('切语言全站保留：合集切 EN 滚动比例近似保留', Math.abs(k1En - 0.5) < 0.2, `EN ratio=${k1En.toFixed(2)}`);
  await domClick(page, 'a.lang-switch');
  await page.waitForURL(/\/blog\/collection\/builds\//);
  await wait(1300);
  const k1Zh = await ratioOf(page);
  ok('切语言全站保留：合集切回 zh 比例近似保留', Math.abs(k1Zh - 0.5) < 0.2, `zh ratio=${k1Zh.toFixed(2)}`);

  // K2 首页 + K3 列表：同一 BaseLayout 全局机制，两类页面各抽一条
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - window.innerHeight) / 2));
  await wait(400);
  await domClick(page, 'a.lang-switch');
  await page.waitForURL(base + '/en/');
  await wait(1300);
  const k2 = await ratioOf(page);
  ok('切语言全站保留：首页切 EN 滚动比例近似保留', Math.abs(k2 - 0.5) < 0.2, `EN ratio=${k2.toFixed(2)}`);

  await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); }); // VIEW_KEY 残留会把列表恢复成 tags 视图
  await page.goto(base + '/blog/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - window.innerHeight) / 2));
  await wait(400);
  await domClick(page, 'a.lang-switch');
  await page.waitForURL(/\/en\/blog\/(\?|$)/);
  await wait(1300);
  const k3 = await ratioOf(page);
  ok('切语言全站保留：列表切 EN 滚动比例近似保留', Math.abs(k3 - 0.5) < 0.2, `EN ratio=${k3.toFixed(2)}`);

  // K4 合集视图跟随：切换器点击时补 ?view=collections，EN 落地同视图
  await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  await page.goto(base + '/blog/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.querySelector('#view-switch [data-view="collections"]').click());
  await wait(300);
  const k4Href = await clickRewrittenHref(page, 'a.lang-switch');
  ok('视图跟随：合集视图切换器点击带 view=collections', k4Href === '/en/blog/?view=collections', k4Href);
  await domClick(page, 'a.lang-switch');
  await page.waitForURL(/\/en\/blog\/\?view=collections/);
  await wait(400);
  const k4EnView = await page.evaluate(() => !document.getElementById('view-collections').classList.contains('hidden'));
  ok('视图跟随：EN 落地合集视图', k4EnView, `view-collections 不可见`);

  // K5 标签视图跟随（无过滤）：?view=tags 跨语言保持，tag 过滤不跟
  await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  await page.goto(base + '/blog/?view=tags', { waitUntil: 'networkidle' });
  await wait(500); // hairline 图首次初始化
  await domClick(page, 'a.lang-switch');
  await page.waitForURL(/\/en\/blog\/\?view=tags/);
  await wait(500);
  const k5EnView = await page.evaluate(() => !document.getElementById('view-tags').classList.contains('hidden'));
  ok('视图跟随：tags 视图跨语言保持（过滤不跟）', k5EnView, 'view-tags 不可见');

  // K6 散篇文章（不在任何合集）：来源语义、无合集入口、时间线导航传播
  await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  await page.goto(base + '/blog/time-and-presence/?from=home', { waitUntil: 'domcontentloaded' });
  const k6Back = await backInfo(page);
  ok('散篇文章返回指首页', k6Back.href === '/' && k6Back.title === '返回首页', `href=${k6Back.href} title=${k6Back.title}`);
  const k6NoColl = await page.evaluate(() => !document.querySelector('a[href*="/blog/collection/"]'));
  ok('散篇文章无收录于合集入口', k6NoColl);
  const k6Nav = await page.getAttribute('nav[aria-label="文章导航"] a', 'href');
  ok('散篇文章时间线导航带来源传播', Boolean(k6Nav?.includes('?from=home')), k6Nav);

  // K7 EN 列表文章视图完整往返（EN 页面文件独立，防漂移）
  await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  await page.goto(base + '/en/blog/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, 1200));
  await wait(300);
  const k7Y = await scrollY(page);
  await domClick(page, '#view-posts a[href^="/en/blog/"]:not([href*="view="])');
  await page.waitForURL(/\/en\/blog\/.+\//);
  await wait(300);
  const k7Back = await backInfo(page);
  ok('EN 列表文章页默认返回列表', k7Back.href === '/en/blog/' && k7Back.title === 'Back to all posts', `href=${k7Back.href} title=${k7Back.title}`);
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(base + '/en/blog/');
  await wait(900);
  ok('EN 列表滚动位置还原', near(await scrollY(page), k7Y), `离开 ${k7Y} → 回来 ${await scrollY(page)}`);

  // K8 合集 post 来源切语言：EN 合集返回指对侧来源文章（此前只测过 from=home）
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/blog/collection/builds/?from=post/paper-plane', { waitUntil: 'domcontentloaded' });
  const k8Href = await clickRewrittenHref(page, 'a.lang-switch');
  ok('合集 post 来源切换器带来源', k8Href === '/en/blog/collection/builds/?from=post/paper-plane', k8Href);
  await domClick(page, 'a.lang-switch');
  await page.waitForURL(/\/en\/blog\/collection\/builds\/\?from=post/);
  await wait(300);
  const k8Back = await backInfo(page);
  ok('EN 合集返回指 EN 来源文章', k8Back.href === '/en/blog/paper-plane/?from=collection/builds' && k8Back.title === 'Back to post', `href=${k8Back.href} title=${k8Back.title}`);

  // K9 浏览器后退：跨语言后再后退，来源经 sessionStorage 恢复，返回链不断
  await page.evaluate(() => sessionStorage.clear());
  await page.goto(base + '/blog/paper-plane/?from=collection/builds', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.querySelector('a.lang-switch').click());
  await page.waitForURL(/\/en\/blog\/paper-plane\/\?from=collection/);
  await wait(300);
  await page.goBack();
  await page.waitForURL(base + '/blog/paper-plane/');
  await wait(400);
  const k9Back = await backInfo(page);
  ok('浏览器后退后来源 sessionStorage 恢复', k9Back.href === '/blog/collection/builds/', k9Back.href);

  // K10 真实分页往返：LLM 15 篇第 2 页 → 文章 → 返回，页码/过滤/滚动一起还原
  await page.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  const k10Tag = 'LLM'; // 15 篇已发布 → 真实第 2 页（科普只有 1 篇，之前的 140 统计含草稿）
  await page.goto(base + `/blog/?view=tags&tag=${encodeURIComponent(k10Tag)}&page=2`, { waitUntil: 'networkidle' });
  await wait(600);
  await page.evaluate(() => window.scrollTo(0, 800));
  await wait(300);
  const k10Y = await scrollY(page);
  const k10Link = await clickRewrittenHref(page, '#post-list a[href^="/blog/"]');
  ok('第 2 页文章链接带 from=tags-view/<tag>/2', Boolean(k10Link?.includes(`from=tags-view/${encodeURIComponent(k10Tag)}/2`)), k10Link);
  await domClick(page, '#post-list a[href^="/blog/"]');
  await page.waitForURL(/from=tags-view/);
  await wait(300);
  const k10Back = await backInfo(page);
  ok(
    '第 2 页返回链接带过滤与页码',
    k10Back.href === `/blog/?view=tags&tag=${k10Tag}&page=2` && k10Back.title === '返回标签',
    `href=${k10Back.href} title=${k10Back.title}`,
  );
  await domClick(page, 'a[data-backlink]');
  await page.waitForURL(/view=tags/);
  await wait(1100); // 过滤态还原 + hairline 重初始化 + 滚动三连校正
  const k10Url = page.url();
  ok('第 2 页返回后页码还原', k10Url.includes('page=2') && k10Url.includes(encodeURIComponent(k10Tag)), k10Url);
  ok('第 2 页返回后滚动还原', near(await scrollY(page), k10Y), `离开 ${k10Y} → 回来 ${await scrollY(page)}`);
} catch (e) {
  results.push({ name: 'UNEXPECTED ERROR', pass: false, detail: e.message });
}
await browser.close();
cleanup();

for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.name}${r.pass ? '' : ' | ' + r.detail}`);
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} passed${failed.length ? ` — ${failed.length} FAILED` : ''}`);
process.exit(failed.length ? 1 : 0);
