/**
 * 系列卡图标映射与配色：中英首页共用（src/pages/index.astro 与 src/pages/en/index.astro）。
 * 新系列在此登记一个贴题的 CardIcon 名称（见 CardIcon.astro 的 ICONS 表），缺省不显示图标。
 */
export const SERIES_ICONS: Record<string, string> = {
  mle: 'rocket',
  'ai-road': 'flask-conical',
  builds: 'hammer',
  kids: 'key-round',
  'ai-era': 'signpost',
  'one-person-business': 'store',
  thinking: 'brain',
  teardown: 'telescope',
};

/** 卡标题图标配色：ui-guide 分档表「卡标题图标」档——静息低饱和暖灰，卡片 hover 加深 */
export const SERIES_ICON_CLASS =
  'shrink-0 text-amber-700/70 transition-colors group-hover:text-amber-700';
