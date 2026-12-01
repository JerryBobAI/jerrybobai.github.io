export interface NewsItem {
  title: string;
  url: string;
  description: string;
  /** 分类，资讯页过滤器按此分组 */
  category: string;
  /** 添加时间 YYYY-MM-DD，排序用 */
  addedAt: string;
  /** 卡片封面（本地截图，放 public/news/）；缺省用首字+域名占位块 */
  cover?: string;
}

export const newsItems: NewsItem[] = [
  {
    title: 'LLM 101',
    url: 'https://llm101.ai/',
    description:
      '深入拆解 AI agents、LLM 系统与 AI 产品的工程原理：上下文经济学、缓存架构、工具成本、产品增长，面向正在构建 AI 产品的人。',
    category: 'AI',
    addedAt: '2026-12-01',
    cover: '/news/llm101-cover.webp',
  },
  {
    title: '通往 AGI 之路',
    url: 'https://waytoagi.feishu.cn/wiki/QPe5w5g7UisbEkkow8XcDmOpn8e',
    description:
      '开源免费的 AI 学习知识库与社区：系统化学习路径、每日 AI 资讯、共学直播与活动，让学习 AI 少走弯路。',
    category: 'AI',
    addedAt: '2026-12-01',
    cover: '/news/waytoagi-cover.webp',
  },
];
