import { SITE } from '../config/site';

/** 站点支持的 locale；中文为默认，路径无前缀，英文走 /en/ 前缀 */
export const LOCALES = { zh: '中文', en: 'English' } as const;
export type Locale = keyof typeof LOCALES;
export const DEFAULT_LOCALE: Locale = 'zh';

/** <html lang> 属性值 */
export const HTML_LANG: Record<Locale, string> = { zh: 'zh-CN', en: 'en' };

/** og:locale（Facebook 格式，下划线分隔） */
export const OG_LOCALE: Record<Locale, string> = { zh: 'zh_CN', en: 'en_US' };

/** 各语言站名展示形式（品牌名中文不变，英文用译名） */
export const SITE_NAME: Record<Locale, string> = { zh: SITE.name, en: "Jerry's Solo Build Lab" };

/**
 * UI 字符串字典。key 全站唯一，中文是基准集——新增 key 先补 zh 再补 en。
 */
const UI = {
  zh: {
    'site.tagline': SITE.tagline,
    'nav.aria': '主导航',
    'nav.news': '资讯',
    'nav.projects': '造物',
    'nav.skills': '技能',
    'nav.blog': '文章',
    'nav.tools': '工具',
    'nav.about': '关于',
    'footer.archive': '文章归档',
    'footer.news': '资讯',
    'footer.tools': '工具',
    'footer.stats': '统计',
    'langswitch.label': '中文',
    'langswitch.title': 'Switch to English',
  },
  en: {
    'site.tagline': 'Build for curiosity. Stay for the challenge.',
    'nav.aria': 'Main navigation',
    'nav.news': 'News',
    'nav.projects': 'Builds',
    'nav.skills': 'Skills',
    'nav.blog': 'Blog',
    'nav.tools': 'Tools',
    'nav.about': 'About',
    'footer.archive': 'Archive',
    'footer.news': 'News',
    'footer.tools': 'Tools',
    'footer.stats': 'Stats',
    'langswitch.label': 'EN',
    'langswitch.title': '切换到中文',
  },
} as const;

export type UiKey = keyof typeof UI['zh'];

/** 按语言取 UI 字符串；某语言缺 key 时回落中文 */
export function useTranslations(locale: Locale) {
  return (key: UiKey): string => UI[locale][key] ?? UI[DEFAULT_LOCALE][key];
}

/**
 * 拼出带 locale 前缀的路径：默认语言无前缀，其余语言加 /en 前缀。
 * 注意：仅当对应语言的页面真实存在时才用它生成链接（切换器语义）。
 */
export function localePath(path: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE) return path;
  return `/en${path === '/' ? '' : path}`;
}
