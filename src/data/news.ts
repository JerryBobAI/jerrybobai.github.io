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
      'The highest-signal tech community. Show HN is the launch ritual — but brand-new accounts get flagged instantly. Build comment karma first (10+), then launch when the EN edition is ready.',
    description:
      '技术圈最高质量的社区：Show HN 是产品首发仪式，但新号直发会被 anti-spam 秒沉——先评论养 karma（10+），EN 版就绪再发。',
    category: '出海',
    tags: ['OPC', '开发者'],
    addedAt: '2026-12-16',
    cover: '/news/hackernews-cover.webp',
  },
  {
    title: 'Product Hunt',
    url: 'https://www.producthunt.com/',
    descriptionEn:
      'The product-launch day platform: concentrated traffic on launch day. Slots must be booked ahead (weekday slots go fast); prepare your maker account and assets. Wait until the EN edition ships.',
    description:
      '产品发布日仪式平台：launch 当天集中流量。需要提前排期（weekday 档位要抢）、准备 maker 账号与素材，等 word-beat EN 版就绪再上。',
    category: '出海',
    tags: ['OPC', '开发者'],
    addedAt: '2026-12-16',
    cover: '/news/producthunt-cover.webp',
  },
  {
    title: 'Indie Hackers',
    url: 'https://www.indiehackers.com/',
    descriptionEn:
      'The largest community for independent developers — milestone retros, revenue screenshots and build-log posts travel well. A one-person AI studio story fits right in.',
    description:
      '独立开发者最大社区：milestone 复盘、收入截图、产品日志帖流量好。一人公司 + AI 工作流的故事在这里最对口。',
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
      'Free early-product exposure platform; after review you land in the editorial lists. Submit at pre-order stage, then again as an update before launch.',
    description:
      '早期产品免费提交曝光平台，审核后进入编辑列表。pre-order 阶段提交一次，launch 前一两周再提交一次更新。',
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
      'The parallel big homeschool subreddit, focused on curriculum and tools. Build comment karma before posting.',
    description:
      '与 r/homeschooling 并行的另一个大版块，家长讨论课程工具更集中。先评论攒 karma 再谈发帖。',
    category: '出海',
    tags: ['OPC', '家长'],
    addedAt: '2026-12-16',
    cover: '/news/homeschool-cover.webp',
  },
  {
    title: 'r/homeschooling',
    url: 'https://www.reddit.com/r/homeschooling/',
    descriptionEn:
      'The main homeschool-parent subreddit. Join discussions as a parent first; hard promotion gets deleted fast.',
    description:
      'homeschool 家长主版块：分享工具/资源前先以家长视角参与讨论攒 karma，硬广会被秒删。',
    category: '出海',
    tags: ['OPC', '家长'],
    addedAt: '2026-12-16',
    cover: '/news/homeschooling-cover.webp',
  },
  {
    title: 'Well Trained Mind Forums',
    url: 'https://forums.welltrainedmind.com/',
    descriptionEn:
      'The long-running homeschool forum where parents discuss curriculum in depth. Posts live long — one sincere introduction can stick around for years.',
    description:
      '老牌 homeschool 论坛，家长深度讨论课程与工具的地方，帖子生命周期长，一篇真诚的介绍帖能挂很久。',
    category: '出海',
    tags: ['OPC', '家长'],
    addedAt: '2026-12-16',
    cover: '/news/wtm-cover.webp',
  },
  {
    title: 'FreeTech4Teachers',
    url: 'https://www.freetech4teachers.com/',
    descriptionEn:
      'Richard Byrne\'s edtech review blog, trusted by teachers and open to product submissions. One feature equals a teacher-circle endorsement.',
    description:
      'Richard Byrne 的教育工具评测博客，教师圈信任度高，接受产品提交。被收录一次等于教师圈的背书。',
    category: '出海',
    tags: ['OPC', '家长'],
    addedAt: '2026-12-16',
    cover: '/news/ft4t-cover.webp',
  },
  {
    title: 'TeachersPayTeachers',
    url: 'https://www.teacherspayteachers.com/',
    descriptionEn:
      'The teacher-resources marketplace — sell the printable practice packs directly once they ship; homeschool parents are the paying core here.',
    description:
      '教师资源市场：roadmap 里的 PDF 打印练习包做好后可直接上架销售，homeschool 家长是这里的付费主力。',
    category: '出海',
    tags: ['OPC', '家长'],
    addedAt: '2026-12-16',
    cover: '/news/tpt-cover.webp',
  },
  {
    title: 'Pinterest for Business',
    url: 'https://business.pinterest.com/',
    descriptionEn:
      'A traffic goldmine for homeschool/printable audiences — parents searching "phonics printable" hit Pinterest first. Prioritize pin design once the PDF packs ship.',
    description:
      'homeschool / printable 圈的流量金矿：家长搜「phonics printable」Pinterest 排最前。PDF 包上线后重点做 pin 图。',
    category: '出海',
    tags: ['OPC', '家长'],
    addedAt: '2026-12-16',
    cover: '/news/pinterest-cover.webp',
  },
];
