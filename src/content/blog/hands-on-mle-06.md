---
title: 上手 MLE（六）：把别人的数字，变成自己的数字
pubDate: 2026-12-02T09:00:00
cover: /covers/blog-hands-on-mle-06.jpg
figure: cabinet
tags: [MLE, 生产化, 评测, RAG, 实战]
summary: 篇 5 借了别人的地图，这篇全动手——judge 双盲校准、评测集分层闸门、过期知识注入、失败 trace 飞轮，四组自己的数字。别人的方法论只是地图，自己的系统要自己踩出数字：judge 值多少分、数字在层粒度才有信息量、过期知识比缺知识更危险、失败 case 分流成可修与结构性。
---

## 为什么评测优先

篇 5 的四道深水区问题——judge 凭什么可信、模拟用户为什么失真、政策半夜更新怎么办、编造政策的锅谁来背——答案都是别人的：DoorDash 怎么校准 judge、某公司怎么管知识时效。别人的方法论只是地图，地图不能替你踩出数字。这篇把其中评测相关的部分在 <span class="hl-data">llm-training-lab</span>（[github.com/JerryBobAI/llm-training-lab](https://github.com/JerryBobAI/llm-training-lab)）上亲手做完：judge 值多少分、数字在层粒度才有信息量、过期知识注入会发生什么、失败 case 怎么回流成评测集。四组自己的数字，每组附带实验脚本的工程坑。

## 实验一：judge 值多少分

我的 judge 是 deepseek-chat 按 2/1/0 rubric 判卷：2=关键信息点都答到且无错误；1=答到部分要点或笼统但方向正确；0=有事实错误、编造或答非所问。篇 3 用它判了 LoRA 与 RAG 的总账。篇 5 引了 DoorDash 的校准七步——问题是：**我的 judge 没校过**。

校准要两样东西：真值来源，和一致率读数。我用最笨的办法，双盲复判：60 份判分记录（30 题 × flat/rag 两赛道），打乱顺序、隐藏赛道与 judge 分，我按同一 rubric 独立重标一遍，然后揭晓对照。

<svg viewBox="0 0 720 170" role="img" aria-label="双盲校准读数：完全一致 85%，±1 档内 100%，kappa 0.766，宽严中性">
  <rect width="720" height="170" rx="10" fill="#faf9f6"/>
  <text x="360" y="38" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">双盲校准读数（60 份判分）</text>
  <rect x="60" y="56" width="180" height="84" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="150" y="98" font-size="20" font-weight="600" fill="#44403c" text-anchor="middle">85%</text>
  <text x="150" y="120" font-size="10" fill="#78716c" text-anchor="middle">完全一致 51/60</text>
  <rect x="270" y="56" width="180" height="84" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="360" y="98" font-size="20" font-weight="600" fill="#44403c" text-anchor="middle">100%</text>
  <text x="360" y="120" font-size="10" fill="#78716c" text-anchor="middle">±1 档内一致</text>
  <rect x="480" y="56" width="180" height="84" rx="8" fill="#fef3c7" stroke="#d97706"/>
  <text x="570" y="98" font-size="20" font-weight="600" fill="#92400e" text-anchor="middle">0.766</text>
  <text x="570" y="120" font-size="10" fill="#92400e" text-anchor="middle">kappa（substantial）</text>
</svg>

读数：完全一致 <span class="hl-data">51/60 = 85%</span>，±1 档内 100%，Cohen's kappa <span class="hl-data">0.766</span>（substantial）。宽严中性：人工均分 0.95，judge 均分 0.93。分赛道也无偏科（flat 赛道一致率 87%，rag 赛道 83%）。

9 条分歧双向散布，可以归成两种可命名的偏差模式。judge 有「<mark>严格扩展症</mark>」——看到答案里有参考答案之外的合理内容就扣档，哪怕新内容没错；我则有「<mark>核心豁免症</mark>」——核心要点对了就放过边缘瑕疵，包括一处日期错误。这 9 条分歧没有一条超过 1 档，也就是说我的 judge 在「方向判断」上与我完全一致，分歧全部发生在「扣分力度」的边缘地带。闸门的容差就取自这里：±1 档噪声带 = 0.34 分。

<div class="term-card">

**术语白话：Cohen's kappa**

两个评分者的一致率可能纯粹来自运气——比如判卷只给 0 或 2，闭着眼乱判也能对一半。kappa 把「运气底座」扣掉，衡量的是**超过随机水平的一致性**：0 是纯运气，1 是完全一致。经验判读区间里 0.61 到 0.80 叫 substantial——我的 0.766 落在里面偏上的位置，意思是这台 judge 的「方向判断」可以上岗，但「扣分力度」要留出 ±1 档的容差。

</div>

<div class="takeaway">

校准不是仪式，是给闸门定容差——噪声带不是拍脑袋的 0.1，是从 60 份双盲判分里量出来的 0.34。

</div>

## 实验二：一把总分是撒谎的

有了一台可信的测量仪器，第二步是把一把总分拆成有信息量的读数。我把 30 道题按「考察的系统能力」分成四层：**D 细节精确**（地名、费率数字——检索最敏感）、**P 操作路径**（步骤、设置）、**C 政策条件**（条件、例外、边界）、**H 硬缺残余**（KB 没有的变更异常场景）。分层基线立刻说话：D 层 1.29 是 flat 的近两倍（0.71），<span class="hl-data">检索增益集中在 D 层</span>；P 层 1.33 全场最稳；C 层 1.43 不靠检索也高（模型推理参与多）；H 层 0.75 垫底——KB 没有的知识，检索帮不了。

<svg viewBox="0 0 720 220" role="img" aria-label="四层基线：D 细节 1.29、P 操作 1.33、C 政策 1.43、H 硬缺 0.75（满分 2），D 层以琥珀色强调检索增益最大">
  <rect width="720" height="220" rx="10" fill="#faf9f6"/>
  <text x="360" y="34" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">四层基线（rag 满分 2）</text>
  <rect x="45" y="116" width="90" height="64" fill="#fef3c7" stroke="#d97706"/>
  <rect x="225" y="114" width="90" height="66" fill="#ffffff" stroke="#d6d3cd"/>
  <rect x="405" y="109" width="90" height="71" fill="#ffffff" stroke="#d6d3cd"/>
  <rect x="585" y="142" width="90" height="38" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="90" y="108" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">1.29</text>
  <text x="270" y="106" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">1.33</text>
  <text x="450" y="101" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">1.43</text>
  <text x="630" y="134" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">0.75</text>
  <text x="90" y="198" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">D 细节精确</text>
  <text x="270" y="198" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">P 操作路径</text>
  <text x="450" y="198" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">C 政策条件</text>
  <text x="630" y="198" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">H 硬缺残余</text>
  <text x="90" y="213" font-size="9.5" fill="#a8a29e" text-anchor="middle">7 题 · 检索增益最大</text>
  <text x="270" y="213" font-size="9.5" fill="#a8a29e" text-anchor="middle">12 题 · 全场最稳</text>
  <text x="450" y="213" font-size="9.5" fill="#a8a29e" text-anchor="middle">7 题 · 模型推理主导</text>
  <text x="630" y="213" font-size="9.5" fill="#a8a29e" text-anchor="middle">4 题 · 检索帮不了</text>
</svg>

闸门逻辑也挂在层上：跌破基线超过噪声带（0.34 分）才算真回归，带内波动是判卷噪声不报警；zero 题数是结构性指标，新增即红灯。我做了双向自验：基线态四层全 PASS，模拟退化（P 层两题 2→0）立即 FAIL/RED。

这节还有个值得坦白的 bug：初版分层标注只有 19 题是真标的，另外 11 题靠脚本的默认值兜底成了 C 层——其中 3 道其实是 P 层。假分布看起来完全合理（C 层 11 题数量最多、基线居中），直到逐题复核才发现。教训：**闸门的分类层必须真覆盖，兜底默认值会造出看起来合理的假分布**。

<div class="takeaway">

一把总分只能告诉你「变了没」，分层读数才能告诉你「哪一层变了、该去修哪一层」——检索增益吃 D 层，模型能力吃 C 层。

</div>

## 实验三：过期知识比缺知识更危险

篇 5 深水区三问「政策半夜更新了，你的 bot 知道吗」——这篇把它做成实验。方法很直接：挑 D 层三道数字题的源文档，静默改数字（佛蒙特州税 9%→11%、伯灵顿市税 2-9%→4-12%、布雷肯里奇执照费 75-175→90-210 美元），不挂任何版本标记——就像真实世界里政策改了但知识库没同步。重算嵌入、重跑检索与生成，同时留三道同层题不动作对照。

<svg viewBox="0 0 720 200" role="img" aria-label="过期注入对照：处理组 1.33 降到 0.67，对照组 1.33 到 1.33 纹丝不动，处理组注入后以琥珀色警示">
  <rect width="720" height="200" rx="10" fill="#faf9f6"/>
  <text x="360" y="34" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">过期注入前后（D 层 3 题，满分 2）</text>
  <text x="130" y="78" font-size="11" font-weight="600" fill="#44403c" text-anchor="start">处理组（文档被改）</text>
  <rect x="130" y="88" width="178" height="22" rx="8" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="318" y="104" font-size="10.5" fill="#78716c">基线 1.33</text>
  <rect x="130" y="118" width="90" height="22" rx="8" fill="#fef3c7" stroke="#d97706"/>
  <text x="230" y="134" font-size="10.5" font-weight="600" fill="#92400e">注入后 0.67</text>
  <text x="130" y="164" font-size="11" font-weight="600" fill="#44403c" text-anchor="start">对照组（不动）</text>
  <rect x="130" y="172" width="178" height="16" rx="8" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="318" y="184" font-size="10.5" fill="#78716c">1.33 → 1.33 纹丝不动</text>
</svg>

读数：处理组 <span class="hl-data">1.33 → 0.67</span>，对照组 <span class="hl-data">1.33 → 1.33</span> 纹丝不动。更值得看的是质：judge 的归因从基线的「要点遗漏」变成了「税率 4%-12% 与标准答案不符，存在事实错误」。模型答案原文带着「根据 ICA 2334」的出处引用——有出处、有引用、有格式，就是错的。**过期知识把失败从「检索不到 → 建议联系人工」（安全失败）变成「检索到了 → 自信输出错数字」（不安全失败）**。

检索层对过期文档是零感知的：向量和 BM25 照常把它排在第一名。<span class="u-sketch">知识新鲜度是内容治理问题，检索架构解决不了</span>——需要版本标记或生效日期进入检索协议。对照组纹丝不动也排除了「实验操作本身造成波动」的混淆。还有个反例值得记：处理组里布雷肯里奇那题持平（基线就只答了管理费部分）——过期数字的伤害需要模型真的消费到它。

<div class="term-card">

**术语白话：错误置信度（confidently wrong）**

「答不出来」和「答错了但很自信」是两种完全不同的失败。前者用户知道要追问，后者用户会照做——客服场景里，一个带出处引用的错误税率比一句「建议联系人工」危险得多。这篇的注入实验证明：知识库里的过期内容会把系统从第一种失败推向第二种。

</div>

<div class="takeaway">

过期知识比缺知识更危险——缺知识是安全失败（联系人工），过期知识是不安全失败（自信输出错数字），而检索架构对它零感知。

</div>

## 实验四：失败 case 不是垃圾，是矿

前三组实验都在「测」，最后一组把评测变成闭环：把 v1 全量报告里四道 0 分题，同模式换锚点改写成 4 道变体题（编号 v2a–d，参考答案全部单源摘自真实 KB 文档），重跑。读数：变体均分 <span class="hl-data">1.50</span> vs 源题 <span class="hl-data">0.25</span>——但 1.50 内部是两种完全不同的故事：

<svg viewBox="0 0 720 250" role="img" aria-label="失败 trace 飞轮：v1 失败 case 改写变体题，重跑后分流为可修失败（检索措辞敏感，0 到 2）与结构性失败（KB 硬缺，复现），新样本回流进回归集 v2">
  <rect width="720" height="250" rx="10" fill="#faf9f6"/>
  <text x="360" y="34" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">失败 trace 飞轮（v1 四道 0 分题 → 变体均分 1.50 vs 源题 0.25）</text>
  <rect x="40" y="56" width="180" height="56" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="130" y="80" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">v1 失败 case</text>
  <text x="130" y="98" font-size="10" fill="#78716c" text-anchor="middle">4 道 0 分题提炼模式</text>
  <rect x="270" y="56" width="180" height="56" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="360" y="80" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">同模式换锚点</text>
  <text x="360" y="98" font-size="10" fill="#78716c" text-anchor="middle">ref 单源摘自真实 KB</text>
  <rect x="500" y="56" width="180" height="56" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="590" y="80" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">重跑探针</text>
  <text x="590" y="98" font-size="10" fill="#78716c" text-anchor="middle">失败是模式级还是偶然</text>
  <rect x="110" y="140" width="240" height="56" rx="8" fill="#fef3c7" stroke="#d97706"/>
  <text x="230" y="164" font-size="11" font-weight="600" fill="#92400e" text-anchor="middle">可修：检索措辞敏感</text>
  <text x="230" y="182" font-size="10" fill="#92400e" text-anchor="middle">2 道换措辞后 0 → 2，1 道 0 → 1</text>
  <rect x="390" y="140" width="240" height="56" rx="8" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="510" y="164" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">结构性：KB 硬缺</text>
  <text x="510" y="182" font-size="10" fill="#78716c" text-anchor="middle">1 道命中文档仍答错，只能补知识</text>
  <text x="360" y="226" font-size="10.5" fill="#78716c" text-anchor="middle">变体题连来源追踪链进回归集 v2（34 题）——守住每一条失败线</text>
</svg>

- **两道换措辞后 0 → 2**（v2b、v2d）：换措辞后检索命中了正确文档，答案立刻满分——源题的失败定性为「<mark>检索措辞敏感</mark>」，可修：知识在 KB，只是 v1 的问法把它带偏了。
- **一道结构性复现**（v2c）：命中了月租政策文档、模型甚至引用了正确的规则文本，但结论组合成「剩余天数房费」（规则是更改后 30 天）——「<mark>KB 硬缺型</mark>」失败在变体上怎么问都失败，只能补知识。

飞轮的真正产出是一条**失败分类学**：可修的失败（检索层）与结构性失败（KB 层）——变体集是区分二者的最低成本探针。4 道变体题连同来源追踪链进了回归集 v2（34 题）：v1 测出失败 → 失败 case 改写变体 → 变体守住这条失败线，未来任何「检索改进」如果让 v2c 从 1 变 2，要么 KB 补了文档，要么模型在编造——变体题提供了哨兵。

<div class="term-card">

**术语白话：失败分类学（可修 vs 结构性）**

同样的 0 分，两种病：知识在库里、问法把它带偏了，是**可修**（改措辞、改检索）；知识压根不在库里，是**结构性**（只能补知识）。区分方法不是猜，是把失败 case 换个锚点重考一遍——变体答对了说明可修，变体照错说明结构性。4 道变体题就是 4 支探针。

</div>

<div class="takeaway">

失败 case 不是垃圾，是矿——改写成变体重考一遍，就能把「可修的检索问题」和「要补知识的硬缺」分开，每个失败都值得一条回归样本。

</div>

## 四组数字放一张表

| 实验 | 问题 | 读数 | 一句话带走 |
|---|---|---|---|
| judge 校准 | 我的 judge 值多少分 | 85% 一致 / kappa 0.766 | ±1 档噪声带=0.34，闸门容差联动 |
| 分层闸门 | 一把总分拆成读数 | D 1.29 / P 1.33 / C 1.43 / H 0.75 | 检索增益集中 D 层；兜底默认值造假分布 |
| 新鲜度 | 过期知识注入会怎样 | 处理组 1.33→0.67，对照不动 | 过期知识把安全失败变成不安全失败 |
| 飞轮 | 失败 case 回流 | 变体 1.50 vs 源题 0.25 | 失败分两类：检索层可修，KB 层要补知识 |

## 什么没做

四道深水区还剩三道没动：模拟用户为什么失真（篇 5 深水区二）、政策更新管线（有了新鲜度实验的读数，管线怎么搭有了靶子）、编造政策的责任划分。这三道够篇 7 的体量。另外，评测集 v2 目前 34 题，还在 H 层扩容（KB 没覆盖的变更异常场景值得系统性地从客服工单里挖）。

## 系列至此

篇 1 在 30M 模型上踩完训练的坑，篇 2 把客服能力训齐，篇 3 给微调与检索算总账，篇 4 画出六层地图，篇 5 列出深水区清单，篇 6 把评测层的数字亲手测出。系列下一步（篇 7）的三道深水区还在原位——模拟用户、政策更新管线、编造责任。评测层现在有仪器、有读数、有闸门、有飞轮：**数字有了出处，红线有了依据**。

<div class="ref-list">

- McHugh — [*Interrater reliability: the kappa statistic*](https://doi.org/10.11613/bm.2012.031)（2012）— kappa 0.61-0.80 即 substantial 的判读区间
- DoorDash — [*A Simulation and Evaluation Flywheel to Develop LLM Chatbots at Scale*](https://careersatdoordash.com/blog/doordash-simulation-evaluation-flywheel-to-develop-llm-chatbots-at-scale/)（2026-01）— 篇 5 引过的校准协议，这篇的校准实验是对它的本地复刻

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
| 六 | [评测层](/blog/hands-on-mle-06/) | 四组自己的数字：校准、分层、新鲜度、飞轮 |

</div>
