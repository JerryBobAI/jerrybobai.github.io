// 滚动位置记忆（2026-12-11）：离开前记下「返回目标 URL → 纵向位置」，回到该 URL 时还原。
// key 按目标 URL 分条（per-URL）：合集列表、合集详情、标签视图各自的返回位置互不覆盖。
// 不能只靠浏览器原生恢复：返回后封面图懒加载让文档高度后变，先滚会被钳住——
// 所以恢复时 rAF、window load、兜底定时各校正一次，直到图片就位落点才稳。

export const SCROLL_KEY = 'blog:return-scroll';

/** 记录「回到 target 这个 URL 时应恢复的滚动位置」（取当前 scrollY） */
export function rememberScroll(target: string) {
  sessionStorage.setItem(SCROLL_KEY + target, String(window.scrollY));
}

/** 以当前页 URL（pathname+search）为返回目标记录位置 */
export function rememberScrollHere() {
  rememberScroll(location.pathname + location.search);
}

/** 回到本页时还原位置（无记录时什么都不做） */
export function restoreScrollHere() {
  const key = SCROLL_KEY + location.pathname + location.search;
  const raw = sessionStorage.getItem(key);
  if (raw === null) return;
  sessionStorage.removeItem(key);
  const y = parseInt(raw, 10) || 0;
  if (!y) return;
  const jump = () => window.scrollTo(0, y);
  requestAnimationFrame(jump);
  window.addEventListener('load', jump, { once: true });
  setTimeout(jump, 500);
}
