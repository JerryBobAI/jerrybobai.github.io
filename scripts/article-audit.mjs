// 文章格式审计：按炼丹之路系列定下的新格式惯例，逐篇盘点 src/content/blog 的缺口。
//
// 用法: node scripts/article-audit.mjs [--fix]
//   默认只打印报告；--fix 会顺手删掉已废弃的「本文凝练自以下 N 篇旧文」区块。
//
// 检查维度（对应系列惯例）：
//   结构  —— frontmatter 四件（figure/cover/tags/summary）、「## 出处与延伸」标题、ref-list 包裹
//   强调  —— 行内组件使用度：<mark> 高亮、.u-sketch 划线、.hl-data 数据荧光、.takeaway 带走卡
//   废弃  —— 「凝练自」旧文列表区块（--fix 可删）
//   互链  —— onemac.fun 造物站链接（介绍造物的文章应当链到 works 页）
//
// 强调组件没法机器补——高亮哪里是语义判断；脚本只报缺口，内容编辑人工来。
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'src/content/blog';
const fix = process.argv.includes('--fix');

// 新格式的标杆系列：逐篇手工打磨过，报告里单列不做缺口告警
const BENCHMARK = (f) => f.startsWith('ai-road-');

// 出处节豁免清单：凝练自个人旧文的散文（旧文链接已按 2026-12-11 裁决删除，出处即自己的旧文）
const EXEMPT_SOURCE = new Set([
  'ai-survival', 'inner-journey', 'language-communication', 'learning-system',
  'life-trinity', 'mind-breakthrough', 'prompts-to-agents', 'time-and-presence',
  'wealth-growth-fundamentals', 'work-essence',
]);

const files = readdirSync(DIR)
  .filter((f) => f.endsWith('.md'))
  .sort();

const rows = [];
const notes = [];

for (const f of files) {
  const src = readFileSync(join(DIR, f), 'utf8');
  const fm = src.startsWith('---') ? src.split('---')[1] : '';
  const body = src.split('---').slice(2).join('---');

  const miss = [];
  for (const k of ['figure', 'cover', 'tags', 'summary']) {
    if (!new RegExp(`^${k}:`, 'm').test(fm)) miss.push(k);
  }
  const hasSourceTitle = body.includes('## 出处与延伸');
  const hasRefList = body.includes('class="ref-list"');
  const condensed = /凝练自/.test(body);
  // 旧文废弃链接：/docs/timeline/ 指向旧静态站，凝练区块删除后可能留尾巴
  const deadTimeline = (body.match(/\]\(\/docs\/timeline\//g) ?? []).length;

  const ui = {
    mark: (body.match(/<mark>/g) ?? []).length,
    sketch: (body.match(/u-sketch/g) ?? []).length,
    data: (body.match(/hl-data/g) ?? []).length,
    takeaway: (body.match(/class="takeaway"/g) ?? []).length,
    term: (body.match(/class="term-card"/g) ?? []).length,
    fig: (body.match(/class="fig-note"/g) ?? []).length,
    table: (body.match(/<table/g) ?? []).length,
    svg: (body.match(/<svg/g) ?? []).length,
    quote: (body.match(/^>/gm) ?? []).length,
    h2: (body.match(/^## /gm) ?? []).length,
  };
  const words = body.replace(/\s/g, '').length;
  const onemac = (body.match(/https?:\/\/onemac\.fun[^)\s"']*/g) ?? []).length;
  const emphasis = ui.mark + ui.sketch + ui.data; // 行内强调三件合计

  if (fix && condensed) {
    // 区块 = 标题行起，逐整行吞到下一个同级标题前（.* 不跨行，保证每轮断言都在行首）
    const fixed = src.replace(/^##[^\n]*凝练自[^\n]*\n(?:^(?!## ).*\n?)*/m, '');
    if (fixed !== src) {
      writeFileSync(join(DIR, f), fixed);
      notes.push(`✂ ${f}: 已删「凝练自」区块`);
    } else {
      notes.push(`⚠ ${f}: 匹配到「凝练自」但未删动（结构不符合区块形状，人工看）`);
    }
  }

  rows.push({ f, miss, hasSourceTitle, hasRefList, condensed, ui, words, onemac, emphasis });
}

// 报告
console.log(
  ['篇目', '字数', 'mark', '划线', '荧光', '带走卡', '表', 'SVG', 'H2', '出处节', 'ref-list', '凝练块', 'onemac链'].join('\t'),
);
for (const r of rows) {
  const tag = BENCHMARK(r.f) ? ' ★' : '';
  console.log(
    [
      r.f + tag,
      r.words,
      r.ui.mark,
      r.ui.sketch,
      r.ui.data,
      r.ui.takeaway,
      r.ui.table,
      r.ui.svg,
      r.ui.h2,
      r.hasSourceTitle ? '✓' : '✗',
      r.hasRefList ? '✓' : '—',
      r.condensed ? '有' : '',
      r.onemac || '',
    ].join('\t'),
  );
}

console.log('\n== 缺口清单 ==');
for (const r of rows) {
  if (BENCHMARK(r.f)) continue;
  const issues = [];
  if (r.miss.length) issues.push(`缺 frontmatter ${r.miss.join('/')}`);
  if (r.condensed && !fix) issues.push('「凝练自」区块待删（--fix）');
  if (r.deadTimeline) issues.push(`残留 ${r.deadTimeline} 条废弃 /docs/timeline/ 链接`);
  // 造物介绍短文（<3500 字）豁免出处节——正文自带 works 链接，出处节反而是噪音
  if (!r.hasSourceTitle && r.words >= 3500 && !EXEMPT_SOURCE.has(r.f.replace('.md', '')))
    issues.push('无「## 出处与延伸」节');
  else if (r.hasSourceTitle && !r.hasRefList) issues.push('出处未用 ref-list 包裹');
  if (r.emphasis === 0 && r.words > 1500) issues.push('正文无任何行内强调（mark/划线/荧光全零）');
  if (issues.length) console.log(`- ${r.f}: ${issues.join('；')}`);
}
if (notes.length) console.log('\n== --fix 动作 ==\n' + notes.join('\n'));
