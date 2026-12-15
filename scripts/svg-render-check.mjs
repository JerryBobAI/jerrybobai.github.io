#!/usr/bin/env node
// svg-render-check.mjs — SVG 文字溢出渲染层精确复核（2026-12-15 glossary en 2×2 矩阵实锤后新增）
// 用法: 先 npm run build + 起静态服务器（如 python3 -m http.server 4400 -d dist），
//       再 node scripts/svg-render-check.mjs http://localhost:4400/blog/xxx/ [...]
// 原理: getBoundingClientRect 两两 text 求交集 + 与 svg 实际边界比对——渲染结果是 ground truth，
//       post-review 9b 源码估宽只拦明显事故（±15% 字宽波动），边缘与全部实锤以本脚本为准。
import { chromium } from '/Users/baoxiehao/Workspace/Creation/cat-chores/node_modules/playwright/index.mjs';

const pages = process.argv.slice(2);
if (!pages.length) {
  console.error('用法: node scripts/svg-render-check.mjs <页面URL> [更多URL...]');
  process.exit(2);
}
const browser = await chromium.launch({ headless: true, args: ['--use-angle=metal'] });
const ctx = await browser.newContext({ viewport: { width: 900, height: 1400 } });
let bad = 0;
for (const p of pages) {
  const page = await ctx.newPage();
  await page.goto(p, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const issues = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('svg').forEach(svg => {
      const texts = [...svg.querySelectorAll('text')];
      const sr = svg.getBoundingClientRect();
      const rects = texts.map(t => ({ t: (t.textContent || '').trim().slice(0, 28), r: t.getBoundingClientRect() }));
      for (const { t, r } of rects) {
        if (r.left < sr.left - 1 || r.right > sr.right + 1)
          out.push(`越svg边界 [${(r.left - sr.left).toFixed(0)}..${(r.right - sr.left).toFixed(0)}/${sr.width.toFixed(0)}] "${t}"`);
      }
      for (let i = 0; i < rects.length; i++)
        for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i], b = rects[j];
          if (Math.abs(a.r.top - b.r.top) > Math.max(a.r.height, b.r.height) * 0.7) continue;
          const ov = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          if (ov > 4) out.push(`互穿 ${ov.toFixed(0)}px "${a.t}" × "${b.t}"`);
        }
    });
    return out;
  });
  if (issues.length) {
    bad++;
    console.log(`\n== ${p} ==`);
    issues.forEach(x => console.log('  ✗ ' + x));
  }
  await page.close();
}
await browser.close();
if (bad) {
  console.log(`\n${bad} 页存在 SVG 文字溢出`);
  process.exit(1);
}
console.log('\n全部页面 SVG 文字无溢出');
