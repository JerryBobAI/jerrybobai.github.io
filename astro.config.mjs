// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { defineHastPlugin } from 'satteri';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// GEO：sitemap 带 lastmod——AI/搜索引擎更爱引用近 12 个月发布或改过的页面。
// 从各集合 frontmatter 提取 pubDate / updated（实质改版日，改版时手动 bump），
// 建路径 → 日期表，serialize 时逐条挂上；draft 文章扫进来也无害（页面不存在，URL 对不上）
const here = path.dirname(fileURLToPath(import.meta.url));
const lastmodByPath = new Map();
const scan = (dir, urlPrefix) => {
  for (const f of readdirSync(path.join(here, 'src/content', dir))) {
    if (!f.endsWith('.md')) continue;
    const text = readFileSync(path.join(here, 'src/content', dir, f), 'utf8');
    const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    const pub = fm.match(/^pubDate:\s*(.+)$/m)?.[1];
    if (!pub) continue;
    const upd = fm.match(/^updated:\s*(.+)$/m)?.[1];
    lastmodByPath.set(`${urlPrefix}${f.replace(/\.md$/, '')}/`, (upd ?? pub).trim());
  }
};
scan('blog', '/blog/');
scan('blog-en', '/en/blog/');
scan('projects', '/projects/');

// 管道表格包横滑 wrapper（2026-12-15）：单元素上「外盒钳制+滚动」与「内盒 max-content 排列」
// 不可兼得（fit-content 钳制挤压短列竖排 → width:max-content 又撑破页面，两次实锤），
// 正解是滚动职责移到 wrapper：表格列保持自然宽，超宽时 wrapper 出横滑条。
// Sätteri hast 插件（Astro 7 默认管线，旧 markdown.rehypePlugins 已废）——ctx.wrapNode
// 把 table 包成 div.table-scroll 的第一个孩子
const rehypeTableScroll = defineHastPlugin({
  name: 'table-scroll',
  element: {
    filter: ['table'],
    visit(node, ctx) {
      ctx.wrapNode(node, {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-scroll'] },
        children: [],
      });
    },
  },
});

export default defineConfig({
  site: 'https://jerrybob.com',
  integrations: [
    sitemap({
      // /ideas/ 是 noindex 的 JS 跳转残页（内容已并入 /projects/）；
      // /tags/* 自 2026-12-08 起整体 noindex（标签交互已并入 /blog/?view=tags）；
      // /docs/* 自 2026-12-11 起整体出 SEO/GEO（旧文归档，入口只留造物志页底），
      // 留在 sitemap 里只会在 GSC 报「已提交但被 noindex 排除」
      filter: (page) => {
        const path = new URL(page).pathname;
        return path !== '/ideas/' && !path.startsWith('/tags/') && !path.startsWith('/docs/');
      },
      serialize(item) {
        const date = lastmodByPath.get(new URL(item.url).pathname);
        if (date) item.lastmod = new Date(date).toISOString();
        return item;
      },
    }),
  ],
  i18n: {
    defaultLocale: 'zh',
    locales: ['zh', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  markdown: { processor: satteri({ hastPlugins: [rehypeTableScroll] }) },
  vite: { plugins: [tailwindcss()] },
});
