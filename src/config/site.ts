export const SITE = {
  name: 'Jerry 的一人公司',
  tagline: '一个人，一支 AI 团队，把想法造成能用的东西',
  description: 'Jerry 的一人公司：一个人加一支 AI 团队，把想法造成能用的东西。这里写造物背后的判断、方法与踩坑；东西本身都在 One Mac · 造物间（onemac.fun）。',
  url: 'https://jerrybob.com',
  author: 'JerryBobAI',
  github: 'https://github.com/JerryBobAI',
  works: 'https://onemac.fun/works/',
} as const;

/**
 * 导航栏目。locales 标注该栏目有哪些语言版本（缺省仅中文）；
 * SiteNav 只渲染当前语言下真实存在的栏目，避免点进去 404 或被扔回另一语言。
 * 显式类型注解：条目缺 locales 字段时联合类型上取 item.locales 会报 ts(2339)。
 */
type NavItem = { href: string; key: 'nav.news' | 'nav.projects' | 'nav.blog' | 'nav.tools' | 'nav.about'; locales?: readonly ('zh' | 'en')[] };

export const NAV_ITEMS: readonly NavItem[] = [
  // 人站只留三栏：文章（人）/ 造物档案（站内索引，卡片外链物站）/ 关于（人）
  // 资讯、工具退到页脚二级入口，不再占主导航
  { href: '/blog/', key: 'nav.blog', locales: ['zh', 'en'] },
  { href: '/projects/', key: 'nav.projects', locales: ['zh', 'en'] },
  { href: '/about/', key: 'nav.about', locales: ['zh', 'en'] },
];
