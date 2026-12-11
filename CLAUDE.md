# jerrybobai.github.io

Jerry 的一人公司（jerrybob.com）——Astro 5 静态站 + Tailwind v4。

## 站点 UI 规范（改样式必读）

全站布局与 UI 规则的权威文档：**`docs/ui-guide.md`**。动任何页面的样式、加新页面前先对照它，定了新规则也落回它。最容易踩的三条：

- **静息黑白灰，hover 变暖**：分档表见规范第三节（prose 链接 amber-800 / 功能链接 amber-700 / 阴影 stone-200/70）；禁止引入冷色 hover 或静息彩色
- **语义细则**：卡内 CTA 静息 slate-500；`:has()` 条目互斥；描边按钮 hover 只变文字不变描边；左上角站名无 hover
- **新页面过 Checklist**（规范第十二节）：width/jsonLd/双语/hover/骨架/SEO 六步

## 内容约定

frontmatter schema（origin/source 强校验、seoDescription ≤158、封面 3:2 + webp 变体、figure 图案）与 SEO/OG 规则见规范第八节；构建期由 `scripts/seo-check.mjs` 全量把关。

## 已知坑

hairline 与 Tailwind @layer 的 position 冲突、Rollup namespace 砍绑定、行内 code 反引号、滚动恢复三次校正——见规范第十一节，动相关代码前先看。
