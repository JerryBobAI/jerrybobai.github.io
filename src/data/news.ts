export interface NewsItem {
  title: string;
  /** 英文版标题（渠道名本身是英文的条目缺省共用 title） */
  titleEn?: string;
  url: string;
  description: string;
  /** 分类，资讯页过滤器按此分组 */
  category: string;
  /** 自由标签（可多个，过滤器动态生成）；OPC=一人公司出海相关 */
  tags?: string[];
  /** 添加时间 YYYY-MM-DD，排序用 */
  addedAt: string;
  /** 卡片封面（本地截图，放 public/news/）；缺省用首字+域名占位块 */
  cover?: string;
  /** 英文版描述（EN 页用，缺省回落 description） */
  descriptionEn?: string;
}

export const newsItems: NewsItem[] = [
  {
    title: 'LLM 101',
    url: 'https://llm101.ai/',
    descriptionEn:
      'Deep dives into AI agents, LLM systems and AI product engineering: context economics, caching architecture, tool costs and product growth — for people building AI products.',
    description:
      '深入拆解 AI agents、LLM 系统与 AI 产品的工程原理：上下文经济学、缓存架构、工具成本、产品增长，面向正在构建 AI 产品的人。',
    category: 'AI',
    addedAt: '2026-12-01',
    cover: '/news/llm101-cover.webp',
  },
  {
    title: '通往 AGI 之路',
    titleEn: 'Road to AGI',
    url: 'https://waytoagi.feishu.cn/wiki/QPe5w5g7UisbEkkow8XcDmOpn8e',
    descriptionEn:
      'A free open-source AI learning knowledge base and community: structured learning paths, daily AI news, co-study streams and events.',
    description:
      '开源免费的 AI 学习知识库与社区：系统化学习路径、每日 AI 资讯、共学直播与活动，让学习 AI 少走弯路。',
    category: 'AI',
    addedAt: '2026-12-01',
    cover: '/news/waytoagi-cover.webp',
  },
  {
    title: 'Hacker News',
    url: 'https://news.ycombinator.com/',
    descriptionEn:
      'A technical discussion forum. For Show HN, share something you made that people can try. Hardware demos can use video or a detailed write-up.',
    description:
      '技术讨论社区。Show HN 适合亲手做的、能让读者直接体验的项目。硬件可以提供实拍演示或详细文章。',
    category: '出海',
    tags: ['OPC', '开发者'],
    addedAt: '2026-12-16',
    cover: '/news/hackernews-cover.webp',
  },
  {
    title: 'Product Hunt',
    url: 'https://www.producthunt.com/',
    descriptionEn:
      'A launch platform for new products. Prepare a demo, a trial link and pricing details, then answer questions from visitors.',
    description:
      '新产品发布平台。准备一段核心功能演示、试用入口和定价说明，在发布时回答用户问题。',
    category: '出海',
    tags: ['OPC', '开发者'],
    addedAt: '2026-12-16',
    cover: '/news/producthunt-cover.webp',
  },
  {
    title: 'Indie Hackers',
    url: 'https://www.indiehackers.com/',
    descriptionEn:
      'A founder community for discussing pricing experiments, first sales and product iterations with peers.',
    description:
      '独立创业者社区。适合分享定价实验、首次成交和产品迭代，向同行请教具体问题。',
    category: '出海',
    tags: ['OPC', '开发者'],
    addedAt: '2026-12-16',
    cover: '/news/indiehackers-cover.webp',
  },
  {
    title: 'r/SideProject',
    url: 'https://www.reddit.com/r/SideProject/',
    descriptionEn:
      'The Reddit home for side projects. Low barrier, friendly to early products — a good first stop once you have a playable demo.',
    description:
      'Reddit 展示 side project 的版块，门槛低、对早期产品友好，适合产品有可玩 demo 后先来这里试水。',
    category: '出海',
    tags: ['OPC', '开发者'],
    addedAt: '2026-12-16',
    cover: '/news/sideproject-cover.webp',
  },
  {
    title: 'r/IndieDev',
    url: 'https://www.reddit.com/r/IndieDev/',
    descriptionEn:
      'Indie game dev subreddit — gameplay videos and playable demos of rhythm games like Word Beat. GIFs beat words for pulling traffic.',
    description:
      '独立游戏开发者版块：Word Beat 这类音游的玩法视频 / playable demo 展示帖，动图比文字吸量。',
    category: '出海',
    tags: ['OPC', '开发者'],
    addedAt: '2026-12-16',
    cover: '/news/indiedev-cover.webp',
  },
  {
    title: 'DEV Community',
    url: 'https://dev.to/',
    descriptionEn:
      'A tech-writing community with built-in distribution. "How I built a phonics game as a one-person AI studio" posts can carry product links directly.',
    description:
      '技术文章社区，自带分发流量。「How I built a phonics game as a one-person AI studio」这类文章可直接挂产品链接。',
    category: '出海',
    tags: ['OPC', '开发者'],
    addedAt: '2026-12-16',
    cover: '/news/devto-cover.webp',
  },
  {
    title: 'BetaList',
    url: 'https://betalist.com/',
    descriptionEn:
      'A discovery site for early products looking for testers. Check current submission criteria before applying.',
    description:
      '早期产品发现平台。适合有明确使用场景、希望招募首批测试者的团队。提交前核对当前收录条件。',
    category: '出海',
    tags: ['OPC', '开发者'],
    addedAt: '2026-12-16',
    cover: '/news/betalist-cover.webp',
  },
  {
    title: 'WIP',
    url: 'https://wip.co/',
    descriptionEn:
      'A daily check-in community for indie makers (make log). Great vibe, good company — build the build-in-public habit and grow your network.',
    description:
      '独立开发者每日打卡社区（make log），氛围好、同伴多，适合养成 build in public 习惯攒人脉。',
    category: '出海',
    tags: ['OPC', '开发者'],
    addedAt: '2026-12-16',
    cover: '/news/wip-cover.webp',
  },
  {
    title: 'r/homeschool',
    url: 'https://www.reddit.com/r/homeschool/',
    descriptionEn:
      'A homeschooling forum for learning how families choose curricula and why they stop using particular tools.',
    description:
      '家庭教育讨论区。观察家长如何选择课程与练习工具，了解他们放弃某个工具的原因。',
    category: '出海',
    tags: ['OPC', '家长'],
    addedAt: '2026-12-16',
    cover: '/news/homeschool-cover.webp',
  },
  {
    title: 'r/homeschooling',
    url: 'https://www.reddit.com/r/homeschooling/',
    descriptionEn:
      'A community for learning about family routines and challenges by age. Read the rules before sharing resources.',
    description:
      '家庭教学经验交流区。关注不同年龄的学习习惯和家长遇到的困难，分享资源前先查版规。',
    category: '出海',
    tags: ['OPC', '家长'],
    addedAt: '2026-12-16',
    cover: '/news/homeschooling-cover.webp',
  },
  {
    title: 'Well Trained Mind Forums',
    url: 'https://forums.welltrainedmind.com/',
    descriptionEn:
      'A homeschooling forum with detailed discussions of curricula, materials and learning tools.',
    description:
      '家庭教育论坛。适合查找长期课程讨论，比较家长使用不同教材和工具的经验。',
    category: '出海',
    tags: ['OPC', '家长'],
    addedAt: '2026-12-16',
    cover: '/news/wtm-cover.webp',
  },
  {
    title: 'FreeTech4Teachers',
    url: 'https://www.freetech4teachers.com/',
    descriptionEn:
      'An education technology blog with examples of how teachers use digital tools in class.',
    description:
      '教育技术博客。可参考教师如何介绍数字工具和设计课堂活动。',
    category: '出海',
    tags: ['OPC', '家长'],
    addedAt: '2026-12-16',
    cover: '/news/ft4t-cover.webp',
  },
  {
    title: 'TeachersPayTeachers',
    url: 'https://www.teacherspayteachers.com/',
    descriptionEn:
      'A marketplace for teaching resources. Compare grade levels, previews and pricing when preparing printable activities.',
    description:
      '教师资源市场。适合研究练习包的年级划分、样张和定价，准备可打印的教学材料。',
    category: '出海',
    tags: ['OPC', '家长'],
    addedAt: '2026-12-16',
    cover: '/news/tpt-cover.webp',
  },
  {
    title: 'Pinterest for Business',
    url: 'https://business.pinterest.com/',
    descriptionEn:
      'A visual discovery channel for creators and businesses sharing family activities, worksheet previews and educational diagrams.',
    description:
      '面向创作者和商家的视觉推广入口。适合展示亲子活动、练习样张和教学图解。',
    category: '出海',
    tags: ['OPC', '家长'],
    addedAt: '2026-12-16',
    cover: '/news/pinterest-cover.webp',
  },
];
