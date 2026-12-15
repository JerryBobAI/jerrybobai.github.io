/**
 * 文章合集：比标签多一层策展——有标题、简介、封面和阅读顺序。
 * 成员按标签自动收（tag），或手动列 id；两者都给时以 ids 为准。
 */
export interface CollectionDef {
  slug: string;
  title: string;
  summary: string;
  /** EN 合集页标题/简介；EN 侧有成员时用，缺省回落中文 */
  titleEn?: string;
  summaryEn?: string;
  /** 卡片封面；缺省取组内第一篇的封面 */
  cover?: string;
  /** 按标签收文章 */
  tag?: string;
  /** 手动指定文章 id（对应 src/content/blog 下的文件名） */
  ids?: readonly string[];
  /** 时间排序；有编号的系列用 asc，让第一篇排最前；manual 按 ids 配置序（策展序） */
  order?: 'asc' | 'desc' | 'manual';
}

export const COLLECTIONS: readonly CollectionDef[] = [
  {
    slug: 'mle',
    title: '上手 MLE：从零到生产',
    summary: '从 30M 小模型起步，微调、检索、评测、上线，最后把挂着的账一笔笔结掉。',
    titleEn: 'Hands-On MLE: Zero to Production',
    summaryEn:
      'From a 30M toy model to a support bot that actually ships — fine-tuning, retrieval, evals, launch, and the honest postmortems.',
    // EN 侧靠 ids 收（EN tags 是英文，中文 tag 匹配不上）；order asc 按 id 升序即系列编号序
    ids: [
      'hands-on-mle-01',
      'hands-on-mle-02',
      'hands-on-mle-03',
      'hands-on-mle-04',
      'hands-on-mle-05',
      'hands-on-mle-06',
      'hands-on-mle-07',
      'hands-on-mle-08',
      'hands-on-mle-glossary',
    ],
    order: 'asc',
  },
  {
    slug: 'ai-road',
    title: 'AI 工程师的炼丹之路',
    summary: '从一次裸调用到常驻 Personal Agent——理论地图与施工图二合一，每篇的代码就在文章里跑。',
    titleEn: 'The Alchemy Road',
    summaryEn:
      'From one bare LLM call to a resident Personal Agent — theory map and blueprint in one, every snippet runs inside the post.',
    ids: [
      'ai-road-00',
      'ai-road-01',
      'ai-road-02',
      'ai-road-03',
      'ai-road-04',
      'ai-road-05',
      'ai-road-06',
      'ai-road-07',
      'ai-road-08',
      'ai-road-09',
      'ai-road-10',
      'ai-road-11',
      'ai-road-12',
      'ai-road-extra-1',
    ],
    order: 'asc',
  },
  {
    slug: 'builds',
    title: '造物记：自己动手造东西',
    summary: '从游戏、钢琴到给娃的拼音诗词桌——每一件都写清来历、卡点和解法。',
    titleEn: 'Build Log: Things I Made Myself',
    summaryEn:
      'From games and a toy piano to a pinyin poetry desk for the kids — every build with its origin, sticking points, and fixes.',
    // EN 侧靠 ids 收（EN tags 是英文，中文 tag 匹配不上）；新增造物记文章两边都要登记
    ids: [
      'die-daily',
      'grand-piano',
      'otherworld-ride',
      'paper-plane',
      'word-peel',
      'school-adventure',
      'xiaozhi-robot-story',
      'yinshi',
      'voice-gallery',
    ],
  },
  {
    slug: 'kids',
    title: '小孩秘籍',
    summary: '把大人的方法翻译成孩子自己能读的故事：五部曲讲透育儿第一性原理，外加勇气闯关笔记、格物侦探秘籍、AI 工作间参观记和 AI 时代升级指南——每套今晚就能练，孩子自己读，爸妈负责参演。',
    titleEn: "Kid's Playbook",
    summaryEn: 'Grown-up methods rewritten as stories a kid can read alone: five-part parenting series, courage notebook, detective guide, AI workshop tour, kid\'s AI manual.',
    cover: '/covers/blog-family-tree.jpg',
    ids: [
      // 五部曲：育儿第一性原理的孩子版（总纲→辅导作业→坏习惯→自驱力→陪伴）
      'family-tree',
      'brain-desk',
      'impulse-guard',
      'motor-back',
      'attention-rescue',
      // 散篇
      'love-powerbank',
      'touch-to-know',
      'agent-workshop',
      'candy-tree-loops',
    ],
    order: 'manual',
  },
  {
    slug: 'ai-era',
    title: 'AI 时代怎么站队',
    titleEn: 'Where to Stand in the AI Era',
    summary: '智能变便宜之后，个人还剩什么筹码？判断系统、能动性，以及新的分工方式。',
    summaryEn:
      'When intelligence gets cheap, what leverage does an individual still hold? Judgment, agency, and the new division of labor.',
    ids: ['ai-survival', 'personal-os', 'prompts-to-agents', 'tao-deskilling'],
  },
  {
    slug: 'one-person-business',
    title: '一人公司生意经',
    titleEn: 'One-Person Business',
    summary: '不搭团队，一个人的生意怎么从想法走到收入？先上场，用真金白银的反馈迭代。',
    summaryEn:
      'How does a one-person business get from idea to income without a team? Show up first, and let real revenue do the iterating.',
    order: 'manual',
    ids: ['naval-missing-half', 'readiness-as-avoidance', 'tool-business-evidence', 'open-mrr-807', 'understand-before-copy', 'repeat-or-iterate'],
  },
  {
    slug: 'thinking',
    title: '思维与自我',
    titleEn: 'Mind and Self',
    summary: '怀疑第一反应，重装学习系统，再和工作、财富、沟通各谈一遍。',
    summaryEn:
      'Doubt your first reaction, reinstall your learning system, then take on work, wealth, and communication — one at a time.',
    ids: ['first-reaction', 'learning-system', 'work-essence', 'wealth-growth-fundamentals', 'language-communication'],
  },
  {
    slug: 'teardown',
    title: '前沿拆解',
    summary: '演讲、论文、发布会——把前沿技术一份份拆开讲清楚。',
    titleEn: 'Frontier Teardowns',
    summaryEn: 'Talks, papers, and launch events — taking frontier tech apart, one piece at a time.',
    ids: ['tesla-fsd-world-simulator'],
  },
];
