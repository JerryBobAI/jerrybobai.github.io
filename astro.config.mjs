// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://jerrybob.com',
  integrations: [
    sitemap({
      // /ideas/ 与 /tags/ 是 noindex 的 JS 跳转残页（内容已并入 /projects/ 与 /blog/），
      // 留在 sitemap 里只会在 GSC 报「已提交但被 noindex 排除」
      filter: (page) => {
        const path = new URL(page).pathname;
        return path !== '/ideas/' && path !== '/tags/';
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
