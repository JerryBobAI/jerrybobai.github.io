#!/usr/bin/env node
// post-review.mjs — 个人站新文章发布前程序化审查（2026-12-14 固化）
// 用法: node scripts/post-review.mjs src/content/blog/<slug>.md
// 程序化层；语义层清单（数字验算含 SVG 图内比例、事实口径、图文分工、但是/所以推进、标注下限）
// 见记忆 jerrybobai-article-format-system「写完审查管线」

import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('用法: node scripts/post-review.mjs <md文件>');
  process.exit(2);
}
const src = readFileSync(file, 'utf8');

const issues = [];
const ok = [];
const fm = src.match(/^---\n([\s\S]*?)\n---/);
const body = fm ? src.slice(fm[0].length) : src;
const front = fm ? fm[1] : '';

// 1. summary 长度：中文 ≤85 字（两句钩子）；en 文惯例长（英文姊妹篇 ~350 字符），≤360
const isEn = /blog-en\//.test(file);
const summary = front.match(/^summary:\s*(.+)$/m)?.[1] ?? '';
const sumCap = isEn ? 360 : 85;
if (summary.length > sumCap) issues.push(`summary ${summary.length} 超上限 ${sumCap}——精简为两句钩子`);
else ok.push(`summary ${summary.length}${isEn ? ' 字符（en）' : ' 字'}`);

// 2. seoDescription 存在且 ≤160 字符
const seo = front.match(/^seoDescription:\s*(.+)$/m)?.[1] ?? '';
if (!seo) issues.push('缺 seoDescription');
else if (seo.length > 160) issues.push(`seoDescription ${seo.length} 字符超 160`);
else ok.push(`seoDescription ${seo.length} 字符`);

// 3. 行内标注：密度制（2026-12-14 修订；2026-12-15 分母改正文渲染行折算 + 带宽重校 zh 3-10 / en 3-12——
//    旧带宽 8-18 按物理行、且以过稀时代文章为基线标定，分母切渲染行时未重校，三重错位实锤；
//    新带宽按全站 120 篇双口径实测：用户过目成稿 zh 2.9-7.7 / en 4.4-11.2 渲染行 1 处）
//    行 = 渲染视觉行折算：中文 ~40 字/行、英文 ~12 词/行；<15 渲染行短文只查 0 处不卡带宽（按长度伸缩）
const nested = (body.match(/<span class="u-sketch">[\s\S]*?<\/span>/g) ?? [])
  .reduce((n, seg) => n + (seg.match(/<mark>/g) ?? []).length, 0);
const marks = (body.match(/<mark>/g) ?? []).length - nested; // 划线句内嵌套 mark 不重复计
const hl = (body.match(/<span class="hl-data">/g) ?? []).length;
const sk = (body.match(/<span class="u-sketch">/g) ?? []).length;
const total = marks + hl + sk;
const prose = body.split('\n').filter(l => {
  const t = l.trim();
  return t && !t.startsWith('<') && !t.startsWith('|') && !t.startsWith('#');
});
const proseLines = isEn
  ? prose.join(' ').split(/\s+/).filter(Boolean).length / 12
  : prose.join('').replace(/\s/g, '').length / 40;
const density = proseLines / Math.max(total, 1);
const dMin = 3;
const dMax = isEn ? 12 : 10;
if (total === 0) issues.push('行内标注 0 处——规范未遵循事故重演');
else if (proseLines < 15) ok.push(`标注位 ${total} 处，短文 ${proseLines.toFixed(1)} 渲染行按比例伸缩不卡带宽`);
else if (density < dMin || density > dMax) issues.push(`标注密度越带宽：每 ${density.toFixed(1)} 渲染行 1 处（带宽 ${dMin}-${dMax}${isEn ? '，en 等比' : ''}；短文按比例少标，绝对数不设限）`);
else ok.push(`标注位 ${total} 处（mark ${marks} / hl ${hl} / sketch ${sk}${nested ? `，嵌套 ${nested} 不重复计` : ''}），密度每 ${density.toFixed(1)} 渲染行 1 处`);
for (const para of body.split(/\n\n/)) {
  const n = (para.match(/<mark>|<span class="hl-data">|<span class="u-sketch">/g) ?? []).length;
  if (n > 2) issues.push(`单段标注 ${n} 处超 2：${para.slice(0, 40).replace(/\n/g, ' ')}…`);
}

// 4. CJK 加粗闭合炸点：闭合 **（配对奇数位）前是 CJK 标点且后是汉字
const cjkPunct = '。，：；？！、）》」』';
const stars = [];
body.split('\n\n').forEach(para => {
  if (para.includes('`')) return; // 含行内 code 的段粗略跳过
  for (const m of para.matchAll(/\*\*/g)) stars.push(m);
});
stars.forEach((m, i) => {
  if (i % 2 === 1) { // 配对偶数位 = 闭合符
    const prev = m.input[m.index - 1] ?? '';
    const next = m.input[m.index + 2] ?? '';
    if (cjkPunct.includes(prev) && /[一-鿿]/.test(next)) {
      issues.push(`加粗闭合炸点：…${m.input.slice(Math.max(0, m.index - 12), m.index + 10)}…（加粗句调段尾或闭合后接标点）`);
    }
  }
});

// 5. 中文后半角标点（豁免 YAML flow 数组行；en 文豁免——正文是英文，
//    CJK 只出现在品牌名/书名括注，其后接半角标点是英文排版惯例（「墨墨背单词, maimemo.com」实锤误报））
body.split('\n').forEach((line, i) => {
  if (isEn || /^\s*\w+:\s*\[/.test(line)) return;
  const m = line.match(/[一-鿿][,;:](?!\d)/);
  if (m) issues.push(`L${i + 1} 中文后半角标点「${m[0]}」`);
});

// 6. ATX 标题前空行
const allLines = body.split('\n');
allLines.forEach((line, i) => {
  if (line.startsWith('##') && i > 0) {
    const prev = allLines[i - 1];
    if (prev.trim() && !prev.startsWith('#') && !prev.startsWith('<')) issues.push(`L${i + 1} 标题「${line.slice(0, 20)}」前缺空行`);
  }
});

// 7. takeaway 卡内无 **（渲染字面星号）
for (const m of body.matchAll(/<div class="takeaway">([\s\S]*?)<\/div>/g)) {
  if (m[1].includes('**')) issues.push('takeaway 卡内含 **——会渲染成字面星号，卡内纯文本');
}

// 8. ref-list 禁单行 <ul>（markdown 不解析）
for (const m of body.matchAll(/<div class="ref-list">([\s\S]*?)<\/div>/g)) {
  if (/<ul>/.test(m[1])) issues.push('ref-list 用了 <ul>——内部 markdown 不解析，改 div+空行+- 列表');
}

// 9. SVG：外框 rect 内缩半线宽 + line 连线（≥20px，排除刻度短线）应配 polygon 箭头
for (const m of body.matchAll(/<svg[\s\S]*?<\/svg>/g)) {
  const svg = m[0];
  if (/<rect[^>]*x="0(\.0+)?"/.test(svg) && /<rect[^>]*x="0(\.0+)?"[^>]*stroke=/.test(svg))
    issues.push('SVG 外框 rect 未内缩半线宽（x 应为 0.5，否则圆角弧被裁毛糙）');
  const longLines = [...svg.matchAll(/<line [^>]*x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"[^>]*/g)]
    .filter(a => Math.hypot(a[3] - a[1], a[4] - a[2]) >= 20)
    .filter(a => !(Math.abs(a[3] - a[1]) < 0.01 || Math.abs(a[4] - a[2]) < 0.01)) // 纯水平/垂直线=轴/分隔线，豁免
    .filter(a => !/stroke-dasharray/.test(a[0])).length; // 虚线=趋势/参考线，非连接线，豁免
  const polys = (svg.match(/<polygon/g) ?? []).length;
  if (longLines > 0 && polys === 0) issues.push(`SVG 有 ${longLines} 条斜连线但无 polygon 箭头（marker 兼容差，用 polygon）`);

  // 9b. SVG 文字溢出：text 不自动换行，文案超长会越 viewBox 被裁 / 互穿进相邻格子
  //     （2026-12-15 en glossary 2×2 矩阵实锤新增。估宽系数按渲染层实测校准：
  //      汉字 1.0 / 中文标点 0.55 / 英文 0.52——但字宽随内容有 ±15% 波动（serif 标题 0.45、
  //      窄字符行 0.44），故本层阈值放宽只拦明显事故（越界 >2.5% vw、互穿 >4% vw）防误报；
  //      边缘案例与小重叠由渲染层脚本 scripts/svg-render-check.mjs 精确复核（getBoundingClientRect））
  const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  if (!vb) continue;
  const vw = parseFloat(vb[1]);
  const estW = (s, fs) => {
    let w = 0;
    for (const ch of s) {
      if (/[一-鿿]/.test(ch)) w += fs;                          // 汉字全宽
      else if (/[，。：；？！、（）「」『』｜——…·－]/.test(ch)) w += fs * 0.55; // 中文标点窄于汉字
      else w += fs * 0.52;                                      // 英文/空格/数字
    }
    return w;
  };
  const texts = [...svg.matchAll(/<text ([^>]*)>([\s\S]*?)<\/text>/g)].map(t => {
    const at = t[1], content = t[2].replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').trim();
    const x = parseFloat(at.match(/x="([\d.]+)"/)?.[1] ?? 0);
    const y = parseFloat(at.match(/y="([\d.]+)"/)?.[1] ?? 0);
    const fs = parseFloat(at.match(/font-size="([\d.]+)"/)?.[1] ?? 12);
    const anchor = at.match(/text-anchor="(\w+)"/)?.[1] ?? 'start';
    const w = estW(content, fs);
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return { content, y, fs, left, right: left + w };
  });
  for (const t of texts) {
    if (t.left < -vw * 0.025 || t.right > vw * 1.025)
      issues.push(`SVG 文字越画布：…${t.content.slice(0, 25)}…（估 [${t.left.toFixed(0)}..${t.right.toFixed(0)}] / ${vw}，缩图内文案）`);
  }
  for (let i = 0; i < texts.length; i++)
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], b = texts[j];
      if (Math.abs(a.y - b.y) > Math.max(a.fs, b.fs) * 0.8) continue;
      const ov = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      if (ov > vw * 0.04)
        issues.push(`SVG 文字互穿 ~${ov.toFixed(0)}px：…${a.content.slice(0, 18)}… × …${b.content.slice(0, 18)}…（缩图内文案）`);
    }

  // 9c. text 越所属卡片 rect：文字比所在格子宽，两端伸出框线（2026-12-15 用户二截图实锤新增）
  //     含 transform 的 SVG 坐标系不可靠，跳过（渲染层脚本兜底）；容差放宽 5% rect 宽防估宽误差
  if (!/transform=/.test(svg)) {
    const cardRects = [...svg.matchAll(/<rect ([^>]*)\/?>/g)]
      .map(at => ({
        x: parseFloat(at[1].match(/x="([-\d.]+)"/)?.[1] ?? 0),
        y: parseFloat(at[1].match(/y="([-\d.]+)"/)?.[1] ?? 0),
        w: parseFloat(at[1].match(/width="([-\d.]+)"/)?.[1] ?? 0),
        h: parseFloat(at[1].match(/height="([-\d.]+)"/)?.[1] ?? 0),
      }))
      .filter(r => r.w > 50 && r.h > 25 && !isNaN(r.x));
    for (const t of texts) {
      const cx = (t.left + t.right) / 2, cy = t.y - t.fs * 0.35;
      const hosts = cardRects.filter(r => cx >= r.x && cx <= r.x + r.w && cy >= r.y - t.fs && cy <= r.y + r.h + t.fs);
      if (!hosts.length) continue;
      const host = hosts.sort((a, b) => a.w * a.h - b.w * b.h)[0];
      const tol = host.w * 0.05;
      if (t.left < host.x - tol || t.right > host.x + host.w + tol)
        issues.push(`SVG 文字越卡片框：…${t.content.slice(0, 25)}…（估 [${t.left.toFixed(0)}..${t.right.toFixed(0)}] vs 框 [${host.x}..${host.x + host.w}]，缩图内文案）`);
    }
  }
}

console.log('\n== post-review ==');
ok.forEach(o => console.log(`  ✓ ${o}`));
if (issues.length) {
  issues.forEach(e => console.log(`  ✗ ${e}`));
  console.log(`\n${issues.length} 项待修`);
  process.exit(1);
}
console.log('  程序化审查全部通过（语义层清单另行人工过：数字验算/事实口径/图文分工/推进/标注下限）');
