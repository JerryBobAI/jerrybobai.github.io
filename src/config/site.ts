export const SITE = {
  name: 'Jerry 的造物间',
  tagline: '我用代码造一切',
  description: 'Jerry 的造物间：我用代码造一切——文章、点子、实战项目、在线产品与工具。',
  url: 'https://jerrybobai.github.io',
  author: 'JerryBobAI',
  github: 'https://github.com/JerryBobAI',
} as const;

/**
 * 导航栏目。locales 标注该栏目有哪些语言版本（缺省仅中文）；
 * SiteNav 只渲染当前语言下真实存在的栏目，避免点进去 404 或被扔回另一语言。
 * 显式类型注解：条目缺 locales 字段时联合类型上取 item.locales 会报 ts(2339)。
 */
type NavItem = { href: string; key: 'nav.news' | 'nav.projects' | 'nav.blog' | 'nav.tools' | 'nav.about'; locales?: readonly ('zh' | 'en')[] };

export const NAV_ITEMS: readonly NavItem[] = [
  // 标签并入文章页（视图开关）、点子并入项目页，不再单列 tab
  { href: '/news/', key: 'nav.news' },
  { href: '/projects/', key: 'nav.projects' },
  { href: '/blog/', key: 'nav.blog', locales: ['zh', 'en'] },
  { href: '/tools/', key: 'nav.tools' },
  { href: '/about/', key: 'nav.about', locales: ['zh', 'en'] },
];
