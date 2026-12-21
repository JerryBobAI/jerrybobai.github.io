# jerrybob.com 个人站

Astro 与 Tailwind 版本、脚本见 package.json 和锁文件。改样式或发布内容前按任务核对以下规范和源码。新规则写回相应指南。

- [界面](docs/ui-guide.md) 覆盖布局、组件、prose 和已知问题。静息黑白灰，悬停变暖。卡内 CTA 静息 slate-500，:has() 条目互斥，描边按钮悬停只变文字，左上站名无悬停变化。
- [搜索收录](docs/geo-seo-guide.md) 核对 robots、sitemap、noindex、BaseHead、jsonLd 和内容门槛。
- [双语](docs/i18n-guide.md) 核对语言入口、alternates、切换器及英文文章。新页面按界面指南检查宽度、jsonLd、双语、悬停、骨架和 SEO。

改首页、博客列表、文章、合集或标签的导航与返回时，改前后运行 `npm run test:nav`。验证来源传播、sessionStorage、滚动恢复、跨语言落点与列表状态。合集页会用 replaceState 清理 from，在 document 冒泡时取点击瞬间的 href，注意 URLSearchParams.get 返回解码值。
