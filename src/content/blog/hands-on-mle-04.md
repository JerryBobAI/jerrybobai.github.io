---
title: 上手 MLE（四）：把客服 bot 推上线，还差六层
pubDate: 2026-12-01
cover: /covers/blog-hands-on-mle-04.jpg
figure: stack
tags: [MLE, 生产化, 系统设计, RAG, 实战]
summary: 考卷 1.27 分不等于能上线。换个方向做体检：假设明天推给真实用户，从会话、知识、评测、安全、延迟到数据飞轮，逐层盘点已有什么、还差什么——这也是 ML System Design 的答题骨架。
seoDescription: 考卷 1.27 分不等于能上线。假设明天推给真实用户：会话、知识、评测、安全、延迟、数据飞轮六层体检——也是 ML System Design 答题骨架。
---


系列前三篇干的是同一件事：把一个能用的客服模型做出来。篇 1 从零训 30M 撞墙，篇 2 换 0.6B 把三件技能训齐、编排器跑通，篇 3 换 4B 把检索质量抬上去，最终同一张 30 题考卷<span class="hl-data">从 0.43 考到 1.27 分</span>。

考到这个分数，很自然会有一个念头：**是不是可以上线了？**

这篇就认真回答这个问题。方法是把视角整个掉个头：前三篇是从模型往外看（怎么把它变强），这篇从生产往里看——**假设明天就把这个 bot 推给真实用户，它会在哪漏水**。我把「实验室考卷」和「线上真实用户」之间的差距拆成六层，每层做一次体检：我的实验里已经有什么、生产还缺什么。六层是：**会话与路由、知识运营、评测双轨、安全兜底、延迟与成本、数据飞轮**。

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 396" role="img" aria-label="六层体检总览：一条用户请求从上往下依次经过会话与路由、知识运营、评测双轨、安全兜底、延迟与成本、数据飞轮六层，前四层实验已搭出骨架，延迟层是本篇新实测，飞轮层已转过半圈，第六层的产出经右侧回流箭头回到第一层">
  <rect width="720" height="396" rx="10" fill="#faf9f6"/>
  <defs>
    <marker id="f4d1" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
    <marker id="f4d2" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#d97706"/>
    </marker>
  </defs>
  <text x="360" y="24" font-size="12" fill="#78716c" text-anchor="middle">一条用户请求，从上往下过六层体检</text>
  <rect x="70" y="40" width="580" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="86" y="63" font-size="12" font-weight="600" fill="#44403c">① 会话与路由</text>
  <text x="210" y="63" font-size="11" fill="#78716c">多轮追问怎么分诊？</text>
  <text x="634" y="63" font-size="11" fill="#a8a29e" text-anchor="end">骨架已有</text>
  <line x1="360" y1="78" x2="360" y2="96" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4d1)"/>
  <rect x="70" y="102" width="580" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="86" y="125" font-size="12" font-weight="600" fill="#44403c">② 知识运营</text>
  <text x="210" y="125" font-size="11" fill="#78716c">政策改了怎么办？</text>
  <text x="634" y="125" font-size="11" fill="#a8a29e" text-anchor="end">骨架已有</text>
  <line x1="360" y1="140" x2="360" y2="158" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4d1)"/>
  <rect x="70" y="164" width="580" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="86" y="187" font-size="12" font-weight="600" fill="#44403c">③ 评测双轨</text>
  <text x="210" y="187" font-size="11" fill="#78716c">离线涨了，用户买账吗？</text>
  <text x="634" y="187" font-size="11" fill="#a8a29e" text-anchor="end">骨架已有</text>
  <line x1="360" y1="202" x2="360" y2="220" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4d1)"/>
  <rect x="70" y="226" width="580" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="86" y="249" font-size="12" font-weight="600" fill="#44403c">④ 安全兜底</text>
  <text x="210" y="249" font-size="11" fill="#78716c">答出来的内容可信吗？</text>
  <text x="634" y="249" font-size="11" fill="#a8a29e" text-anchor="end">骨架已有</text>
  <line x1="360" y1="264" x2="360" y2="282" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4d1)"/>
  <rect x="70" y="288" width="580" height="36" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="86" y="311" font-size="12" font-weight="600" fill="#44403c">⑤ 延迟与成本</text>
  <text x="210" y="311" font-size="11" fill="#78716c">用户肯等几秒？—— 实测 2.4s</text>
  <text x="634" y="311" font-size="11" fill="#92400e" text-anchor="end">本篇新实测</text>
  <line x1="360" y1="326" x2="360" y2="344" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4d1)"/>
  <rect x="70" y="350" width="580" height="36" rx="6" fill="#ffffff" stroke="#d97706" stroke-dasharray="4,3"/>
  <text x="86" y="373" font-size="12" font-weight="600" fill="#44403c">⑥ 数据飞轮</text>
  <text x="210" y="373" font-size="11" fill="#78716c">系统怎么越用越强？</text>
  <text x="634" y="373" font-size="11" fill="#92400e" text-anchor="end">半圈已转</text>
  <path d="M 650 368 L 686 368 L 686 58 L 656 58" fill="none" stroke="#d97706" stroke-width="1.2" stroke-dasharray="4,3" marker-end="url(#f4d2)"/>
  <text x="656" y="30" font-size="11" fill="#92400e" text-anchor="end">新能力上线</text>
</svg>
</div>

<p class="fig-note">图：六层体检地图。一条请求从上往下过六层；右侧回流是第六层独有的特权——飞轮的产出变成新 adapter 上线，回到第一层，体检每转一圈，系统升一级。</p>

先剧透体检结论：六层里有四层，实验已经搭出了合格的骨架；剩下一层（延迟）这次专门跑了实测；而最后一层（数据飞轮），其实在前三篇里已经悄悄转过了半圈。

另外说明一句：这一篇不是操作手册，六层里每一层「生产上怎么做」我大部分只给到方案和权衡，不再像前三篇那样全部亲手跑一遍——那会把系列拖成一年。但第五层的延迟数字是这次新测的，一测才发现里面藏着前三篇完全没暴露的坑。


## 一、会话与路由：单轮路由器的盲区

篇 2 的编排器是这么工作的：每条用户输入进来，先过正则路由器分诊（guardrail 词命中走守卫、情绪词命中走安抚、其余走政策），再把对应的 LoRA 挂载到基座上作答。三条路线全部正确命中，当时很得意。

这次做延迟实测，顺带把路由器的耗时也量了一下：<strong><span class="hl-data">单次分类 0.002 毫秒</span></strong>，比任何模型都快几个数量级。但<span class="u-sketch">快不等于对</span>——上线第一天它就会栽在一个特别日常的场景上：

> 用户：入住后想退出，押金怎么退？
> bot：（正确回答了退出政策）
> 用户：**那加拿大呢？**

第二条消息单独拎出来看，就是五个字加一个问号。路由器分诊不出意图，政策 LoRA 也答不出来——**「那」指的是什么，答案全在上一轮**，而我的编排器把每条消息当成独立考题，天生看不见这种指代和省略。

<div class="term-card">

**术语白话：指代消解与 query 改写**

**指代消解**（coreference resolution）就是把「它、那个、那……呢」还原成真正指的东西。生产上的主流解法很朴素，叫 **query 改写**：把对话历史一起交给模型，先让它把「那加拿大呢？」改写成「加拿大用户入住后想退出，押金怎么退？」这个自包含的问题，再拿改写结果去路由和检索。工程上就是「多存一份会话状态 + 多一次改写调用」，成本几乎可以忽略，但没有这一步，多轮对话的第一句追问就会卡死。

</div>

体检结论：**单轮骨架有了，多轮状态管理整层缺失**。这是六层里实验离生产最远的一层——好在补的方向明确：会话状态 + query 改写，都是确定性工程，不是研究问题。

<div class="takeaway">

单轮路由再快也看不见上一轮——会话状态 + query 改写，多轮对话的第一步是确定性工程，不是研究问题。

</div>


<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 210" role="img" aria-label="同一句追问在两种视角下的命运：单轮视角没有历史，路由失败；会话视角先拼接历史改写成自包含问题，路由正常">
  <rect width="720" height="210" rx="10" fill="#faf9f6"/>
  <defs>
    <marker id="f4a1" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
    <marker id="f4a2" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#d97706"/>
    </marker>
  </defs>
  <text x="60" y="26" font-size="13" font-weight="600" fill="#44403c">单轮视角（实验现状）</text>
  <text x="406" y="26" font-size="13" font-weight="600" fill="#44403c">会话视角（生产需要）</text>
  <line x1="360" y1="40" x2="360" y2="190" stroke="#e7e5e4" stroke-dasharray="4,4"/>
  <rect x="60" y="40" width="170" height="26" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="100" y="57" font-size="12" fill="#44403c">那加拿大呢？</text>
  <line x1="145" y1="66" x2="145" y2="82" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4a1)"/>
  <text x="156" y="78" font-size="11" fill="#a8a29e">没有上一轮可看</text>
  <rect x="85" y="84" width="120" height="26" rx="6" fill="#f5f5f4" stroke="#a8a29e"/>
  <text x="111" y="101" font-size="12" fill="#44403c">正则路由器</text>
  <line x1="145" y1="110" x2="145" y2="126" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4a1)"/>
  <rect x="75" y="128" width="140" height="26" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="121" y="145" font-size="12" fill="#92400e">路由失败</text>
  <text x="75" y="172" font-size="11" fill="#a8a29e">模型也答不出「那」指什么</text>
  <rect x="406" y="40" width="170" height="26" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="446" y="57" font-size="12" fill="#44403c">那加拿大呢？</text>
  <line x1="491" y1="66" x2="491" y2="82" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4a1)"/>
  <rect x="421" y="84" width="140" height="24" rx="6" fill="#f5f5f4" stroke="#a8a29e" stroke-dasharray="4,3"/>
  <text x="463" y="100" font-size="12" fill="#44403c">＋ 对话历史</text>
  <line x1="491" y1="108" x2="491" y2="122" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4a1)"/>
  <rect x="431" y="124" width="120" height="26" rx="6" fill="#ffffff" stroke="#d97706"/>
  <text x="457" y="141" font-size="12" fill="#44403c">query 改写</text>
  <line x1="491" y1="150" x2="491" y2="164" stroke="#d97706" stroke-width="1.2" marker-end="url(#f4a2)"/>
  <rect x="406" y="166" width="190" height="26" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="419" y="183" font-size="12" fill="#92400e">加拿大用户想退出，押金怎么退？</text>
  <text x="606" y="183" font-size="12" fill="#15803d">✓ 正常路由</text>
</svg>
</div>

<p class="fig-note">图：同一句「那加拿大呢？」，单轮视角直接路由失败；会话视角先拼上历史做改写，变成自包含问题再分诊。</p>

## 二、知识运营：977 篇不是永恒的

实验里有个数字一直当作常量在用：**977 篇 ICA 知识**。嵌入一次、缓存成 `vec_kb.npy`、之后每一轮检索都在这份静态矩阵上跑。考试场景这样没问题——考卷不变，知识库当然也不用变。

但生产上知识库是活的。爱彼迎的取消政策、赔付规则、费用结构随时会改：上一个新的季节性政策、某地区的税费调整、AirCover 条款修订，每一条都意味着一篇 ICA 文档要更新。这时候问题来了：

**改了 1 篇，需要把 977 篇全部重新嵌入一遍吗？**

<div class="term-card">

**术语白话：增量重建**

不需要，思路和 git 完全一样——**只处理改动的文件，不重打全库快照**。给每篇文档记一条清单（manifest）：文件路径、内容哈希、它对应的切片编号。重建时逐篇算新哈希对比清单：没变的直接复用旧向量，变了的只重嵌这一篇。977 篇里改 1 篇，开销就是 1 篇的嵌入成本。更讲究的做法是事件驱动：政策后台一点「发布」，立刻触发该文档的索引更新，用户永远问不到旧政策。

</div>

第二个问题更隐蔽：**知识库过期了，怎么知道**？<span class="u-sketch">过期不会报警，只会让回答慢慢变错</span>。监控分两层：

- **库存层**——定期扫描每篇文档的更新时间，统计「本周检索命中的文档里，多少是一年前的旧政策」。比例在涨，说明产品在迭代而知识库没跟上。
- **缺口层**——把检索分数普遍很低、甚至没命中的线上问题聚成堆。这批「用户老在问、但库里没有」的问题清单，就是知识库该补什么的直接答案。

体检结论：**索引的骨架有了（977 篇、嵌入缓存、双路检索），但「知识是流动的」这层运维意识整段缺失**。实验里它是一潭静水，<span class="u-sketch">生产里它是一条要定期清淤的河</span>。

<div class="takeaway">

知识库是活的：增量重建管「改了就更新」，新鲜度监控管「过期要知道」——缺一件都在给用户喂旧政策。

</div>


## 三、评测双轨：考卷是回归测试，不是用户心声

先说这层实验里最值钱的遗产：30 题考卷 + judge 判分。篇 3 验证过它的复现性——同一份答案独立判两轮，<span class="hl-data">0.60 和 0.60 分毫不差</span>。这意味着它是个**可重复的测量仪器**，而这恰好对应软件工程里的一个成熟概念：<strong><mark>回归测试</mark></strong>。

以后不管换 adapter、重建索引还是升级基座，跑一遍考卷就知道有没有把原来的能力改坏。生产上这就是 eval CI：每次变更自动触发，分数掉了就拦住不许上线。这一点，实验已经够格了。

但考卷有个天生盲区：**它量的是「离线分数」，用户过的却是「在线生活」**。离线 1.27 分不等于用户买账，两个世界的指标得各管一摊：

| 离线（考卷世界） | 在线（真实用户世界） |
|---|---|
| judge 按参考答案逐题打分 | **deflection rate**：AI 独立解决、没转人工的比例（爱彼迎公开口径约 40-45%） |
| 复现性可以无限重考 | **repeat contact rate**：24-48 小时内同一问题又来问 = 其实没解决 |
| 题目清晰、答案标准 | **CSAT**：会话结束用户主观打分（👍/👎），心情也影响它 |

<div class="term-card">

**术语白话：CSAT**

Customer Satisfaction，客服行业最通用的满意度指标：CSAT = 满意人数 ÷ 总评价人数 × 100%。注意它量的是**主观感受**，deflection 量的是**客观行为**——用户嘴上说满意但再也不来了，或者骂骂咧咧但问题解决了，两个指标要对着看才不会被骗。

</div>

而把这俩世界连起来的动作，叫<strong><mark>离在线校准</mark></strong>：每次更新（换 adapter、动索引），同时记录离线分变化和在线指标变化，攒几轮看它们是否同步。


<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 232" role="img" aria-label="离在线校准散点图：左图七个点沿对角线上扬说明校准成立，右下离群点离线涨在线反而跌，说明考卷出偏；右侧卡片列出改考卷的四个手法">
  <rect width="720" height="232" rx="10" fill="#faf9f6"/>
  <text x="70" y="20" font-size="12" fill="#78716c">在线 deflection 变化（百分点）</text>
  <line x1="70" y1="190" x2="390" y2="190" stroke="#a8a29e"/>
  <line x1="70" y1="30" x2="70" y2="190" stroke="#a8a29e"/>
  <line x1="70" y1="140" x2="390" y2="140" stroke="#d6d3cd" stroke-dasharray="3,4"/>
  <text x="62" y="144" font-size="10" fill="#a8a29e" text-anchor="end">0</text>
  <text x="66" y="204" font-size="10" fill="#a8a29e" text-anchor="end">0</text>
  <text x="150" y="210" font-size="12" fill="#78716c">离线考卷分变化</text>
  <line x1="78" y1="122" x2="330" y2="44" stroke="#d6d3cd" stroke-dasharray="5,4"/>
  <circle cx="110" cy="116" r="3.5" fill="#78716c"/>
  <circle cx="130" cy="110" r="3.5" fill="#78716c"/>
  <circle cx="170" cy="95" r="3.5" fill="#78716c"/>
  <circle cx="190" cy="89" r="3.5" fill="#78716c"/>
  <circle cx="230" cy="74" r="3.5" fill="#78716c"/>
  <circle cx="270" cy="56" r="3.5" fill="#78716c"/>
  <circle cx="310" cy="42" r="3.5" fill="#78716c"/>
  <circle cx="372" cy="176" r="4.5" fill="#d97706"/>
  <text x="240" y="158" font-size="11" fill="#92400e">离群点：离线涨，</text>
  <text x="240" y="172" font-size="11" fill="#92400e">在线反而跌</text>
  <text x="80" y="60" font-size="11" fill="#15803d">同步上扬 = 校准成立，</text>
  <text x="80" y="74" font-size="11" fill="#15803d">敢只看离线分快速迭代</text>
  <rect x="415" y="30" width="290" height="192" rx="8" fill="#ffffff" stroke="#e7e5e4"/>
  <text x="430" y="56" font-size="13" font-weight="600" fill="#44403c">校准失败 → 考卷出偏，改卷四手法</text>
  <text x="430" y="80" font-size="12" font-weight="600" fill="#44403c">① 分布对齐</text>
  <text x="444" y="96" font-size="11" fill="#78716c">按线上真实问题的主题占比配考题</text>
  <text x="430" y="118" font-size="12" font-weight="600" fill="#44403c">② 真题入库</text>
  <text x="444" y="134" font-size="11" fill="#78716c">每月从线上问题里筛一批脱敏进卷</text>
  <text x="430" y="156" font-size="12" font-weight="600" fill="#44403c">③ 加难度梯度</text>
  <text x="444" y="172" font-size="11" fill="#78716c">混入含糊问法、错别字、多轮追问</text>
  <text x="430" y="194" font-size="12" font-weight="600" fill="#44403c">④ 留锚点题</text>
  <text x="444" y="210" font-size="11" fill="#78716c">一部分旧题永不改，新卷才纵向可比</text>
</svg>
</div>

<p class="fig-note">图：离在线校准。多数更新里两个分数同步上扬，校准成立后敢只跑离线考卷快速迭代；一旦出现离群点（离线涨、在线跌），说明考卷出偏了，按右侧四手法改卷——改卷时留一部分锚点题不动，新旧版本才可比。</p>




这个循环每转一圈，考卷就更像真实用户一点。出题老师不能凭感觉出卷，**要看真实考试的大数据来调卷**——考卷不是出给自己做的，是出给「用户会怎么问」的。

体检结论：**离线这半轨已经齐装（考卷 + judge + 复现性验证），在线那半轨和两轨之间的校准循环整段缺失**。缺的原因很简单：没有线上用户就没有在线指标——这层只能等真上线后补，但它的设计可以先想清楚。

<div class="takeaway">

考卷是回归测试，不是用户心声——离在线校准对上了表，离线分数才有预测力。

</div>

## 四、安全兜底：敢答与不敢答之间

篇 2 的 guardrail LoRA 管住了「不该答的」：隐私索取引导报警、威胁不承诺、站外交易拒绝核实，三类越界全部正确拦截。但上线后马上会遇到另一个方向的问题：**该答的里面，哪些是它其实答不了的？**

篇 3 收官时已经碰到过这个问题的雏形：向量 top4 检索后，30 题里还剩 4 题零分，逐题排查后判定是「知识不在 KB / 题目歧义」的<strong><mark>硬缺</mark></strong>——检索修复到此为止。这其实就是生产策略的原型：**检索置信度低于阈值的请求，不硬答，转人工**。检索分数本身就够当置信度信号用，工程上就是一行 `if`。

但「敢不敢答」管住了入口，「答出来的内容可不可信」还得有人管——这就是幻觉审核。困难在于规模：上线后每天几千条回答，人工一条条对 KB 原文根本审不过来。生产标准方案是**人机分层**：



<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 216" role="img" aria-label="幻觉审核分层漏斗：全量回答先过机器全审逐断言溯源，约百分之二被标红进入人工终审；左侧虚线表示人工定期抽核机器判定，考核机器审核员本身的准确率">
  <rect width="720" height="216" rx="10" fill="#faf9f6"/>
  <defs>
    <marker id="f4b1" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
    <marker id="f4b3" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#a8a29e"/>
    </marker>
  </defs>
  <rect x="90" y="34" width="540" height="30" rx="6" fill="#ffffff" stroke="#a8a29e"/>
  <text x="250" y="53" font-size="12" fill="#44403c">全量线上回答（示意：每天 3000 条）</text>
  <line x1="360" y1="64" x2="360" y2="80" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4b1)"/>
  <rect x="90" y="82" width="540" height="30" rx="6" fill="#f5f5f4" stroke="#a8a29e"/>
  <text x="170" y="101" font-size="12" fill="#44403c">① 机器全审：逐断言溯源 ＋ 检索分低 / 用户点踩信号</text>
  <text x="618" y="101" font-size="11" fill="#78716c" text-anchor="end">100%，每条几厘钱</text>
  <line x1="360" y1="112" x2="360" y2="128" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4b1)"/>
  <text x="372" y="124" font-size="11" fill="#92400e">标红约 2%</text>
  <rect x="210" y="130" width="300" height="30" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="292" y="149" font-size="12" fill="#92400e">② 机器标红（约 60 条 / 天）</text>
  <line x1="360" y1="160" x2="360" y2="176" stroke="#d97706" stroke-width="1.2" marker-end="url(#f4b1)"/>
  <rect x="240" y="178" width="240" height="30" rx="6" fill="#fde68a" stroke="#d97706"/>
  <text x="304" y="197" font-size="12" fill="#92400e">③ 人工终审（每天几十条）</text>
  <path d="M 240 193 L 150 193 L 150 114" fill="none" stroke="#a8a29e" stroke-width="1.2" stroke-dasharray="4,3" marker-end="url(#f4b3)"/>
  <text x="36" y="140" font-size="11" fill="#78716c">人工抽核</text>
  <text x="36" y="154" font-size="11" fill="#78716c">机器判定</text>
</svg>
</div>

<p class="fig-note">图：幻觉审核漏斗。机器全审当过滤器，人工只看标红样本；虚线回路是「审核的审核」——人工定期抽核机器判定，漏判率计入质量红线，超标就调审核 prompt 或换更强模型。</p>


<div class="term-card">

**术语白话：逐断言溯源（faithfulness 检查）**

把回答拆成一个个关键断言，逐条问审核模型：「这个断言，能从检索到的 KB 原文里推导出来吗？」答案只有三档：有据（supported）、KB 里没有（not-enough-info）、与原文矛盾（contradicted）。后两档就是嫌疑幻觉。RAGAS 这类评测框架里这个指标叫 faithfulness / groundedness，有现成实现，审一条就是一次 LLM 调用。

</div>

第一层是机器全审：**每一条回答都过**，逐断言溯源 + 风险信号（检索分低、用户点踩、涉及退款金额的重点标记），成本每条几厘钱。第二层是人审：**只看机器标红的**，每天几千条过滤到几十条。


这个分层还有个容易被漏掉的尾巴：**机器审核员自己也要被考核**。人工定期抽一批机器判了「有据」的样本复核——如果发现机器漏掉了 5% 的幻觉（把瞎编判成了有据），就要把误差率计入红线，或者调审核 prompt、换更强的模型。审核的审核（meta-evaluation），用的还是人工抽样。

一句话类比：**机器是保安，人是警察**——保安 7×24 站岗把可疑的全拦下，警察只处理拦下的，还要定期抽查保安有没有放错人。

体检结论：**「不该答的」这半个安全层已经训出来了（guardrail LoRA），「答不了就交人」的策略原型也有了（4 题硬缺判定），缺的是规模化幻觉审核流水线**——好在它全是工程活，方案如上，没有研究风险。

<div class="takeaway">

机器全审当过滤器、人工只看标红样本——别忘了机器审核员自己也要被考核。

</div>

## 五、延迟与成本：给 2.4 秒记一笔账

前三篇从来没量过速度——考试不在乎你答多快，生产在乎：用户盯着输入框，肯等的时间是有限的。所以这次专门给整条 RAG 链路跑了延迟实测（M5 Pro、4B 4bit、hybrid top4、977 篇 KB），每个环节单独计时：

| 环节 | 实测耗时 | 说明 |
|---|---|---|
| 正则路由 | 0.002 ms | 忽略不计 |
| hybrid 检索 | 320 ms | 其中 BM25 全扫 329 ms、向量 2 ms |
| 生成首 token | 199 ms | prompt 681 token 的预填充 |
| 生成全文 | 1.9 s | 173 token，吞吐 90 tok/s |
| **合计** | **≈ 2.4 s** | 用户从提问到读完答案 |


<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 186" role="img" aria-label="一条 RAG 请求 2.4 秒的延迟分解堆叠条：检索 320 毫秒、首 token 199 毫秒、生成 1.9 秒，总长落在 3 秒预算线内，生成段占约百分之七十八">
  <rect width="720" height="186" rx="10" fill="#faf9f6"/>
  <text x="70" y="24" font-size="12" fill="#44403c">一条 RAG 请求的 2.4 秒（M5 Pro 实测）</text>
  <line x1="70" y1="56" x2="670" y2="56" stroke="#e7e5e4"/>
  <text x="70" y="50" font-size="10" fill="#a8a29e" text-anchor="middle">0</text>
  <text x="270" y="50" font-size="10" fill="#a8a29e" text-anchor="middle">1s</text>
  <text x="470" y="50" font-size="10" fill="#a8a29e" text-anchor="middle">2s</text>
  <text x="670" y="50" font-size="10" fill="#a8a29e" text-anchor="middle">3s</text>
  <rect x="70" y="60" width="64" height="30" fill="#a8a29e"/>
  <rect x="134" y="60" width="40" height="30" fill="#d6d3cd"/>
  <rect x="174" y="60" width="383" height="30" rx="4" fill="#fef3c7" stroke="#d97706"/>
  <rect x="557" y="60" width="113" height="30" rx="4" fill="none" stroke="#d6d3cd" stroke-dasharray="4,3"/>
  <text x="200" y="79" font-size="11" fill="#92400e">生成 173 tok @ 90 tok/s ≈ 1.9s</text>
  <line x1="102" y1="60" x2="102" y2="42" stroke="#78716c"/>
  <text x="98" y="38" font-size="11" fill="#78716c" text-anchor="end">检索 320ms</text>
  <line x1="154" y1="60" x2="154" y2="42" stroke="#78716c"/>
  <text x="158" y="38" font-size="11" fill="#78716c">首 token 199ms</text>
  <text x="613" y="79" font-size="11" fill="#a8a29e" text-anchor="middle">余量</text>
  <text x="70" y="128" font-size="12" fill="#44403c">生成占 <tspan font-weight="600">78%</tspan>、检索占 13% —— 想快就得动生成端，优化检索上限只有 0.3 秒</text>
  <text x="70" y="152" font-size="11" fill="#78716c">BM25 全扫 977 篇要 329ms（教学实现线性扫描）；工程级倒排索引毫秒级，差的只是数据结构</text>
  <text x="70" y="172" font-size="11" fill="#78716c">2.4s 能进 3s 预算线，但余量只够吸收一次「检索抖动」——所以缓存和流式输出不是优化项，是必需品</text>
</svg>
</div>

<p class="fig-note">图：实测延迟账本。2.4 秒落在 3 秒预算线内，但生成占 78%——优化优先级由账本决定，不由直觉决定。</p>


这张账本一画出来，两个故事自己跳出来了。

**第一个故事：BM25 拖了整个检索层的后腿。** hybrid 检索里向量那半只要 2 毫秒，BM25 那半要 329 毫秒——慢 160 倍。原因不神秘：我的 BM25 是教学级实现，每次查询把 977 篇文档**全部线性扫一遍**；工程级的全文检索（Lucene 这类）靠倒排索引，先按词定位到候选文档再算分，毫秒级就能完事。这是「demo 能跑」和「工程能上线」的经典差距——<span class="u-sketch">功能一样，性能差一个数量级，差的只是数据结构</span>。

**第二个故事：优化火力该对准谁，账本说了算。** <span class="hl-data">生成占整条链路 78%，检索占 13%</span>——就算把检索优化到零，总延迟也只降 0.3 秒；想快，得在生成端下功夫：流式输出（首 token 199ms 后字就开始往外蹦，用户体感快得多）、更小的模型、更高的量化档位。**没有这张账本，凭直觉很容易去优化那个容易优化的，而不是那个真正占大头的。**

<div class="term-card">

**术语白话：延迟预算分解（latency budget）**

先给总延迟定上限（SLO，比如客服场景 3 秒），再把总预算拆给每个环节：路由 10ms、检索 100ms、首 token 500ms……上线后看各环节实测的 P50/P99（99% 的请求不慢于它——平均数会骗人）对账，超预算的那段就是优化目标。类比装修工期：总工期 3 个月拆给水电瓦工油漆，哪个工种拖了，一眼看出。

</div>

最后一个不得不提的 trade-off：**最准的检索恰好是最慢的**。hybrid（向量+BM25 融合）<span class="hl-data">命中率 83% 全场最高</span>，但被 BM25 拖到 320ms；纯向量 2ms 飞快，命中率低 10 个点。生产上这就是一道选择题：换成工程级 BM25 实现后这个矛盾自然消解；在那之前，延迟敏感的场景可以先走纯向量、牺牲一点命中率的兜底方案。


生成端之外，还有一招能同时省时间和钱的：<strong><mark>别算第二遍</mark></strong>。客服问题的高度重复是出了名的——「怎么退款」一天可能被问几千次，每次都跑一遍检索+生成纯属浪费。缓存从浅到深三层：

| 层 | 做法 | 省掉什么 |
|---|---|---|
| 精确缓存 | 问法一字不差 → 直接返回上次的答案 | 检索 + 生成 |
| 语义缓存 | 问法不同意思相同（「怎么退钱」vs「退款流程」）→ 把问题也嵌入，与缓存问题比相似度，超过阈值直接复用 | 同上，还覆盖换说法 |
| 黄金答案库 | top N 高频问题配人工审核过的标准答案，优先命中 | 同上，还锁死了质量 |

<div class="term-card">

**术语白话：语义缓存**

精确缓存像字典检索：key 必须一字不差。语义缓存像老客服：听到不同说法也知道是同一个问题——把新问题转成坐标（嵌入向量），和缓存里的问题比距离，够近就直接背标准答案。省的不只是 1.9 秒生成，连 320ms 检索都省了。

</div>

但缓存有个生产上最致命的暗坑：**失效**。政策改版的第二天，缓存里的旧答案还在给用户背——<span class="u-sketch">答错比答慢严重得多</span>。工程解法是给每条缓存打上「依据哪篇文档哪个版本」的标签，文档一更新，相关缓存全部作废。这也是第二节「增量重建」的镜像问题：知识是活的，一切依赖它的中间产物都得跟着活。

体检结论：**延迟数字第一次实测就够到 3 秒预算线的边缘，余量不宽裕；好在优化路径清晰——生成端流式输出、检索换工程实现、高频问题走缓存**。这层和前三层不同：它不缺方案，缺的只是把 demo 实现换成工程实现的工作量。

<div class="takeaway">

优化优先级由账本决定，不由直觉决定——生成占 78%，先动生成端，再谈检索。

</div>

## 六、数据飞轮：转人工的对话是最贵的资产


最后一层最有意思，因为它证明了一件事：**飞轮不是上线之后才启动的，前三篇里它已经转过半圈了。**

回头看安抚 LoRA 是怎么来的：它不是凭空设计的，训练数据是 @AirbnbHelp 的 510 段真实对话——官方账号每天回复咆哮的客户，这些回复本身就是「人工修订信号」。这正是爱彼迎 <mark>Agent-in-the-Loop</mark> 论文的核心思想：**客服专家日常工作中顺手产生的修订，就是最好的训练数据**，不需要额外标注团队。安抚 LoRA 的泛化效果（英文咆哮 → DM 话术 + 共情开场）证明这条飞轮路线能转。

上线之后，这个飞轮会多两个燃料来源，而且都是现在系统性浪费掉的：

- **转人工的对话**：用户不满意到要人工的那一刻，对话里写着 AI 到底缺什么知识、什么语气。这是全系统最贵的负样本，比任何合成数据都值钱。
- **幻觉审核的标红样本**（第四层的漏斗副产品）：每一条被标红的回答都是一个现成的 DPO rejected 候选——「这个回答不好」有了实体。


<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 168" role="img" aria-label="数据飞轮循环：线上回答产生的标红与转人工对话经人工修订变成训练数据，DPO 训练新 adapter，fuse 合并后灰度上线，回到线上回答，循环往复">
  <rect width="720" height="168" rx="10" fill="#faf9f6"/>
  <defs>
    <marker id="f4c1" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
    <marker id="f4c2" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#d97706"/>
    </marker>
  </defs>
  <rect x="60" y="40" width="170" height="30" rx="6" fill="#ffffff" stroke="#a8a29e"/>
  <text x="98" y="59" font-size="12" fill="#44403c">① 线上回答</text>
  <rect x="280" y="40" width="190" height="30" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="298" y="59" font-size="12" fill="#92400e">② 标红 / 转人工对话</text>
  <rect x="510" y="40" width="170" height="30" rx="6" fill="#ffffff" stroke="#a8a29e"/>
  <text x="530" y="59" font-size="12" fill="#44403c">③ 人工修订</text>
  <rect x="510" y="104" width="170" height="30" rx="6" fill="#ffffff" stroke="#a8a29e"/>
  <text x="532" y="123" font-size="12" fill="#44403c">④ 训练数据（DPO 对）</text>
  <rect x="280" y="104" width="190" height="30" rx="6" fill="#ffffff" stroke="#a8a29e"/>
  <text x="296" y="123" font-size="12" fill="#44403c">⑤ DPO 训练 90%→100%</text>
  <rect x="60" y="104" width="170" height="30" rx="6" fill="#ffffff" stroke="#a8a29e"/>
  <text x="82" y="123" font-size="12" fill="#44403c">⑥ fuse ＋ 灰度上线</text>
  <line x1="230" y1="55" x2="278" y2="55" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4c1)"/>
  <line x1="470" y1="55" x2="508" y2="55" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4c1)"/>
  <line x1="595" y1="70" x2="595" y2="102" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4c1)"/>
  <line x1="510" y1="119" x2="472" y2="119" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4c1)"/>
  <line x1="280" y1="119" x2="232" y2="119" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4c1)"/>
  <line x1="145" y1="104" x2="145" y2="74" stroke="#d97706" stroke-width="1.2" stroke-dasharray="4,3" marker-end="url(#f4c2)"/>
  <text x="158" y="94" font-size="11" fill="#92400e">下一版能力</text>
  <text x="280" y="92" font-size="11" fill="#92400e">全系统最贵的负样本，比合成数据值钱</text>
</svg>
</div>

<p class="fig-note">图：数据飞轮。② 的转人工对话和审核标红是上线后才有的新燃料；③→⑥ 的半圈（修订→数据→DPO→fuse）前三篇已经打通。</p>


而「数据 → 能力」那半圈，篇 2、篇 3 也已经打通了：DPO 管线在 4B 上把偏好准确率<span class="hl-data">从 90% 抬到 100%</span>（margin +232.6 → +422.7），fuse 一条命令把 adapter 烧进底座。**数据有了出口，闭环就只差工程上的管线串联**。

体检结论：**六层里唯一「实验已经跑通全环」的一层**——数据从哪来（真实对话/修订信号）、怎么用（DPO）、怎么合并回系统（fuse）都有实证。缺的只是线上一环：等真实转人工对话流进来，飞轮就有了自己的燃料。

<div class="takeaway">

转人工的对话是最贵的训练资产——飞轮的燃料，从上线那天才开始充足。

</div>


## 六层体检总表

<table class="check-table">
  <thead>
    <tr><th>层</th><th>生产要回答的问题</th><th>实验里已有的</th><th>还差的</th></tr>
  </thead>
  <tbody>
    <tr><td>会话与路由</td><td>多轮追问怎么分诊？</td><td>规则编排器三路命中</td><td>会话状态 + query 改写</td></tr>
    <tr><td>知识运营</td><td>政策改了怎么办？</td><td>977 篇索引、嵌入缓存</td><td>增量重建 + 新鲜度监控</td></tr>
    <tr><td>评测双轨</td><td>离线涨了用户买账吗？</td><td>30 题考卷 + judge（可复现）</td><td>在线指标 + 校准循环</td></tr>
    <tr><td>安全兜底</td><td>答出来的可信吗？</td><td>guardrail LoRA、硬缺判定</td><td>分层幻觉审核流水线</td></tr>
    <tr><td>延迟与成本</td><td>用户肯等几秒？</td><td><strong>全链路实测 2.4s</strong></td><td>demo 实现 → 工程实现</td></tr>
    <tr><td>数据飞轮</td><td>系统怎么越用越强？</td><td>DPO 管线 + fuse 全通</td><td>线上负样本回流</td></tr>
  </tbody>
</table>

写到这里可以坦白这篇真正的用意了。这六层表格，横着看是体检报告，**竖着看就是一道面试题的标准答题顺序**——「设计一个客服 AI 系统」怎么答：先路由（会话怎么管）、再知识（检索层怎么建）、然后评测（怎么证明它好）、安全（出错了怎么办）、延迟成本（资源账怎么算），最后数据飞轮（它怎么越变越好）。市面上 System Design 八股的通病是每层都在背概念，而这六层每一层背后都挂着实测数字：路由 0.002ms、BM25 全扫 329ms、生成 90 tok/s、judge 重考 0.60/0.60、DPO 90%→100%。<span class="u-sketch"><strong>有数字的架构图，和背出来的架构图，面试官一问就分出来了。</strong></span>

篇 3 结尾说过「系列最后一篇」，这话只对了一半——模型能力的故事确实在那篇收了尾，但模型之外还有一个更大的世界。番外把前三篇的术语钉成了路标，这篇把目光从「把模型做对」挪到「把系统做稳」，算是给这个系列补上了最后一个维度。

四篇正传加一篇番外，至此全部交卷：

## 出处与延伸

<div class="ref-list">

- [Agent-in-the-Loop: A Data Flywheel for Continuous Improvement in LLM-based Customer Support](https://arxiv.org/abs/2510.06674)（Airbnb，2025）——安抚 LoRA「真实修订即训练数据」思路的论文出处
- 本系列：[30M 概念层](/blog/hands-on-mle-01/) · [0.6B 流程层](/blog/hands-on-mle-02/) · [4B 判断层](/blog/hands-on-mle-03/) · [术语路标](/blog/hands-on-mle-glossary/)

</div>

<div class="series-list">

| 篇 | 主题 | 一句话 |
|---|---|---|
| 一 | [30M 概念层](/blog/hands-on-mle-01/) | 预训练、SFT、DPO 是什么，撞墙实录 |
| 二 | [0.6B 流程层](/blog/hands-on-mle-02/) | 三 LoRA + 编排器，客服能力训齐 |
| 三 | [4B 判断层](/blog/hands-on-mle-03/) | 微调 vs 检索算总账：是乘积，不是二选一 |
| 番外 | [术语路标](/blog/hands-on-mle-glossary/) | 14 个词条一次说透，当手册用 |
| 四 | [生产层](/blog/hands-on-mle-04/) | 上线还差六层，每层一张体检单 |

</div>
