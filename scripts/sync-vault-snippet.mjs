#!/usr/bin/env node
// 从 global.css 的 @vault-sync 哨兵段生成 Obsidian snippet jerrybobai-mark.css。
// 单一真相 = global.css；snippet 是生成产物，禁手改（改了下次 sync 也会被覆盖）。
// 不挂进 build（CI 无 vault 路径），改完 global.css 在本机手动跑：npm run sync:vault
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const globalCss = readFileSync(join(repoRoot, 'src/styles/global.css'), 'utf8');
const outPath = join(
  homedir(),
  'Library/Mobile Documents/com~apple~CloudDocs/Obsidian/.obsidian/snippets/jerrybobai-mark.css',
);

// ── 1. 提取哨兵段 ──────────────────────────────────────────────
function extract(css, tag) {
  const start = css.indexOf(`/* @vault-sync-start`);
  const end = css.indexOf(`/* @vault-sync-end`);
  if (start === -1 || end === -1 || end < start) {
    throw new Error(`哨兵段损坏：找不到 @vault-sync-start/end`);
  }
  return css.slice(css.indexOf('\n', start) + 1, end);
}
const sections = [];
let rest = globalCss;
while (rest.includes('/* @vault-sync-start')) {
  const chunk = extract(rest);
  sections.push(chunk);
  rest = rest.slice(rest.indexOf('/* @vault-sync-end') + '/* @vault-sync-end'.length);
}
if (sections.length === 0) throw new Error('global.css 里没有任何 @vault-sync 段');

// ── 2. 逐行变换：.prose → Obsidian 作用域前缀；主题对抗属性加 !important ──
const SCOPE = ':is(.markdown-rendered, .markdown-preview-view, .markdown-source-view)';
const IMPORTANT_PROPS = new Set([
  'color',
  'background',
  'background-image',
  'background-color',
  'border-color',
  'list-style',
  'list-style-type',
]);

function transformSection(text) {
  const lines = text.split('\n');
  const out = [];
  let currentSelector = '';
  // 对单条声明注入 !important（grid-area 等结构性属性不动，只打主题对抗属性）
  const injectDecl = (decl) => {
    const m = decl.match(/^\s*([a-z-]+)\s*:/);
    if (!m) return decl;
    const prop = m[1];
    const needsImportant =
      IMPORTANT_PROPS.has(prop) ||
      // 特例：嵌套标注（划线句内标黄）的 padding-bottom 顶住主题的 mark 内边距
      (prop === 'padding-bottom' && currentSelector.includes('.u-sketch mark'));
    if (!needsImportant || decl.includes('!important')) return decl;
    const semi = decl.lastIndexOf(';');
    return decl.slice(0, semi) + ' !important' + decl.slice(semi);
  };

  for (const line of lines) {
    const t = line.trim();
    // 单行规则：selector { decl; } 同一行（如 fig-flow-loop 的 grid-area 映射）——拆两段分别变换
    if (t.includes('{') && t.includes('}') && t.includes('.prose')) {
      const brace = line.indexOf('{');
      let sel = line.slice(0, brace + 1).replaceAll('.prose ', `${SCOPE} `);
      currentSelector = sel;
      const decls = line
        .slice(brace + 1, line.lastIndexOf('}'))
        .split(';')
        .filter((d) => d.trim())
        .map((d) => injectDecl(d).trim() + ';')
        .join(' ');
      out.push(`${sel} ${decls} }`);
      continue;
    }
    const isSelectorLine = (t.endsWith('{') || t.endsWith(',')) && !t.startsWith('/*');
    if (isSelectorLine) {
      let sel = line.replaceAll('.prose ', `${SCOPE} `);
      // 特例：站点通用 mark 规则在 Obsidian 还要覆盖源码模式的 ==高亮==
      if (sel.trim() === `${SCOPE} mark {`) {
        sel = sel.replace(' mark {', ' mark,\n.markdown-source-view .cm-highlight {');
      }
      currentSelector = sel;
      out.push(sel);
      continue;
    }
    if (/^[a-z-]+\s*:/.test(t) && t.endsWith(';')) {
      out.push(injectDecl(line));
      continue;
    }
    out.push(line);
  }
  return out.join('\n').trim();
}

const body = sections.map(transformSection).join('\n\n');

// ── 3. 静态层：生成 banner（头）+ Obsidian 专属规则（尾） ──────────
const head = `/* ⚠️ 生成文件，勿手改 —— 单一真相 = jerrybobai.github.io 仓库 src/styles/global.css 的 @vault-sync 段
   重新生成：在该仓库跑 npm run sync:vault（本次生成于 ${new Date().toISOString().slice(0, 10)}）
   选择器 :is(...) 三前缀等价站点侧 .prose；background/color 类带 !important 压 Obsidian 主题 */`;

const tail = `/* ── Obsidian 专属层（global.css 无对应项） ── */
/* 源码模式 ==高亮== 走 cm-highlight，不在上方 :is() 三前缀覆盖内的场景兜底已并入 mark 规则 */

/* callout 配色对齐个人站卡片：tip=takeaway 陶土、info=term-card stone 灰 */
body {
  --callout-color-tip: 194, 109, 79;   /* #c26d4f，对齐 takeaway 卡 #f4eee1 底 + #c26d4f icon */
  --callout-color-info: 120, 113, 110; /* #78716c，对齐 term-card stone 暖灰 */
}
`;

writeFileSync(outPath, `${head}\n\n${body}\n\n${tail}`);
console.log(`✓ 已生成 ${outPath}`);
console.log(`  ${sections.length} 个 @vault-sync 段，产出 ${body.split('\n').length} 行规则体`);
