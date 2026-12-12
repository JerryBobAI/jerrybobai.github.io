# jerrybob.com UI 与布局规范

> 目的：沉淀全站视觉与交互规则，以及每条规则背后的裁决理由。改任何页面的样式、加新页面前先对照本文；定了新规则也落回本文，避免同样的议题反复重议。

---

## 一、设计总纲

**静息黑白灰，hover 变暖。**

全站静息态只用白底（`bg-white`）+ 深灰字（`text-slate-900`）+ 浅灰辅助（`slate-500/400`）；暖色（amber/stone）只出现在**交互反馈**里——鼠标碰到哪儿，哪儿变暖。这是 2026-12 首页改版定下的总纲，起因是文章正文低饱和暖底与首页高饱和 amber 文字并存显得突兀，最终收敛成这套语言。

**唯一例外（2026-12-13）**：卡标题小图标（`CardIcon`）静息用 `amber-700/70` 低饱和暖灰——约 20px 的小面积图腾不与正文抢，却能压住纯文字卡的单调感；例外仅限这种「小图腾」形态，静息彩色文字仍然禁止。

暖色三档分工：

| 档位 | 色值 | 用在哪 |
|---|---|---|
| 深 | `amber-800` | prose 正文文字链接（有下划线，语义最强） |
| 中 | `amber-700` | 导航、功能链接、TOC、CTA、按钮文字 |
| 浅 | `stone-200/70`、`stone-100` | 卡片阴影、返回按钮底色 |

## 二、全局规则

- **容器两档**：`width="wide"` = `max-w-6xl`（首页/列表页/文章详情）；默认 narrow = `max-w-3xl`。BaseLayout 的 Props 里选。
- **动效统一**：`transition-colors` / `transition-all` + `duration-300`；卡片 hover 上浮 `-translate-y-1` + 暖阴影；封面图 `group-hover:scale-[1.03]`；CTA 箭头 `group-hover:translate-x-1`。
- **链接下划线**：全局 `text-underline-offset: 4px`，避开 g/y/p 下延字母的视觉断裂；文章正文另有 scoped 规则不受影响。
- **字体基调**：默认 Tailwind 字体栈；元信息行用 `font-mono text-xs uppercase tracking-widest text-slate-400`。
- **中英双线**：中文 `/` 无前缀，英文走 `/en/`；同 slug 互指 hreflang；无翻译时语言切换回落对方入口页（LangSwitch 的 `alternateUrl` 缺省逻辑），绝不造 404。
- **日期格式**：数据与显示均为 `YYYY-MM-DD`；造物志卡面显示 `YYYY.MM.DD`。

## 三、Hover 暖色分档表

| 元素 | 静息 | Hover |
|---|---|---|
| prose 正文链接 | 深色 + 下划线 | `hover:text-amber-800` |
| 导航/功能链接/TOC/CTA | 深色或 `slate-500/600` | `hover:text-amber-700` |
| 描边按钮（次按钮） | `border-stone-300`，描边**不动** | 文字变暖 `hover:text-amber-700` |
| 描边 chip/标签 | `border-slate-200` | 文字变暖 `hover:text-amber-700`（描边不动，2026-12-12 与描边按钮同规，全站 11 处 `hover:border-stone-400` 已清除） |
| 主按钮（实心） | `bg-stone-900` | `hover:bg-amber-800/85` + 上浮 + 阴影 |
| 卡片 | 白底描边 | `-translate-y-1` + `shadow-stone-200/70` + 标题变暖 |
| 卡标题图标（`CardIcon`） | `amber-700/70` 低饱和暖灰（总纲唯一例外） | 随卡片 hover 加深 `amber-700`，与卡 CTA 同步（`group-hover`） |
| BackLink 圆形箭头 | `slate-400` | `hover:bg-stone-100` + `hover:text-amber-700` |
| 左上角站名 | — | **无 hover**（裁决：站名是身份不是链接动作） |

语义细则（三条，都来自用户裁决）：

1. **卡内 CTA 静息淡化**：卡片尾部的「查看全部 →」静息用 `slate-500`（参考 hero 链接淡化），卡内条目标题保持深色不跟着淡。
2. **`:has()` 条目互斥**：悬停卡内具体条目时，CTA 退回 `slate-500` 并去下划线——此刻用户语义是「进这一篇」而非「进全部」。实现在各页 `<style>` 块：`.card-block:has(.item-link:hover) .card-cta { ... }`。
3. **按钮 hover 四轮迭代结论**：描边按钮的 hover 是「文字变色、描边不动」（`amber-400` 太亮、`amber-400/60` 发白、`amber-800` 太深都被否）；主按钮实底 hover 用 `amber-800/85` 透明度版本。

## 四、三种布局骨架

1. **Hero 双栏**（首页专用）：左标题 + 按钮，右 hairline 线稿图，`sm:grid-cols-2`；hero 图压扁为 `aspect-ratio: 2/1` 与文字等高。
2. **正文 + 右栏**（文章/关于/造物志/标签/工具）：`grid-cols-[minmax(0,1fr)_20rem]`，右栏 `hidden lg:sticky lg:top-28 lg:block`。文章页右栏收窄为 `11rem` 且 `xl` 才显示。
3. **卡片网格**（列表类）：`md:grid-cols-2`，`rounded-2xl` 描边卡。

右栏内容是 hairline 线稿图或索引/目录。hairline 图案分布：首页 `terrain`、关于 `cabinet`、造物志 `stack`、标签 `hub`、工具 `rebuild`、点子 `exploded`、文章页由 frontmatter `figure` 字段指定（图案表见文章页 script 的 figures 映射）。

文章页右栏特殊机构：**hairline 图与 TOC 同 grid-area（`[grid-area:1/1]`）叠放**，IntersectionObserver 监听 h1——标题可见时显示线稿图，滚出去切换成目录（`opacity-0` + `pointer-events-none` 互换）。

## 五、页面清单

| 页面 | 骨架 | 要点 |
|---|---|---|
| `/` | Hero + 两卡 + 系列区 | 造物卡作品名优先链文章（projects 的 `article` 字段）；系列连载**无外层大卡**（外层不可点不悬浮却包着可悬浮小卡是层级矛盾，2026-12-11 拆掉） |
| `/blog/` | 标题行 + ViewSwitch | 三视图：文章卡/合集/标签，URL 记态 `?view=&tag=&page=`；标签云限高（`max-h-36`）滚动；分页前端切片（全量 SSR） |
| `/blog/[slug]` | wide + 右栏 11rem | 顺序：返回箭头+h1 → meta → 标签 chip → 合集归属 → 封面 → prose → 分享条 → 系列导航 → 作者卡 → 接着读。TOC 滚动高亮用 scroll+160px 扫描线（不用 IntersectionObserver：scroll-margin 让锚点停在带区外，高亮无法跟随） |
| `/blog/collection/[slug]` | 卡片网格 | 成员编号 `01 02`（编号系列）；`?from=collection/<slug>` 带来源；滚动记忆 |
| `/about/` | 正文+右栏 | 个人卡（头像+外链组）→ 工作坊图 → 三节文字 |
| `/projects/` | 标题行 + 双视图 | 造物按 `kind` 分组卡；点子按 `status` 分组纯文字；`?view=ideas` 记态 |
| `/log/` | 正文+右栏 | 周卡固定骨架：`#id` 徽章/区间/日期 + 主打/交付/数字/备注；标签 chip 页内过滤；右栏 `#id` 索引。归档入口只在本页页脚显示 |
| `/news/` | 卡片网格 | 分类 chip 过滤 + 排序下拉，全部外链 |
| `/tools/` | 正文+右栏 | 简单列表；工具本体独立成页按需加载 |
| `/404` | 居中单栏 | 双按钮沿用 hover 体系 |
| `/en/*` | 同构 | Essays + Featured work 两卡 |
| `/ideas/`、`/tags/*` | 重定向壳 | 旧地址跳新视图（见第十节） |

## 六、通用组件规范

- **卡片**：`rounded-2xl border-slate-200 bg-white`；整卡可点 = absolute inset-0 链接 + `pointer-events-none` 保护图区/标签区（标签要单独 `relative z-10`）。
- **卡片头元信息**：`font-mono text-xs uppercase tracking-widest text-slate-400`。
- **CTA 尾行**：`mt-auto pt-5` 沉底，「文字 + →」。
- **ViewSwitch**：胶囊双按钮 `rounded-full border p-0.5`；选中 `border-slate-900 bg-slate-900 text-white`，未选 `border-transparent text-slate-600`；`aria-pressed` 驱动。
- **chip 过滤器**：圆角胶囊；选中 = 黑底白字（log 页用 `data-[active]:` 变体，blog 页脚本换类，语义一致）。
- **分享条/按钮组**：`flex flex-wrap gap-3`，描边按钮统一 `rounded-lg border-slate-300 px-3 py-1.5`。

## 七、正文 prose 特殊块（global.css）

| 类 | 用途 |
|---|---|
| `mark` / `hl-data` / `u-sketch` | 荧光笔黄 / 数据橘底 / 手绘波浪划线，三档强调递进 |
| `term-card` | 术语词条四件套纸卡 |
| `check-table` | 体检表：stone 表头 + amber 缺口列 |
| `takeaway` | 带走卡：淡 amber 边 + 书签 icon 前缀 |
| `series-list` | 系列坐标纸卡（文末导航表） |
| `ref-list` | 出处列表：退灰弱下划线，hover 恢复；**块前必须加 H2 标题做语义边界**（含姊妹篇/延伸条用「出处与延伸」，纯来源用「出处」；EN 统一 "Sources and Further Reading"）——不加标题会和正文列表黏连误读（2026-12-13 candy 实锤，kids 系列 8 篇存量同日补齐）。条目惯例：`作者 — [*作品名*（年份）](链接)`，转述源/姊妹篇用角色前缀（「方法论中文转述源 —」「姊妹篇 —」） |
| `lab` | 可运行实验卡：纸底代码区（textarea 透明叠高亮层）+ 陶土 Run + 输出面板 + 端点 dialog |
| `blockquote` | 对话块：去伪斜体伪引号，stone 纸卡 |
| `fig-note` | 图注：小一号 stone 灰 |
| 行内 code | GitHub 式浅底圆角 |

以上块都在 markdown 里手工 `<div class="...">` 包裹，样式收口在 global.css，不改 typography 主题本体。

## 八、内容与图片规范（SEO/GEO 另见 `docs/geo-seo-guide.md`）

**frontmatter（blog schema）中影响 UI 的字段**：

- `cover` 3:2（900×600）；构建脚本为每张生成 `-480.webp` 变体；列表页 `srcset` 双档 + `sizes`。文章页封面是 LCP 图：`fetchpriority="high"`、首屏外才 `loading="lazy"`。
- **封面一律 `/am-image` 生成统一风格，不用产品截图**（2026-12-12 裁决）：铅笔素描故事书插画——warm cream 纸底 + 棕色铅笔线稿 + 主体局部琥珀橙点缀（提示词锚点：`Pencil sketch storybook illustration on warm cream paper … amber-orange color accents only on …`），`--aspect-ratio 3:2 --quality medium` 直出后 `sips` 缩 900×600 + `cwebp` 出双变体。多生成两张候选时**核对画面里的细节是否经得起推敲**（实锤：一张候选把 72+16=88 打了叉，数学硬伤，家长读者会抓包；另一张 81−37=45 才打叉，选它）。
- `hideHero: true` 用于正文自带题图的文章（列表卡仍显示封面，详情页不重复）。
- `figure` 指定文章页右栏 hairline 图案名。

**正文插图（图文并茂，2026-12-12 裁决）**：

文章尽量图文并茂——核心反差、机制、产品结构优先配一张图帮读者理解，别让长文纯文字硬扛。两种载体：

- **手写 SVG（对比/流程/结构示意）**：对齐 `ai-road` 系列惯例——外层 `<div style="margin:2rem 0">`；`viewBox="0 0 760 300"` + `width="100%"`；`role="img"` + 中文 `aria-label`；`#faf9f6` 圆角底；描边 `#d6d3cd`、主字 `#44403c`、辅助 `#a8a29e`；琥珀强调框 `#f2e7d2` + 边 `#c26d4f` + 主字 `#7e4630` bold；标题 serif 20px、框内正文 sans 14px。
- **markdown 管道表格（机制浓缩/对照总结）**：typography 默认样式，先例 `ai-road-00` 组件表。

**红线：HTML 块内禁空行。** CommonMark 的 HTML 块遇空行即终止，后半段带缩进的源码会被解析成缩进代码块（`<pre>`），既不渲染成图还把页面撑出横向滚动（2026-12-12 实锤：SVG 中段两个排版空行让下半张图变成 dark 代码块，article 被撑到 1246px）。

**红线：加粗别跨全角标点。** `**加粗**` 的起止紧贴全角标点（`，。？！（）`）时渲染器定界失败，正文出现字面 `**`（2026-12-13 用户截图实锤，两处）。写作时加粗段内避免全角标点贴边；发布前用「按 `**` 配对切分取奇数段」的解析器自检（注意别写成匹配段间文本的假阳性版本）。

插图后验证三件套（headless 探针 + 截图目检）：① `.prose pre` 数量为 0；② `document.scrollWidth` ≤ 视口宽；③ 各 SVG 宽高比 ≈ 760/300。

**SEO 侧字段与规则**（`seoDescription`、`origin/source` 校验、canonical/OG/hreflang、jsonLd 分工、收录范围与 robots/sitemap 决策）已整体迁至 **`docs/geo-seo-guide.md`**，本文不再双头维护。

## 九、导航口径与 i18n 指针

- **导航三栏**：文章（双语）/ 造物档案 / 关于（双语）。资讯、工具退到页脚二级入口（裁决：人站只留核心三栏，避免导航膨胀）。
- **i18n 实现规则整体迁至 `docs/i18n-guide.md`**（语言架构、alternates 接线、blog-en 翻译线、已知坑、双语 Checklist），本文不再双头维护。

## 十、交互状态与迁移模式

- **URL 记态**：视图开关一律 `history.replaceState` 写 query（`?view=`/`?tag=`/`?page=`），落地即恢复；`display:none` 容器里的 hairline 图**首次切入该视图才初始化**（拿不到尺寸）。
- **滚动恢复**（`src/lib/scroll-restore.ts`）：离开前 `rememberScrollHere()` 按目标 URL 分条存 sessionStorage；返回时还原。**必须三次校正**（rAF / window load / 500ms 兜底）——返回后封面懒加载让文档高度后变，先滚会被钳住。
- **旧地址重定向壳**：`/ideas/`、`/tags/` 用「同步 JS replace + query 透传 + meta refresh 兜底 + noindex」模式迁到新视图；跳转目标补上视图参数（`&view=ideas`/`&view=tags`）。
- **返回来源标记**：从过滤态/合集点进文章时动态改 href 带 `?from=<来源>`，文章页返回时按来源恢复过滤态与页码。

## 十一、已知坑与实现注意

- **hairline 与 Tailwind @layer**：库经 `adoptedStyleSheets` 注入 `:where([data-hairline]) { position: relative }`，未分层规则能压过 `@layer utilities` 的 `.fixed`——fixed 不能放 hairline 容器同一元素上，要包一层外框。
- **Rollup namespace 砍绑定**：`import * as hairline` 后按名字动态索引会落空（未被静态引用的导出被砍）——必须具名 import 全部图案再建映射表（文章页 figures 写法）。
- **行内 code 反引号**：typography 主题默认 `::before/::after content:""` 会让表格里的 code 两侧显示字面反引号——global.css 已 `content: none !important` 清掉，别删。
- **GoatCounter**：无 cookie 统计；BaseLayout 里的出口监听把站外点击（`ext-<host>`）和子站入口点击（`sub-<名>`，SUBS 列表口径）记成事件——新增子站要同步更新 SUBS 数组。
- **`scroll-margin-top: 5rem`**：prose h2/h3 锚点跳转不被 sticky 头裁掉，动 TOC 逻辑时别动它。

## 十二、新页面 Checklist

加新栏目/页面时过一遍：

1. BaseLayout `width` 选档；`jsonLd` 配类型；`title`/`description` 命名
2. 双语？→ 按 `docs/i18n-guide.md` 第七节走（`alternates` 双向传 + 字典补 key + NAV_ITEMS 配 locales）；不做英文则 `NAV_ITEMS.locales` 不含 en（或干脆只进页脚）
3. 入口位置：主导航三栏已满，新栏目先进页脚二级
4. hover 体系：对照第三节分档表，不引入冷色 hover、不新增静息彩色
5. 列表页 → 卡片网格骨架 + ViewSwitch；详情页 → 正文+右栏骨架（右栏 hairline 图选一个没撞的图案）
6. SEO/GEO：收录范围、head 元素、长度闸门对照 `docs/geo-seo-guide.md`；旧地址存在则加重定向壳

## 十三、验证口径（改 UI 后怎么验）

流程：`npm run build`（postbuild 自动跑 seo-check 闸门）→ `python3 -m http.server 4323` 伺服 `dist/`（**改 src 必先 build，伺服的是产物不是源码**）→ Playwright headless 断言/截图。

- **Playwright 本机不在全局**：ESM 直接绝对路径 import 借用 `~/Workspace/Creation/cat-chores/node_modules/playwright/index.mjs`（NODE_PATH 对 ESM 无效）。
- **模拟 hover 再断言样式**：`page.mouse.move(x, y, { steps: 8 })` 后等 `duration-300` 过完再读样式；多步移动先落在远处再移入，避免命中 transition 起点。
- **Tailwind v4 断言三坑**：
  1. `hover:-translate-y-0.5` 等上浮效果查 `getComputedStyle` 的 **`translate` 属性**（如 `0px -2px`）——查 `transform` 恒为 `none`，会误判成没生效；
  2. `boxShadow` 多层逗号分隔，取 `split('), ').pop()` 末段比对；
  3. `:has()` 规则（CTA 退灰）是样式表层，直接对目标元素 computed style 断言即可，别查伪类本身。
- **hairline 的 stroke 在 CSSOM 注入层**：引擎经 adoptedStyleSheets 注入、path 无内联 style——判断某线是否带样式要用 `getComputedStyle` 或按 class 找，`querySelector('[style]')` 选不到。
- **测试一律 headless 后台跑，截图贴路径**；只有需要用户亲眼裁决的图才 `open`（全局纪律，此处复述防漏）。
- 无人看的中途验证图落 `/tmp`，不落仓库。
