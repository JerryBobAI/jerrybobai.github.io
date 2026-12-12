import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const shared = {
  title: z.string(),
  pubDate: z.coerce.date(),
  /** 实质改版日（GEO：sitemap lastmod / JSON-LD dateModified 用）；改版时手动 bump，缺省回退 pubDate */
  updated: z.coerce.date().optional(),
  tags: z.array(z.string()).default([]),
  summary: z.string(),
  /** 搜索/社交摘要专用（≤158 字符）；缺省用 summary。BaseHead 不截断，超长由 postbuild 的 seo-check 闸门拦截（2026-12-11 修正旧注释） */
  seoDescription: z.string().optional(),
  draft: z.boolean().default(false),
};

const blog = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/blog' }),
  schema: z.object({
    ...shared,
    origin: z.enum(['原创', '转载', '翻译']).default('原创'),
    source: z.string().optional(),
    cover: z.string().optional(),
    // true 时文章详情页不渲染封面大图（列表卡仍显示）——正文自带题图的文章用
    hideHero: z.boolean().default(false),
    // 文章页左上角的 hairline 线条图（图案名对应 @lucasmarkes/hairline 的导出函数）
    figure: z.string().optional(),
  }),
});

// 英文文章线：slug 与中文版一致时，语言切换器和 hreflang 自动互指
const blogEn = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/blog-en' }),
  schema: z.object({
    ...shared,
    cover: z.string().optional(),
    // 与中文版同义：true 时详情页不渲染封面大图（正文自带题图的文章用）
    hideHero: z.boolean().default(false),
    figure: z.string().optional(),
    // 对应中文版路径，如 /blog/die-daily/
    translatedFrom: z.string().optional(),
  }),
});

const ideas = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/ideas' }),
  schema: z.object({
    ...shared,
    status: z.enum(['种子', '验证中', '已验证', '搁置']).default('种子'),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/projects' }),
  schema: z.object({
    ...shared,
    kind: z.enum(['实战项目', '在线产品']).default('实战项目'),
    // 站内相对路径（如 /die-daily/）或完整外链均可
    link: z.string().optional(),
    // 对应的站内文章（如 /blog/die-daily/）；首页造物卡作品名优先链文章（2026-12-11）
    article: z.string().optional(),
    status: z.enum(['进行中', '已上线', '维护中', '已归档']).default('进行中'),
    cover: z.string().optional(),
    // 卡片统计行（如「30 关」「每关 3 目标」）
    stats: z.array(z.string()).default([]),
    // 卡片 CTA 文案（默认「查看详情」）
    cta: z.string().optional(),
  }),
});

// 英文项目档案线：slug 与中文版一致；kind/status 枚举用英文值（页面直接渲染，status 走 uppercase kicker 样式）
const projectsEn = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/projects-en' }),
  schema: z.object({
    ...shared,
    kind: z.enum(['build', 'product']).default('build'),
    // 站内相对路径（如 /en/blog/die-daily/）或完整外链均可；EN 侧 article 优先指 EN 文章
    link: z.string().optional(),
    article: z.string().optional(),
    status: z.enum(['in progress', 'live', 'maintenance', 'archived']).default('in progress'),
    cover: z.string().optional(),
    stats: z.array(z.string()).default([]),
    cta: z.string().optional(),
  }),
});

export const collections = { blog, blogEn, ideas, projects, projectsEn };
