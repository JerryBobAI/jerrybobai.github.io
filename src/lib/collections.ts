import type { CollectionDef } from '../config/collections';

/** blog / blogEn 共用的最小结构约束——CollectionEntry<'blog'> 与 <'blogEn'> 都满足 */
type PostLike = {
  id: string;
  data: { pubDate: { valueOf(): number }; tags: string[]; cover?: string };
};

/**
 * 按合集定义从全量文章里取成员并排序：
 * - 默认时间倒序（手动 ids 也一样，避免配置顺序压过发布时间）
 * - order: 'asc' 的编号系列按 id 升序——发布时间可能有同日或补写番外，id 里的编号才可靠
 * - order: 'manual' 按 ids 配置序排（策展序）——只对 ids 收录有意义，tag 收集没有配置序
 * - ids 里 EN 侧缺稿的 id 自动剔除（Boolean filter）
 */
export function postsFor<T extends PostLike>(def: CollectionDef, all: readonly T[]): T[] {
  const byId = new Map(all.map((p) => [p.id, p]));
  const list = def.ids
    ? def.ids.map((id) => byId.get(id)).filter((p): p is T => Boolean(p))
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
export function collectionCover<T extends PostLike>(def: CollectionDef, posts: readonly T[]): string | undefined {
  return def.cover ?? posts[0]?.data.cover;
}

/**
 * 合集列表排序：按组内最新文章的发布时间倒序——最近活跃的合集浮上来，新增合集零维护。
 * 取 max(pubDate) 而非第一篇：编号系列（order: 'asc'）的第一篇不是最新篇。
 * memberPosts 由调用方给（博客首页是 c.posts，站首页是 c.members），键名不统一不进签名。
 */
export function sortCollections<C, P extends PostLike>(cols: readonly C[], memberPosts: (c: C) => readonly P[]): C[] {
  const latest = (c: C) => Math.max(...memberPosts(c).map((p) => p.data.pubDate.valueOf()));
  return [...cols].sort((a, b) => latest(b) - latest(a));
}
