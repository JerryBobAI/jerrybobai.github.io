import type { CollectionEntry } from 'astro:content';
import type { CollectionDef } from '../config/collections';

type Post = CollectionEntry<'blog'>;

/**
 * 按合集定义从全量文章里取成员并排序：
 * - 默认时间倒序（手动 ids 也一样，避免配置顺序压过发布时间）
 * - order: 'asc' 的编号系列按 id 升序——发布时间可能有同日或补写番外，id 里的编号才可靠
 * - order: 'manual' 按 ids 配置序排（策展序）——只对 ids 收录有意义，tag 收集没有配置序
 */
export function postsFor(def: CollectionDef, all: readonly Post[]): Post[] {
  const byId = new Map(all.map((p) => [p.id, p]));
  const list = def.ids
    ? def.ids.map((id) => byId.get(id)).filter((p): p is Post => Boolean(p))
    : def.tag
      ? all.filter((p) => p.data.tags.includes(def.tag!))
      : [];
  if (def.order === 'manual') return list;
  // 不用 Array.sort 原地改传入数组
  return [...list].sort((a, b) =>
    def.order === 'asc'
      ? a.id.localeCompare(b.id, 'en', { numeric: true })
      : b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
}

/** 合集卡封面：显式配置优先，否则用组内第一篇的封面 */
export function collectionCover(def: CollectionDef, posts: readonly Post[]): string | undefined {
  return def.cover ?? posts[0]?.data.cover;
}
