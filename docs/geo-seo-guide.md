# jerrybob.com GEO 与 SEO 规范

> 目的：收拢搜索可见性（SEO）与 AI 引擎可见性（GEO）的全部规则与裁决。改收录范围、写新文章、动 head 元素前对照本文；定了新规则落回本文。UI 侧规范另见 `docs/ui-guide.md`。

---

## 一、收录范围总纲

**主站只收高价值页面，低质/重复/过渡页面主动退出。**稀释爬虫预算和站点权威的页面，宁可藏起也不留在索引里。

| 范围 | 处置 | 裁决 |
|---|---|---|
| `/` `/blog/` `/blog/*` `/projects/` `/log/` `/about/` `/news/` `/tools/` `/en/*` | 正常收录 | 主站内容面 |
| `/tags/*` | **noindex + 移出 sitemap** | 2026-12-08：标签交互已并入 `/blog/?view=tags`，独立标签页与主列表重复 |
| `/ideas/` | **noindex + 移出 sitemap** | JS 跳转残页，内容已并入 `/projects/?view=ideas` |
| `/docs/*` | 已下线 | 旧地址返回 404，允许重新抓取，不得加入地图 |
| `/die-daily/` `/piano/` `/yinshi/` `/paper-plane/` `/otherworld-ride/` `/courses/` | 默认收录，**不在 sitemap** | public/ 静态子站：构建器不扫 public/，sitemap 天然不含它们，靠自然爬取；GoatCounter 的 SUBS 口径即这批子站（+docs） |


## 二、robots.txt 与 AI 爬虫（GEO 核心）

`public/robots.txt` 六段式：`*` 一段 + **五个 AI 爬虫显式段**（GPTBot / OAI-SearchBot / ClaudeBot / PerplexityBot / Google-Extended）。

- AI 爬虫**显式放行**是站点的 GEO 基本盘：让 ChatGPT / Perplexity / Claude 能读到并引用文章。默认 UA 段 `Allow: /` 理论上已覆盖，但显式列段是向 AI 引擎表明意图，也防个别爬虫不吃通配。
- 末尾声明 `Sitemap: https://jerrybob.com/sitemap-index.xml`。
- **新增 AI 爬虫时**：加一个显式段（Allow /），与 `*` 段保持口径一致。

## 三、sitemap 与 noindex 的联动

`astro.config.mjs` 的 sitemap `filter` 是收录范围的**权威落点**，每条排除都有日期注释。规则：

- **凡 noindex 的页面必须从 sitemap 移出**（filter 排除）。反了就会出事：留在 sitemap 里的 noindex 页面会让 GSC 覆盖率报告报「已提交但被 noindex 排除」。
- filter 判断的是 URL path，新增退出页面时加一行 `path !== '/x/'` 或 `!path.startsWith('/x/')`。
- sitemap 由 `@astrojs/sitemap` 构建期生成、只扫 Astro 构建路由——`public/` 下的静态子站（die-daily、piano、yinshi、paper-plane、otherworld-ride、courses）**天然不在 sitemap**，这是架构事实不是决策；robots.txt 引用其产物。

## 四、页面级 SEO（BaseHead 统一出）

`src/components/BaseHead.astro` 是 head 元素唯一收口，各页不散写：

- **canonical**：`SITE.url` + 当前 path 拼绝对地址——分享出去的链接一律正式域名，本地预览复制出去也不带 localhost。
- **html lang**：BaseLayout 按 locale 出 `lang="zh-CN"` / `"en"`，与 hreflang 配合声明页面语言。
- **OG 全套**：`og:title/description/url/image/site_name/locale`；`article:published_time` 仅文章页（`ogType="article"` + `pubDate`）。
- **Twitter card**：`summary_large_image` + image alt。
- **默认 og 图**：`/covers/about-workshop.jpg`；文章页传 `cover`。
- **hreflang**：中英同 slug 互指（BaseLayout 的 `alternates`）；无翻译时**不输出**该 hreflang，LangSwitch 回落对方入口页——绝不给切换器造 404。实现规则（`alternates` 接线、x-default 自动输出、官方三要求验证清单）见 `docs/i18n-guide.md` 第三、五节，本文不双头维护。
- **noindex**：`noindex, follow`（跟链接不跟收录），用于重定向壳与被视图取代的页面。

**JSON-LD 类型分工**：首页 `WebSite`、文章列表 `Blog`（含 blogPost 数组）、文章详情 `Article`（author=Person）、聚合页 `CollectionPage`（造物/造物志/资讯，`hasPart` 列成员）、关于页 `Person`（`sameAs` 列全外链档案）。

## 五、内容规范（写文章时的 SEO 侧）

- **`seoDescription` ≤158 字符**：搜索/社交摘要专用；缺省回落 `summary`。**BaseHead 不做截断**（曾有注释声称截断，实为不存在——2026-12-11 审查修正），实际安全网是构建后闸门。
- **构建期闸门**（`scripts/seo-check.mjs`，挂在 **postbuild** 钩子，`npm run build` 自动触发）：扫 dist 全部产物，标题 >65 或描述 >160 **直接让构建失败**——这是长度控制的唯一强制层，写超了构建会红。
- **`origin`/`source` 强校验**：非原创必须带 `source`（content.config schema + 文章页构建报错）——转载可追溯是搜索信任的基础。
- **文章格式审计**（`scripts/article-audit.mjs`）：四维度盘点——结构（frontmatter 四件/出处节/ref-list）、强调组件使用度、废弃区块（`--fix` 可删）、**onemac.fun 互链**（介绍造物的文章应链 works 页，人站↔物站互链是两站共同的内链资产）。
- 文章详情页旧地址删除时走重定向壳模式（见 ui-guide 第十节），不留软 404。**服务端 301 在本站不可得**（GitHub Pages 无重定向机制），JS 跳转是已知取舍——权重传递弱于 301，所以旧地址能不删就不删。

## 六、性能与 LCP（SEO 的速度面）

- 文章封面是 LCP 图：`fetchpriority="high"`、`srcset` 双档 + `sizes`；首屏外一律 `loading="lazy"`。**webp 变体没有构建脚本**——模板只按命名约定引用 `<封面去扩展名>.webp` 与 `-480.webp`（`src/pages/blog/[slug].astro`），发布时须手动用项目 node_modules 的 sharp 生成三件套：900×600 jpg q85 + 同尺寸 webp q82 + 480w webp q78；漏生成 = LCP 图裂图（2026-12-23 实锤，frontmatter 的 `cover` 填 jpg 路径）。
- 图片尺寸显式声明（`width`/`height`）防 CLS。
- 客户端零框架；hairline/交互脚本按需初始化，`display:none` 容器首次切入才 init（见 ui-guide 坑册）。

## 七、构建期闸门脚本速查

| 脚本 | 作用 | 时机 |
|---|---|---|
| `seo-check.mjs` | 标题 ≤65 / 描述 ≤160，超限构建失败 | **postbuild 钩子**（`npm run build` 自动触发） |
| `article-audit.mjs` | 文章格式四维度审计（`--fix` 删废弃区块） | 发文后/批量改格式时手动跑 |

## 八、GSC 与验证

- Google Search Console 后台操作走 headless 自动化（vault 记忆「GSC headless 操作法」有操作口径）。
- sitemap 变更、收录异常（「已提交但被 noindex 排除」「软 404」）在 GSC 覆盖率报告看；本站 sitemap filter 的每条排除都对应它的一条报错形态。
- 站点所有权验证 meta 在 BaseLayout（`google-site-verification`）。

## 九、可做未做（GEO roadmap，均未实施）

从 GEO 方法论看还有空间，动前先在本文记下裁决：

- 文章 FAQ/要点结构化（FAQPage、HowTo schema）提升 AI 引擎摘引面
- `llms.txt`（AI 引擎的站点导读，约定尚未定型，观察主流实践再加）
- 外链建设：物站 onemac.fun 与人站互链已有内链，外站引用靠内容自然增长，不主动买链

统计设置 /noanalytics/ 保留 noindex 并排除出地图。课程分享旧链接逐页跳转至造物间对应公开页。
