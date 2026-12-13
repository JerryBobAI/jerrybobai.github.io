# jerrybobai.github.io

Jerry 的一人公司（jerrybob.com）——Astro 5 静态站 + Tailwind v4。

## 站点规范（改样式/发内容必读）

权威文档三份，定了新规则也落回原文档。**往文档写规则时必须对着源码核实，注释会撒谎**——「BaseHead 截断 158」（注释声称、实现不存在）与「noindex 必须在 sitemap」（转述抄反）都是 2026-12-11 审查实锤：

- **`docs/ui-guide.md`** —— 布局与 UI：hover 暖色分档、三种骨架、组件规范、prose 特殊块、坑册、新页面 checklist
- **`docs/geo-seo-guide.md`** —— SEO 与 GEO：收录范围（robots 六段/sitemap filter/noindex 联动）、BaseHead 收口、jsonLd 分工、内容闸门、LCP、GSC 口径
- **`docs/i18n-guide.md`** —— 双语与 i18n：两站模式对照、ui.ts 语言架构、alternates 接线（hreflang + 切换器一 prop 两用）、blog-en 翻译线、双语 checklist

最容易踩的三条 UI 规则：

- **静息黑白灰，hover 变暖**：分档表见 ui-guide 第三节（prose 链接 amber-800 / 功能链接 amber-700 / 阴影 stone-200/70）；禁止引入冷色 hover 或静息彩色
- **语义细则**：卡内 CTA 静息 slate-500；`:has()` 条目互斥；描边按钮 hover 只变文字不变描边；左上角站名无 hover
- **新页面过 Checklist**（ui-guide 第十二节）：width/jsonLd/双语/hover/骨架/SEO 六步

## 已知坑

hairline 与 Tailwind @layer 的 position 冲突、Rollup namespace 砍绑定、行内 code 反引号、滚动恢复三次校正——见 ui-guide 第十一节，动相关代码前先看。

**导航回归测试**：改首页/博客列表/文章页/合集页/标签页的跳转与返回逻辑（`?from=` 机制、来源 sessionStorage 持久化（文章页与合集页同规）、文章间跳转的来源传播、滚动还原、语言切换器落点/来源跨语言保留/切语言全站滚动比例与列表视图态跟随），先 `npm run test:nav`（build + Playwright 无头 99 项断言，zh 全量 + en 抽测）；测试写断言别在导航后读 `page.url()`——合集页 replaceState 会清掉 `?from=`，要在 document 冒泡阶段拦截点击瞬间读 href；`URLSearchParams.get` 会解码参数，断言 `getAttribute('href')` 时拼回的是解码后的字面值。
