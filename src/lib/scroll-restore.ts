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

// —— 语言切换的滚动保留（2026-12-13）——
// 切走时给对侧孪生页写「滚动比例」，对侧落地消费恢复。中英两版文章独立成文、
// 长度不同，比例（而非像素）是对齐的可行上限——章节级近似，对照阅读够用。
const LANG_SCROLL_KEY = 'blog:lang-scroll';

/** 语言切换离开前：把当前滚动比例写给 twin（对侧孪生页的 pathname） */
export function rememberLangScroll(twinPath: string) {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (max > 0) sessionStorage.setItem(LANG_SCROLL_KEY + twinPath, String(window.scrollY / max));
}

/** 语言切换落进来：按对侧记下的比例恢复（一次性，读完即删——直连访问不误跳） */
export function restoreLangScrollHere() {
  const key = LANG_SCROLL_KEY + location.pathname;
  const raw = sessionStorage.getItem(key);
  if (raw === null) return;
  sessionStorage.removeItem(key);
  const ratio = parseFloat(raw);
  if (!Number.isFinite(ratio) || ratio <= 0) return;
  // 懒加载封面/插图会让文档高度后变，同 scroll-restore：rAF、load、兜底定时各校正一次
  const jump = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max > 0) window.scrollTo(0, Math.round(ratio * max));
  };
  requestAnimationFrame(jump);
  window.addEventListener('load', jump, { once: true });
  setTimeout(jump, 800);
}
