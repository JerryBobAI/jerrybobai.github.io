// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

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
    }),
  ],
  i18n: {
    defaultLocale: 'zh',
    locales: ['zh', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  vite: { plugins: [tailwindcss()] },
});
