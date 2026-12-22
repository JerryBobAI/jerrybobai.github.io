export const SITE = {
  name: 'Jerry｜一个人的造物实验室',
  tagline: '因好奇而创造，因挑战而着迷。',
  description: '从工程师到技术管理者，再到独立造物者。Jerry 用游戏和工具的真实开发记录，分享如何与 AI 分工、取舍和测试，把原型做成能用的产品。',
  url: 'https://jerrybob.com',
  author: 'JerryBobAI',
  github: 'https://github.com/JerryBobAI',
  works: 'https://onemac.fun/works/',
  worksEn: 'https://onemac.fun/en/works/',
} as const;

/**
 * 导航栏目。locales 标注该栏目有哪些语言版本（缺省仅中文）；
 * SiteNav 只渲染当前语言下真实存在的栏目，避免点进去 404 或被扔回另一语言。
 * 显式类型注解：条目缺 locales 字段时联合类型上取 item.locales 会报 ts(2339)。
 */
type NavItem = { href: string; key: 'nav.news' | 'nav.projects' | 'nav.blog' | 'nav.skills' | 'nav.tools' | 'nav.about'; locales?: readonly ('zh' | 'en')[] };

export const NAV_ITEMS: readonly NavItem[] = [
  { href: '/projects/', key: 'nav.projects', locales: ['zh', 'en'] },
  { href: '/blog/', key: 'nav.blog', locales: ['zh', 'en'] },
  { href: '/news/', key: 'nav.news', locales: ['zh', 'en'] },
  { href: '/skills/', key: 'nav.skills', locales: ['zh', 'en'] },
  { href: '/about/', key: 'nav.about', locales: ['zh', 'en'] },
];
