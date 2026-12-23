# jerrybob.com i18n 与双语规范

> 目的：沉淀英文线的实现模式、接线方式与坑。加英文页面、翻译文章、改语言切换前先对照本文；定了新规则落回本文。SEO 侧（hreflang 的搜索引擎语义、收录联动）见 `docs/geo-seo-guide.md`，本文不重复。

---

## 一、总纲：两站两种模式

个人站与造物站（onemac.fun）的语言方案**刻意不同**，按页面性质选型，不强行统一：

| 站点 | 模式 | 适用 | 权威文档 |
|---|---|---|---|
| 个人站 | **`/en/` 路径前缀式**——构建期双份 HTML，真双语内容，SEO 双线（hreflang 互指） | 内容站：文章、关于、列表页 | 本文 |
| 造物站 | **`?lang=en` 参数式**——同一 HTML 运行时切文案（quiz 件三元内联字典、3D 件 `data-en` 属性），档案页另走 `/en/` 目录 | 可玩页、单文件游戏页 | one-mac 仓 `docs/i18n-guide.md` |

为什么不同：个人站页面是给搜索引擎看的内容页，需要独立 URL 的英文版本；造物站可玩页是单文件应用，运行时切换成本远低于双份构建。**代价要想清楚**：query 参数变体不被 Google 当作独立语言版本（官方只认 dedicated URL + hreflang 三种声明方式，都覆盖不到 `?lang=en`）——参数式英文是 UX 不是 SEO，英文获客必须靠独立 URL 的 `/en/` 页面承担（两站同理）。

## 二、语言架构（`src/i18n/ui.ts`）

全部语言常量与工具函数收口在这一个文件：

- **`LOCALES`**：`zh`（默认，路径无前缀）/ `en`（走 `/en/` 前缀）。
- **`localePath(path, locale)`**：默认语言返回原路径，其余加 `/en` 前缀。**仅当对应语言的页面真实存在时才用它生成链接**——导航等固定入口可用，动态内容链接不可用（见第四节 hasEn 判断）。
- **`useTranslations(locale)`**：返回 `t(key)`；某语言缺 key 时**静默回落中文**。
- **字典纪律**：key 全站唯一；**中文是基准集**——`UiKey` 类型从 `UI.zh` 推导，新 key 不进 zh 直接编译报错，不进 en 只会运行时回落（UI 上出现中英混杂 = en 漏 key，回 ui.ts 补）。所以「先补 zh 再补 en」是类型约束，不是习惯。
- **常量表**：`HTML_LANG`（`zh-CN`/`en`，出 `<html lang>`）、`OG_LOCALE`（`zh_CN`/`en_US`）、`SITE_NAME`（品牌名中文不变，英文用 "Jerry's Solo Build Lab"）。

**EN 品牌名统一**：英文站身份名全站只此一个——`SITE_NAME.en` = "Jerry's Solo Build Lab"（2026-12-21 定位更新 commit `4261570` 定名；此前 2026-12-13 裁决曾定为 "Jerry's One-Person Company"，改名时全站代码已同步，文档随更），三处报名字段必须一致：

1. 左上角站名（SiteNav，走 `SITE_NAME[locale]`）与 og:site_name（BaseHead，同样走 `SITE_NAME[locale]`，**不得写死 `SITE.name`**——那会往 EN 页喂中文名，2026-12-13 实锤过 `en/projects` 标签页标题中英混杂）；
2. EN 页面 `<title>` 尾缀统一 `· Jerry's Solo Build Lab`（文章/合集/列表页一致）；尾缀 24 字符，文章标题本体预算 = 65 − 24 = **41 字符**（闸门见 geo-seo-guide）。历史上曾用短尾缀 "Jerry's Workshop" 换预算（本体 46），裁决后废弃——全站（含 jsonLd name、转义写法 `Jerry\'s`）不得再出现 Workshop 残留；
3. jsonLd 的站点/面包屑 name 用同一英文名。

曾考虑过缩写 "Jerry's OPC"：否决——无语义、有工业协议歧义、丢 "one-person company" 核心关键词，站名是全站权重最高的关键词位。

## 三、双语页面接线：`alternates` 一 prop 两用

BaseLayout 的 `alternates` prop（`{ zh: 路径, en: 路径 }`）**同时管两件事**，这是全站双语接线的核心设计：

1. **head 里输出 hreflang**：`{alternates && ...}` 逐语言出 `<link rel="alternate" hreflang>`——**不传就不输出**，没有对应翻译的页面不出 hreflang（不出指空的声明）。传了 `alternates.zh` 时 BaseLayout **自动追加一行 `hreflang="x-default"`** 指向中文版（语言不匹配时的兜底页，Google 官方推荐；2026-12-11 补）。产物形如 `/about/` 出三行：`zh-CN` + `en` + `x-default`（都指 zh 路径）。
2. **语言切换器指向**：BaseLayout 取 `alternates[另一语言]` 作为 `alternateUrl` 传给 SiteNav → LangSwitch。**缺省时切换链接回落另一语言的入口页**（`/` 或 `/en/`），绝不造 404。
3. **切换器标签显示当前语言**（2026-12-13 用户裁决）：按钮文字是身份标识——中文页显示「中文」、英文页显示 "EN"；切换动作的语义放悬停提示（`title` 仍是 Switch to English/切换到中文）。不是常见的「显示目标语言」模式，别当 bug「修正」回去。

页面侧写法（对照 `src/pages/index.astro` 等）：

```astro
<BaseLayout alternates={{ zh: '/about/', en: '/en/about/' }}>
```

**导航按语言过滤**：`NAV_ITEMS`（`src/config/site.ts`）的 `locales` 字段决定栏目在哪个语言渲染，缺省仅中文——导航里永远不会出现点进 404 的栏目。当前双语栏：文章、关于；造物档案等中文专属栏目不进英文导航。

## 四、内容翻译线（blog-en 集合）

- **同 slug 互指**：英文文章放 `src/content/blog-en/`，slug 与中文版一致。中文文章页构建时查 `enSlugs.has(post.id)` 得 `hasEn`，有英文版才传 `alternates`（hreflang 互指 + 切换器直达）；没有则回落入口页。
- **`translatedFrom` 字段**：英文文章 frontmatter 写对应中文版路径（如 `/blog/die-daily/`），英文页内出「Chinese version」链接。
- **双语 frontmatter 各自独立**：`title`/`summary`/`seoDescription`/`tags` 都按英文重写，`cover`/`figure`/`pubDate` 沿用。英文版封面**允许共用中文封面**（die-daily 实例）——与造物站相反（one-mac 强制英文卡配 `-en.jpg` 英文封面），那边是 SEO 目标页要独立竞争力，这边内容页初期共用降成本，后续按需再拆。

**翻译实践守则**（die-daily 英文版与 one-mac works-en 双处验证过的口径）：**不是直译**。标题按英文表达习惯完全重写（如中文《DieDaily：死掉就是得分》→ 英文 "DieDaily: Where Dying Is the Score"），正文按目标读者重组织，`seoDescription` 带目标英文搜索词。Google **不用** hreflang 或 `lang` 属性判断页面语言（官方文档明言，靠内容算法判定）——内容本身必须真翻译，只换 hreflang 无效。

## 五、SEO 收口指针与已验证清单

hreflang 的搜索引擎语义、双语页面的收录与 canonical 口径，**统一见 `docs/geo-seo-guide.md`**。本文只管实现层。Google 官方 hreflang 三要求，2026-12-11 对照本站产物逐条验证过：

| 官方要求 | 本站实现 |
|---|---|
| 双向互指（X→Y 则 Y→X，否则整组被忽略） | 页面双向传 `alternates`（中英页各传全表）✅ |
| 每个版本列出自己（self-referencing） | `alternates` 含本页自己的语言 ✅ |
| 语言码 ISO 639-1 有效 | `HTML_LANG` 出 `zh-CN`/`en` ✅ |
| `x-default` 兜底（推荐） | BaseLayout 自动出，指中文版 ✅ |
| 与 noindex/canonical 不冲突 | noindex 页（重定向壳等）不传 `alternates`，整组 hreflang 不输出 ✅ |

## 六、已知坑

- **`localePath` 造 404**：对不存在英文版的路径拼 `/en` 前缀就是死链。规则：页面级链接（导航、切换器）用 `localePath` 没问题（目标都是入口页/真实存在的列表页）；**内容级链接（文章互链、造物卡）必须先判断对应版本存在**（hasEn / translatedFrom 机制），不存在就指中文版或入口页。
- **en 漏 key 是静默的**：`t()` 回落中文不报错。验收英文页时扫一眼是否有中文残留；新页面上线前 `grep` 该页用到的 key 在 `UI.en` 里是否齐。
- **双语栏目清单两处同步**：`NAV_ITEMS.locales`（导航显示）与实际存在的 `/en/` 页面（真实性）要一致——加了英文页忘配 locales，页面存在但导航不显示；配了 locales 忘建页面，点进 404。
- **浏览器语言自动跳转：条件允许**（2026-12-11 定禁 → 2026-12-15 用户裁决放开）：纯 Accept-Language 自动 301/JS 跳转仍是双语站反模式——Googlebot 渲染时会被带偏到错误版本（接近 cloaking）、用户会被困在错误语言里。现允许**带两必备件的 JS 首页协商**：① **爬虫 UA 一律不跳**（`bot|crawl|spider|slurp|bing|baidu|...` 正则过滤——Googlebot 语言 en-US 且渲染 JS，不滤会索引污染中文页）；② **手动切换写记忆键且记忆优先于协商**（`jerrybob-lang`，写入点 BaseLayout 全站 lang-switch 切换器——切一次永不再自动弹）。跳转只协商两个首页入口，深链尊重链接语言；hreflang 三行互指必备。埋点 `lang-auto-en`/`lang-auto-zh`。lang-hint 提示条已同日退役（EN 版 62/62 全量对译后提示条无存在必要）。one-mac 同口径（记忆键 `onemac-lang`）。
- **`<script is:inline>` 会挡住 `+` 相邻兄弟选择器**（2026-12-11 软引导实锤）：Astro 把 is:inline 脚本**留在源码原位**，插在提示条 div 和 hero section 中间——`#lang-hint:not([hidden]) + section` 整条规则落空且构建不报错（视觉上「改了没生效」）。对后续元素的条件样式一律用 `~` 后续兄弟选择器。另：探针量间距时 `hint.nextElementSibling` 拿到的是 script 不是 section，取目标元素用语义选择器（`querySelector('main section')`）。

## 七、新双语页面 Checklist

加英文页面时过一遍（完整新页面 Checklist 见 `ui-guide.md` 第十二节，本节只列双语相关步骤）：

1. 建对应 `/en/` 页面，`lang="en"` 显式传 BaseLayout
2. **两边页面各传 `alternates`**（中页传 `{ zh, en }`，英页同）——漏传则 hreflang（含 x-default）与切换器都不工作
3. `NAV_ITEMS.locales` 按需补 `en`；导航外的入口（页脚等）同样核对
4. 用到的 UI 字典 key 在 `UI.en` 补齐；英文文案按第四节守则重写非直译
5. 文章类：slug 对齐中文版 + `translatedFrom` 回指；列表页 `getCollection('blogEn')` 过滤 draft
