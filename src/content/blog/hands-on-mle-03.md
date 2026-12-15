---
title: 上手 MLE（三）：给微调与检索的争论算笔总账
pubDate: 2026-11-30T09:02:00
cover: /covers/blog-hands-on-mle-03.jpg
figure: cabinet
tags: [MLE, RAG, 检索, LoRA, 实战]
summary: 同一张考卷，五组实验——把「模型规模」和「检索质量」两个变量彻底拆开，得到一条单调曲线和一个定量答案：微调与检索不是二选一，是乘积。
seoDescription: 微调还是检索？同一张考卷五组实验，把模型规模和检索质量拆开——不是二选一，是乘积，还有一个定量答案。
---

<!-- 开篇 -->

系列最后一篇，处理一场悬了很久的争论。篇 2 结尾留了个刺眼的平局：同一张 30 题考卷，<span class="hl-data">闭卷微调（flat LoRA）0.43 分，开卷检索（RAG）也是 0.43 分</span>。「**微调派和检索派谁更强**」这个问题，在 0.6B 的尺寸上分不出胜负。

这篇把这场争论做个了断。做法说起来简单到有点笨：<span class="u-sketch"><strong>把两个变量拆开，一个一个单独动</strong></span>。先动模型（0.6B 换 4B，检索不动），再动检索（窗口扩一倍、换成向量检索，模型不动），最后把两路检索合起来（hybrid）。五组实验跑完，得到一条漂亮得不太真实的单调曲线，和一个可以写进汇报里的结论。

## 先看清平手：平均分是会撒谎的

拿到 0.43 vs 0.43 的第一反应是「两条路打平了」，差点就这么写进复盘。幸好把 30 题逐题拉开看了一眼——**平局下面藏着一颗雷**。

- 有 6 道题 RAG 大胜：全是「XX 城市的退税费率是多少」这类**<mark>地名+数字细节题</mark>**。检索只要命中那篇文档，答案直接照抄，2 分到手；flat 全靠猜，0 分。
- 有 10 道题 flat 小胜：BM25 检索偏了，捞回来的文档答非所问，RAG 照着错文档胡编只能 0 分；flat 靠泛化硬保底 1 分。

一边是大胜一边是小胜，加起来平均分竟然一样。<span class="u-sketch"><strong>平均分把「检索命中就满分」和「检索偏了就崩盘」这两种截然不同的行为，抹成了同一个数字</strong></span>。如果只看均分做决策，就会得出「两条路线随便选」的错误结论——而真相是它们在不同题型上各有死穴。

顺带说一句 judge 的可靠性，毕竟所有数字都出自它之手：把 flat 的同一份答案让判卷人独立判了两轮，<span class="hl-data">0.60 和 0.60，分毫不差</span>。判卷标准固定 + 同卷可重考，这个评测基建在后面五组实验里反复回收。

<div class="takeaway">

平均分会撒谎：0.43 vs 0.43 逐题拉开，一边是大胜一边是小胜——两种截然不同的死穴被抹成了同一个数字。

</div>

## 第一刀：只换模型，0.6B 换 4B

变量拆解的第一刀，砍向模型规模。Qwen3-4B，<span class="hl-data">MLX 4bit 量化后 2.26GB</span>，我的 MacBook 照样跑得动——训练还是那 5082 条政策 QA、还是 rank 8 / 16 层 / lr 1e-4 的同一套配方，1500 步 25 分钟，loss 从 5.585 收敛到 1.371。

同卷重考，结果有点意外：**<span class="hl-data">flat 0.63，RAG 0.63</span>——还是平手**。

两个 0.63 都比上次涨了 0.20，但涨的原因完全不同，这才是有意思的地方：

- **flat 的 0.63 是涨给自己的**：4B 的概念先验更足，LoRA 挂上之后政策细节记得更牢。但注意，它已经摸到了 rank 8 这块便签的<mark>容量天花板</mark>——后面你会看到它再也不动了。
- **RAG 的 0.63 是涨给「读得懂」的**：检索命中率一分没变（还是那 30%），涨的全部来自 4B 终于读得懂检索进来的文档了——0.6B 时代「检索命中了但末端读不懂」的损耗被修掉了。可是剩下那 70% 检索根本没命中的题，模型再强也无能为力。

<span class="u-sketch"><strong>同一个 0.63，一面撞在便签容量的墙上，一面撞在检索命中率的墙上</strong></span>。平局还在，但两个变量的墙已经露出来了——下一刀砍检索那面。

<div class="takeaway">

换底座两边各涨 0.20，但涨的原因完全不同：flat 涨给自己的先验，RAG 涨给「读得懂」——两堵墙从此分开可见。

</div>

## 第二刀：检索质量，一格一格抬

砍检索那面墙之前，先得量化它。写了个小脚本把「<mark>检索命中率</mark>」单独测了出来：30 道题，逐题看检索器捞回的文档里有没有真正能答题的那篇。BM25 top2（每次取排名前 2 的文档）的命中率只有 <strong><span class="hl-data">30%</span></strong>——七成题目，模型还没开口，检索就已经输了。

现在开始一格一格抬检索质量。每抬一格，模型不动，只动检索：

**第一格：BM25 top2 → top4**。把每次喂给模型的文档从 2 篇扩到 4 篇，命中率 30% → 47%。就是这一个纯检索层的改动，考卷上平局首次被打破：flat 0.60（纹丝不动，噪声范围内），RAG **0.87**——比 4B 升级带来的涨幅（+0.20）还大。分离开始了。

**第二格：BM25 → 向量检索**。BM25 的短板是它只认字面：题目问「孩子闹脾气怎么安抚」，知识库里写的是「处理儿童旅客的情绪行为」，字面不重叠，它就瞎了。换 embedding 向量检索——把每篇文档和每道题都变成一个语义向量，按「意思近不近」而非「字面像不像」来配对。这一格直接把命中率从 47% 抬到 <strong><span class="hl-data">73%</span></strong>，RAG 分数冲到 <strong><span class="hl-data">1.10</span></strong>。

实现上有个小值得说的点：向量检索听起来要一堆深度学习基础设施，实际上这个项目里**零 torch 依赖**——一个 95MB 的 bge-small-zh 嵌入模型（ONNX 格式）+ onnxruntime，977 篇文档各算一次向量存成文件，之后每次查询就是一次矩阵乘法。977 篇的规模根本轮不到 FAISS 这类专门的向量检索库出场——注意它不是模型，是查找加速器：bge 这类嵌入模型管「把文字翻译成坐标」，FAISS 管「在海量坐标里秒速找近邻」，而 977 篇的量级用 numpy 精确算完全库只要毫秒，加速器没有用武之地。<span class="u-sketch"><strong>别被「向量数据库」这个词唬住，先看你的库有多大。</strong></span>

**第三格：top4 → top6**。窗口再扩两篇，命中率 73% → 80%，RAG 1.23。开始出现边际收益递减的苗头——新增的两篇文档大多答不了新题，只是陪跑。

到这里，把五轮数据排在一起，那张矩阵自己会说话——检索每抬一格 RAG 就爬一格，flat 纹丝不动：

| 配置 | 检索命中率 | flat（闭卷） | RAG（开卷） |
|---|---|---|---|
| 0.6B + BM25 top2 | 30% | 0.43 | 0.43 |
| 4B + BM25 top2 | 30% | 0.63 | 0.63 |
| 4B + BM25 top4 | 47% | 0.60 | 0.87 |
| 4B + 向量 top4 | 73% | 0.60 | 1.10 |
| 4B + 向量 top6 | 80% | 0.60 | 1.23 |

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 320" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="检索命中率与答题分的单调曲线：RAG 随命中率爬升，flat 恒定不动">
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <!-- 坐标轴 -->
  <line x1="90" y1="250" x2="660" y2="250" stroke="#44403c" stroke-width="1.5"/>
  <line x1="90" y1="250" x2="90" y2="40" stroke="#44403c" stroke-width="1.5"/>
  <!-- y 轴刻度 -->
  <g font-size="11" fill="#78716c">
    <text x="82" y="254" text-anchor="end">0</text>
    <text x="82" y="184" text-anchor="end">0.5</text>
    <text x="82" y="114" text-anchor="end">1.0</text>
    <text x="82" y="44" text-anchor="end">1.5</text>
  </g>
  <g stroke="#e7e5e4" stroke-width="1">
    <line x1="90" y1="180" x2="660" y2="180"/>
    <line x1="90" y1="110" x2="660" y2="110"/>
    <line x1="90" y1="40" x2="660" y2="40"/>
  </g>
  <!-- x 轴标签：四组命中率 -->
  <g font-size="11" fill="#78716c" text-anchor="middle">
    <text x="150" y="270">30%</text>
    <text x="270" y="270">47%</text>
    <text x="390" y="270">73%</text>
    <text x="510" y="270">83%</text>
  </g>
  <text x="375" y="298" font-size="12" fill="#78716c" text-anchor="middle">检索命中率（30% → 47% → 73% → 83%）</text>
  <!-- flat 恒定线 -->
  <line x1="150" y1="166" x2="510" y2="166" stroke="#a8a29e" stroke-width="2" stroke-dasharray="5,4"/>
  <g font-size="12" fill="#a8a29e">
    <text x="525" y="162">flat</text>
    <text x="525" y="178">恒定 ~0.6</text>
  </g>
  <!-- RAG 单调爬升折线 -->
  <polyline points="150,166 270,124 390,80 510,53" fill="none" stroke="#d97706" stroke-width="2.5"/>
  <g fill="#d97706">
    <circle cx="150" cy="166" r="4"/>
    <circle cx="270" cy="124" r="4"/>
    <circle cx="390" cy="80" r="4"/>
    <circle cx="510" cy="53" r="4"/>
  </g>
  <g font-size="12" fill="#d97706" font-weight="600">
    <text x="150" y="152" text-anchor="middle">0.63</text>
    <text x="270" y="110" text-anchor="middle">0.87</text>
    <text x="390" y="66" text-anchor="middle">1.10</text>
    <text x="510" y="40" text-anchor="middle">1.27</text>
  </g>
  <g font-size="12" fill="#d97706">
    <text x="525" y="57">RAG</text>
    <text x="525" y="73">单调爬升</text>
  </g>
</svg>
</div>

这张图就是整篇的题眼：**RAG 分数是命中率的函数——命中率每抬一格，它就跟着爬一格，从 0.63 一路到 1.27；而 flat 那条虚线从头到尾纹丝不动，钉死在 0.6 附近**。4B 换底座时它涨过一次（0.43→0.63），之后就再也一动不动——rank 8 的 LoRA 便签，写满就是写满了。两个变量的贡献在这张图上被拆得干干净净：<span class="u-sketch"><strong>模型能力决定 flat 的起点，检索质量决定 RAG 的斜率</strong></span>。

细心的你可能注意到，图上最后一个点（83%、1.27）还没在表格里出现过——那是检索这场戏的最后一格：两条检索路线的融合。压轴的它值得单独一节。

## 所以，微调还是检索？

先把五轮实验压缩成一个结论：<span class="u-sketch"><strong>「微调 vs 检索」是个伪问题——两者管的是答案质量这根链条上不同的环节，真正的关系是<mark>乘法</mark>，不是二选一</strong></span>。

- <span class="u-sketch"><strong>微调管「读得懂、答得像」</strong></span>：4B 换底座那一轮，flat 和 RAG 各涨 0.20——模型变强，两条路同时受益。它决定的是你拿到文档之后能榨出多少东西，以及没文档时能不能泛化保底。
- <span class="u-sketch"><strong>检索管「拿不拿得到该拿的」</strong></span>：命中率 30% 时，4B 再强也只有 30% 的题有材料可读；抬到 73%，同样的 4B 立刻多拿 0.47 分。它决定的是题目的「入场券」。

回想篇 2 提过的那篇 Airbnb 论文——它说「RAG 优于把知识塞进权重」，当时我们照着做并复现了平手，还在怀疑结论。现在有了这张矩阵，才看清论文结论成立的前提：**他们用的是生产级检索器**。命中率本来就在八九成的系统里，检索确实是首选；而你的检索器如果只有 30 分，先补检索，再谈路线之争。<span class="u-sketch">别人的结论带不带前提，比结论本身重要。</span>

还有个反直觉的收获值得单独立住：<span class="u-sketch"><strong>flat 那条恒定的 0.6 虚线，是整个实验里最有信息量的失败</strong></span>。它证明 rank 8 LoRA 的容量是真实存在的硬顶——多强的底座都顶不破。想突破它就得加 rank，而加 rank 就更接近全量微调的成本曲线……在知识注入这个场景里，微调的经济学天生不如检索。这比「RAG 赢了」有价值得多，因为它解释了**为什么赢**。

<div class="takeaway">

「微调 vs 检索」是伪问题：模型能力定 flat 的起点，检索质量定 RAG 的斜率——答案是乘积，不是二选一。别人的结论带不带前提，比结论本身重要。

</div>

## 最后一格：让两个检索员同台

向量检索不是终点。看它剩下的失分题，有个共同点：全是「照片不符退全款」「身份变更」「银行卡注销」这类**变更/异常场景**——查询里的关键词（「退全款」「注销」）和知识库文章的标题措辞对不上，语义检索也漂走了。

但这恰恰是 BM25 的主场：它不懂语义，可它对**字面的精确匹配**近乎偏执——「注销」两个字出现在哪篇文档里，它一找一个准。也就是说，两条路线的失分题恰好错开：向量漏的字面题，BM25 能捞回来；BM25 漏的语义题，向量稳稳接住。<span class="u-sketch"><strong>它们不是竞争关系，是互补关系。</strong></span>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="混合检索：向量与 BM25 各出一份榜单，RRF 融合排序">
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <defs>
    <marker id="arr3" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
    <marker id="arr4" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#d97706"/>
    </marker>
  </defs>
  <!-- 左：向量检索 -->
  <rect x="50" y="40" width="200" height="86" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="150" y="66" font-size="14" font-weight="600" fill="#44403c" text-anchor="middle">向量检索</text>
  <text x="150" y="88" font-size="12" fill="#78716c" text-anchor="middle">按「意思」找 · 语义配对</text>
  <text x="150" y="110" font-size="11" fill="#d97706" text-anchor="middle">接得住：孩子闹脾气 → 儿童情绪</text>
  <!-- 右：BM25 -->
  <rect x="470" y="40" width="200" height="86" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="570" y="66" font-size="14" font-weight="600" fill="#44403c" text-anchor="middle">BM25</text>
  <text x="570" y="88" font-size="12" fill="#78716c" text-anchor="middle">按「字面」找 · 精确匹配</text>
  <text x="570" y="110" font-size="11" fill="#d97706" text-anchor="middle">接得住：注销 → 注销流程</text>
  <!-- 汇入箭头：折线插入 RRF 框顶，两个接入点分开落位 -->
  <path d="M 150 126 L 150 158 L 330 158 L 330 172" fill="none" stroke="#78716c" stroke-width="1.5" marker-end="url(#arr3)"/>
  <path d="M 570 126 L 570 158 L 390 158 L 390 172" fill="none" stroke="#78716c" stroke-width="1.5" marker-end="url(#arr3)"/>
  <!-- RRF 融合框 -->
  <rect x="270" y="172" width="180" height="56" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="360" y="196" font-size="14" font-weight="600" fill="#92400e" text-anchor="middle">RRF 融合</text>
  <text x="360" y="215" font-size="11" fill="#92400e" text-anchor="middle">两份榜单都靠前 → 更靠前</text>
  <!-- 输出箭头 -->
  <line x1="360" y1="228" x2="360" y2="248" stroke="#d97706" stroke-width="1.5" marker-end="url(#arr4)"/>
  <!-- 输出 -->
  <text x="360" y="272" font-size="12" fill="#44403c" text-anchor="middle">融合榜单 top4 —— 命中率 73% → 83%，无需调任何参数</text>
  <!-- 侧注 -->
  <text x="360" y="30" font-size="11" fill="#a8a29e" text-anchor="middle">两个图书员：一个懂你想要什么，一个记得书名在哪一排</text>
</svg>
</div>

融合用的是 <mark>RRF</mark>（Reciprocal Rank Fusion），听起来玄，做法土：让向量检索和 BM25 各自出一份排名榜单，然后按「倒数排名」给分——在某一路排第 1 的文档得 1/61 分，排第 2 得 1/62，两份榜单的得分相加重新排序。**两路都排前的文档稳居头部，只在一路上榜的也有机会留在名单里**。整个过程没有一个需要手调的权重——这也是它比「给两路打分加权平均」更受欢迎的原因，白捡的性能不欠调参的债。

同卷再考：命中率 top4 从 73% 抬到 <strong><span class="hl-data">83%</span></strong>（top6 抬到 87%，头部不受损），RAG 冲到 <strong><span class="hl-data">1.27</span></strong>——全线新高，而且用的窗口比向量 top6 还小（top4），性价比反而更高。零分题从 5 道降到 4 道。

**剩下那 4 道零分题，两路检索合力也捞不回来**——翻看题目，全是「变更/异常场景」的处理流程，答案压根就不在知识库里。检索的修复到此为止：检索器只能捞库里有的东西，库里没有的，神仙也捞不出来。这 4 道题的归宿不是检索优化，是知识库运营——该去找业务方补文档了。<span class="u-sketch">知道在哪停下，和知道怎么继续，是同一种能力。</span>

<div class="takeaway">

检索器只能捞库里有的东西：零分题的归宿不是检索优化，是知识库运营——该去找业务方补文档了。

</div>

## 顺手补一笔：DPO 在 4B 上还灵吗

检索收官了，回头把篇 2 的另一条线——DPO——在 4B 上也复验了一遍。代码零改动（上次就把脚本参数化好了，换个模型路径直接跑），复用同一批 300 对偏好数据，200 步 283 秒，结果和篇 2 放在一起看：

| 模型 | 偏好准确率（训练前 → 后） | 偏好 margin（训练前 → 后） |
|---|---|---|
| 0.6B（篇 2） | 53% → 97% | +150 → +310 |
| **4B（本篇）** | 90% → **100%** | +232.6 → **+422.7** |

两行一对照，规律浮出水面：<span class="u-sketch"><strong>底座越强，偏好基线越高</strong></span>——0.6B 出厂时对「好答案坏答案」只有五五开的模糊分辨，4B 出厂自带 90% 的判断力，连 margin 的起点都高出快一倍。所以 DPO 在 4B 上的角色变了：不是翻盘，是**啃最后一段硬骨头**（90%→100%），把「差不多都对」磨成「说到做到」。另一头，「SFT 管知识形状、DPO 管说话方式」的分工在 4B 上原样复现——说话方式练得再好，事实精度还是得靠检索兜底，这就是上一篇说过的那个回旋镖，本篇用一张矩阵把它接住了。

## 系列收官：三篇连起来看

到此，三篇各自的任务都交卷了：

| 篇 | 模型 | 教的是 | 最有价值的时刻 |
|---|---|---|---|
| 一 | 30M | 概念：预训练、SFT、LoRA、DPO，以及**为什么需要先验** | 三连败之后才看懂微调的边界 |
| 二 | 0.6B | 流程：评测先行、多 LoRA、编排、DPO | 手写 DPO 循环，53%→97% |
| 三 | 4B | 判断：变量拆解、乘积关系、**知道在哪停** | flat 恒定 0.6 的那条虚线 |

三篇的技术栈在膨胀（30M → 0.6B → 4B），但真正该带走的不是模型越来越大，而是<span class="u-sketch"><strong>每个失败都在缩小下一次的搜索空间</strong></span>：篇 1 学会「没有先验微调无效」，篇 2 学会「DPO 对 rejected 质量敏感」，篇 3 学会「平均分会撒谎、检索有前提」。这些坑册上的每一行，下次遇到新问题都直接排除一个方向——这就是「上手 MLE」四个字的全部含义：不是学完，是开始。

按惯例交代投入与分工：所有实验都在这台 MacBook 上跑完，没花一分钱 GPU 账单——4B 量化包 2.26GB，训练最长的一段 25 分钟，评测就是那张 30 题考卷反复重考。代码、调试、排坑依旧全程是 AI 闭环完成的，我的工作还是那三样：立项时把问题问对、跑完时看懂报告、复盘时把关键转折追问一遍——外加把这个系列写给你看。三篇写完，最诚实的总结是：<span class="u-sketch"><strong>我没有变成能从零实现 DPO 的人，但变成了能验收 DPO 项目的人</strong></span>。在 AI 把「打字」的成本打到趋近于零的今天，后者可能才是多数人该练的位置。

系列到这里告一段落。下一站还没想好——可能是把这些模型接进真实产品里折腾，也可能换个题目继续陪跑。想看什么，来信或者评论区说。

## 出处与延伸

<div class="ref-list">

- [BAAI/bge-small-zh-v1.5](https://huggingface.co/BAAI/bge-small-zh-v1.5) — 中文嵌入模型（ONNX，95MB）
- [facebookresearch/faiss](https://github.com/facebookresearch/faiss) — 向量查找加速器（本项目 977 篇规模未用到）
- G. V. Cormack et al. — [*Reciprocal Rank Fusion Outperforms Condorcet and Individual Rank Learning Methods*](https://dl.acm.org/doi/10.1145/1571941.1571949)（SIGIR 2009）

</div>

<div class="series-list">

| 篇 | 主题 | 一句话 |
|---|---|---|
| 一 | [30M 概念层](/blog/hands-on-mle-01/) | 预训练、SFT、DPO 是什么，撞墙实录 |
| 二 | [0.6B 流程层](/blog/hands-on-mle-02/) | 三 LoRA + 编排器，客服能力训齐 |
| 三 | [4B 判断层](/blog/hands-on-mle-03/) | 微调 vs 检索算总账：是乘积，不是二选一 |
| 番外 | [术语路标](/blog/hands-on-mle-glossary/) | 14 个词条一次说透，当手册用 |
| 四 | [生产层](/blog/hands-on-mle-04/) | 上线还差六层，每层一张体检单 |
| 五 | [深水区层](/blog/hands-on-mle-05/) | 四道深水区的巡检，一副带出处的骨架 |

</div>
