---
title: 上手 MLE（一）：从零训个 30M 的小模型
pubDate: 2026-11-30T09:00:00
cover: /covers/blog-hands-on-mle-01.jpg
figure: turntable
tags: [MLE, 预训练, LoRA, NanoGPT, 实战]
summary: 我从零训了一个 30M 参数的小语言模型：学会了我说话的语气，却什么知识都教不会。预训练、SFT、LoRA、DPO 在最小模型上全踩一遍。
seoDescription: 30M 的小模型学会了我的语气，却什么知识都教不会——这个失败比成功值钱。预训练、SFT、LoRA、DPO，坑全踩一遍。
---

<!-- 开篇 -->

我给自己定了一个上手机器学习工程（MLE）的项目：训练一个能查着手册回答客户问题的客服模型。整个系列三篇——第一篇从零训一个最小的模型，把能踩的坑全踩一遍；第二篇换上真正的开源模型微调；第三篇用一张考卷把微调和检索的争论做个了断。

这篇从 30M 参数开始。作为参照，<span class="hl-data">GPT-3 有 1750 亿参数</span>，我的模型是它的六千分之一，训练两个小时就能跑完一轮。它最后学会了我说话的语气，却什么知识都教不会——而我后来发现，**搞清楚它为什么学不会，比跑通十个教程都值钱**。

## 预训练是什么：猜下一个词

大模型的本事，来源是一个朴素到近乎无聊的游戏：**遮住句子的下一个词，让模型猜**。「今天天气真」——猜「好」；「床前明月」——猜「光」。在海量文本上把这个游戏玩几十万圈，模型就学会了语言的统计规律：哪些词经常一起出现、句子怎么接、事实怎么陈述。

衡量猜得好不好的指标叫 <strong><mark>loss（损失）</mark></strong>：模型猜错得越离谱，loss 越高。训练就是让 loss 一路往下走。我先用 Karpathy 的 nanoGPT 教学项目热身——在莎士比亚全集上从零训一个 10.65M 参数的小模型，词表只有 65 个字符。跑 20 步冒烟，loss 从 4.28 降到 2.77：曲线在动，管线是通的。

整个过程就是一个循环：

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:680px" viewBox="0 0 680 300" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="训练循环示意：语料、猜下一词、算 loss、更新参数四个节点顺时针循环">
  <rect width="680" height="300" fill="#faf9f6" rx="10"/>
  <defs>
    <marker id="arr" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="340" y="52" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">训练循环：GPT 的全部秘密</text>
  <!-- 四节点顺时针：上=语料 右=猜下一词 下=算loss 左=更新参数 -->
  <g font-family="sans-serif">
    <rect x="255" y="80" width="170" height="44" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="340" y="107" text-anchor="middle" font-size="15" fill="#44403c">① 一批语料文本</text>
    <rect x="470" y="150" width="180" height="44" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="560" y="177" text-anchor="middle" font-size="15" fill="#44403c">② 猜下一个词</text>
    <rect x="255" y="222" width="170" height="44" rx="8" fill="#f0f9f1" stroke="#44403c" stroke-width="1.2"/>
    <text x="340" y="249" text-anchor="middle" font-size="15" fill="#44403c">③ 对照答案，算 loss</text>
    <rect x="16" y="150" width="208" height="44" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.4"/>
    <text x="120" y="177" text-anchor="middle" font-size="14" fill="#92400e" font-weight="bold">④ 把参数往对的方向挪一点</text>
    <!-- 箭头 顺时针 -->
    <path d="M 425 102 L 558 148" fill="none" stroke="#78716c" stroke-width="1.3" marker-end="url(#arr)"/>
    <path d="M 558 196 L 427 242" fill="none" stroke="#78716c" stroke-width="1.3" marker-end="url(#arr)"/>
    <path d="M 253 242 L 122 196" fill="none" stroke="#78716c" stroke-width="1.3" marker-end="url(#arr)"/>
    <path d="M 122 148 L 253 102" fill="none" stroke="#78716c" stroke-width="1.3" marker-end="url(#arr)"/>
    <text x="340" y="150" text-anchor="middle" font-size="12" fill="#78716c">循环转几十万圈</text>
    <text x="340" y="170" text-anchor="middle" font-size="12" fill="#78716c">= 训练</text>
  </g>
</svg>
</div>
</div>

没有更高深的魔法。所谓「<mark>预训练</mark>」，就是把上面这个循环在海量文本上转到几十万圈，转出一个对语言规律了如指掌的参数集合。

## 动手：30M 从零训起

热身完，上正式实验品。我基于开源项目 minimind 的框架，从零搭了一个 30M 参数的 Transformer：隐藏维度 512、堆 8 层。训练全程在一台 MacBook Pro（M5 Pro 芯片）上跑，没有租任何云 GPU——Apple 芯片的统一内存跑这种小模型很舒服，fp16 混合精度下一步只要 0.2 秒，一个 epoch（把语料完整过一遍）约 4 万步，两个小时出头。凌晨挂上，早上起来模型就训好了，电费可以忽略。

预训练跑完，我兴奋地跟它对话，然后得到了这次项目里第一个重要的认知：

<span class="u-sketch"><strong>它会说话，但它什么都知道吗？不，它什么都不知道。</strong></span>

它能吐出语法通顺、标点正确的中文句子，像模像样地续写你给它的话。但你问它任何事实性问题，它就开始流畅地胡说八道。这不是 bug，是预训练的本质决定的：39695 步的循环只够它学会「中文句子长什么样」，远远不够它记住任何事实。<span class="u-sketch"><strong>预训练教的是语言，不是知识</strong></span>——30M 的脑子装不下，就像你不能指望一个只学过拼音的孩子谈论公司法。

<div class="takeaway">

预训练教的是语言，不是知识。近 4 万步循环够学会「怎么说」，远远不够学会「说什么」——先验地基不是训练时长能补的。

</div>

## 微调它：指令跟随点亮了

下一步是业界每个人都会做的第二件事：**<mark>监督微调（SFT）</mark>**——拿一批「指令 + 标准回答」的问答对继续训练，教模型听懂人话、按格式干活。minimind 自带 90 万条中文指令数据，全量跑要 9 个小时，我随机采样了 5 万条，40 分钟跑完，loss 从 2.06 收敛。

效果用一套 8 题的自动测试验收，结果泾渭分明：

- **指令跟随点亮了**：让它「介绍自己的特长」「解释一个概念」「写一段代码」，格式、口吻、任务类型全对，像个听话的助手；
- **事实仍然一团糊**：问它具体知识，照样编。

这个结果在 30M 的尺度上是正常天花板，但它清晰地把模型的「能力」切成了三层：**语言能力**（预训练给的）、**听话能力**（SFT 给的）、**知识**（两层都没给）。第三层怎么补？这就引出了全文的主角。

<div class="takeaway">

一次微调，把能力切成三层：语言（预训练给的）、听话（SFT 给的）、知识（谁都没给）。三层不是一种东西，补法也完全不同。

</div>

## 正式课题：教它当客服

课题设定：让这个模型学会回答客服问题。我从 Airbnb 帮助中心抓了 990 篇真实帮助文档（公开、结构规整、从取消订单到退款政策应有尽有），加工成政策问答对当教材。

训练方法选了 **<mark>LoRA</mark>**。它是低成本微调的事实标准，思路非常聪明：**原模型的参数全部冻结不动，只在旁边训练一小块「补丁」**——通常只有原模型百分之几的参数量，推理时叠加生效。

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:680px" viewBox="0 0 680 270" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="LoRA 示意：冻结的大书旁贴便签，推理时叠加生效">
  <rect width="680" height="270" fill="#faf9f6" rx="10"/>
  <defs>
    <marker id="arr2" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <g font-family="sans-serif">
    <!-- 左：冻结的大书 -->
    <rect x="70" y="60" width="150" height="120" rx="6" fill="#e7e5e4" stroke="#44403c" stroke-width="1.4"/>
    <rect x="82" y="60" width="10" height="120" fill="#d6d3cd" stroke="#44403c" stroke-width="1"/>
    <line x1="110" y1="85" x2="200" y2="85" stroke="#a8a29e" stroke-width="1"/>
    <line x1="110" y1="105" x2="200" y2="105" stroke="#a8a29e" stroke-width="1"/>
    <line x1="110" y1="125" x2="200" y2="125" stroke="#a8a29e" stroke-width="1"/>
    <line x1="110" y1="145" x2="200" y2="145" stroke="#a8a29e" stroke-width="1"/>
    <text x="145" y="170" text-anchor="middle" font-size="13" fill="#44403c" font-weight="bold">原模型（冻结）</text>
    <text x="145" y="205" text-anchor="middle" font-size="12" fill="#78716c">30M 参数，一个都不动 ❄</text>
    <!-- 右：便签 -->
    <g transform="rotate(-4 480 90)">
      <rect x="410" y="62" width="150" height="72" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.4"/>
      <path d="M 540 62 L 560 42 L 560 82 Z" fill="#fde68a" stroke="#d97706" stroke-width="1.2"/>
    </g>
    <text x="485" y="100" text-anchor="middle" font-size="14" fill="#92400e" font-weight="bold">LoRA 补丁</text>
    <text x="485" y="122" text-anchor="middle" font-size="12" fill="#92400e">只训练这一小块</text>
    <text x="485" y="158" text-anchor="middle" font-size="12" fill="#78716c">参数量约为原模型的百分之几</text>
    <!-- 下方：叠加生效 -->
    <path d="M 70 150 L 40 150 L 40 232 L 465 232" fill="none" stroke="#78716c" stroke-width="1.3" marker-end="url(#arr2)"/>
    <path d="M 485 166 L 485 232 L 500 232" fill="none" stroke="#78716c" stroke-width="1.3"/>
    <rect x="505" y="212" width="150" height="40" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="580" y="237" text-anchor="middle" font-size="13" fill="#44403c">推理时叠加生效</text>
    <text x="340" y="34" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">LoRA：印刷好的教材不能改版，但可以贴便签</text>
  </g>
</svg>
</div>
</div>

为什么这么做？因为完整微调（把 30M 参数全部重训）容易把预训练辛辛苦苦学来的语言能力冲掉，而 LoRA 只在旁边「抄小抄」，底子还在。参数量由一个叫 <strong><mark>rank（秩）</mark></strong> 的旋钮控制——rank 越大，便签越大，能装的东西越多。

实验设计得很正规：先怀疑便签太小，加大容量再来一次：

| 实验 | 配置 | 结果 |
|---|---|---|
| 全量政策 × rank 16 | 6 轮训练 | ❌ 只学会了客服的**语气**，知识答不出 |
| 全量政策 × rank 64 | 6 轮训练（容量扩 4 倍） | ❌ 一样，排除「便签不够大」 |
| 退款专题 835 条 × rank 64 | 缩小范围、训 8 轮 | ❌ 答非所问 |

三连败，而且败得非常整齐：<span class="u-sketch"><strong>它每次都学会了「像一个客服那样说话」，但一句知识都没学进去。</strong></span>

## 为什么失败：便签贴在空气上

看到这张表，你心里可能已经冒出好几个质疑了。先把它们预演掉：

**「知识是不是没跑全量？」** 不是。三连败用的 5349 条客服 QA 是全量跑的；「5 万采样」只发生在上一个 SFT 阶段，那是另一份数据（90 万条通用指令语料，教听话用的）。

**「SFT 只吃 5 万条，会不会拖累 LoRA？」** SFT 传给 LoRA 的只有「格式能力」（听懂问题、按问答姿势作答），这一关已经过了——指令跟随全部点亮。更硬的证据在下一篇：Qwen3 对照完全没吃我们的 SFT 数据，直接挂 LoRA 就学会了知识。这个变量被整条跳过还能成立，说明它不在因果链上。

**「rank 说清楚了，alpha 呢？」** 问得专业。alpha 是 LoRA 输出的缩放系数，可以理解为便签的「音量」。本项目框架默认 alpha 等于 rank，缩放系数恒为 1——这让表格里的对比反而更干净：rank 16 与 64 之间唯一的变量就是便签大小。至于音量够不够：模型把客服语气学得惟妙惟肖，而语气恰恰就是靠 LoRA 输出推动的——音量旋钮工作正常，拧大它也变不出脑子里不存在的概念。

质疑预演完，根因只剩一个，想通它的瞬间我觉得这三轮训练白得非常有价值：

<span class="u-sketch"><strong>「语气」和「知识」在模型内部是完全不同层面的东西。</strong></span>

- 语气是**<mark>低维统计模式</mark>**：用词习惯、句式长短、礼貌程度——改变这些只需要轻轻推动输出分布，正好是 LoRA 小补丁擅长的事；
- 知识需要**<mark>先验地基</mark>**：「退款要 30 天」这个事实，挂在「退款」「订单」「支付」这些概念上。模型得先在预训练里见过这些概念的成千上万种用法，脑子里才有挂细节的钩子。

而我的 30M 模型是从零预训练的，它这辈子的「阅历」只有训练语料，脑子里根本没有「退款」这个概念的地基。这时候贴 LoRA 便签，就像给一个只学过拼音的孩子往本子上贴「公司法重点」——<span class="u-sketch"><strong>不是便签不够大，是书页还是白纸。LoRA 是微调，不是注入。</strong></span>

这个结论反过来照亮了业界的做法：为什么 Airbnb、OpenAI 做客服 AI 都选「<mark>检索增强</mark>」（RAG，开卷考）而不是「把知识训进权重」？因为知识灌进权重的前提，是模型本身有足够的概念先验当地基。地基不够时，把手册摊开放在手边翻着答，比死记硬背靠谱得多。这条伏笔到第三篇会用一张矩阵定量验证。

<div class="takeaway">

LoRA 是微调，不是注入：语气是低维统计模式，小便签推得动；知识需要先验地基，书页是白纸时便签贴不进任何东西。

</div>

## DPO 也救不了它

微调不行，换对齐算法呢？**<mark>DPO</mark>**（Direct Preference Optimization，直接偏好优化）是当前流行的思路：给模型成对的「好答案 / 坏答案」，让它学会偏好好的那个——不改变它知道什么，只改变它偏怎么说。

我准备了三档学习率，从保守到激进，全灭：

- lr 4e-8：训练完毫无变化；
- lr 1e-6：直接把模型训坏了——原本会自我介绍的能力都忘了，复读成一团；
- lr 1e-7：同样复读。

复盘根因，问题出在我给的「坏答案」上：30M 模型自己生成的坏答案是纯粹的胡言乱语，<span class="u-sketch"><strong>一个全是胡话的对照组没有信号</strong></span>——模型根本不需要「偏好」，随便避开就行，学不到任何有意义的区分。DPO 教的是「说话方式的偏好」，它的前提是模型已经会好好说话。

顺带把对齐范式的地基说透：预训练让模型见过好答案和坏答案**长什么样**，但从没训练过它**偏向好**——预训练的目标里一切都是文本，无分好坏。DPO、KTO 这些对齐算法做的不是教新能力，而是在模型已有的候选能力之上调整好与坏的倾斜；<span class="u-sketch">候选空间里没有的东西，换哪个对齐算法都变不出来。</span>30M 的候选空间里连「像样回答」都不存在，所以对齐无处着力。

这里先埋一个钩子：同样的 DPO 算法、同样的 300 对数据，换到下一篇的主角 Qwen3 上，200 步训练把偏好准确率<span class="hl-data">从 53% 推到了 97%</span>。**算法没变，变的是底下那个「已经会说人话」的脑子。**

<div class="takeaway">

对齐算法调的是已有候选的倾斜，不是教新能力：候选空间里没有的东西，换哪个对齐算法都变不出来。

</div>

## 这个失败买到了什么

回头看，30M 这条「失败线」给了三条花多少钱都买不来的认知：

<span class="u-sketch"><strong>一、预训练给先验，微调只调形状。</strong></span> 语言能力是预训练给的，听话能力是 SFT 给的，而知识——知识根本没法「给」，只能建立在模型已有的概念地基上。选模型先看它的先验够不够，而不是看参数多不多、教程火不火。

<span class="u-sketch"><strong>二、失败要分类：是路线错了，还是规模不够？</strong></span> 本篇的失败其实是「双弱」：从零预训练（路线极端）加 30M（规模极端），两个变量搅在一起。哪个才是主因？这个问题当时答不了——答案要到第三篇，用一张四行矩阵把「规模」和「检索质量」拆开才能看见。<span class="u-sketch"><strong>遇到失败先想清楚变量拆没拆开，比急着换方案重要。</strong></span>

<span class="u-sketch"><strong>三、系统性问题，别在错误的层面调参。</strong></span> 这条是拿四个小时换来的。另一条实验线（用 nanoGPT 框架从零练一个读诗续写的模型）训练到中段，loss 总会突然爬升直到 nan（数值溢出）。我先怀疑学习率，改了；又怀疑 batch 大小，改了；dropout、模型大小、预热步数……五轮全无效。真相是 nanoGPT 在 Apple 芯片上的适配路径走 bf16 精度格式，而这套硬件栈的 bf16 数值实现有 bug——换 fp32 一跑，稳稳收敛，速度只慢 30%。（有趣的是 30M 主线用 fp16 直通反而跑通了：fp16 坏在配套组件，bf16 坏在数值实现，同一块芯片上各埋一个坑。）

<div style="margin:1.5rem 0; padding:1rem 1.25rem; background:#fffbeb; border-left:3px solid #d97706; border-radius:12px; font-size:0.95em">
<strong>踩坑卡 · loss 中段爬升到 nan</strong><br>
症状：warmup 结束后 250–500 步，loss 单调爬升、不可逆。<br>
弯路：lr / batch / dropout / 模型大小 / 预热长度连改五轮，全部无效——因为全在坏掉的精度格式上调。<br>
正解：做一次<strong>单变量判别实验</strong>（同机同数据同配方，只换精度格式），一锤定音。<br>
教训：所有超参都救不回来时，怀疑实验平台本身。
</div>

## 下一篇

30M 的价值是把坑踩完、把概念拆清。但它是练手用的「想法验证机」，真正能干活的模型得换真家伙——下一篇的主角是 Qwen3（阿里巴巴开源的真预训练模型，先验充足），我们给它贴便签：客服政策、情绪安抚、安全护栏三个 LoRA 一次训齐，再把 DPO 那场「53% 到 97%」的翻仗打完整，顺便回答篇 1 留下的问题：**训完之后，怎么客观地知道模型到底学会了没有？**

## 出处与延伸

<div class="ref-list">

- [karpathy/nanoGPT](https://github.com/karpathy/nanoGPT) — 莎士比亚热身用的教学项目
- [jingyaogong/minimind](https://github.com/jingyaogong/minimind) — 30M 从零训练的框架基座
- Rafael Rafailov et al. — [*Direct Preference Optimization*](https://arxiv.org/abs/2305.18290)（NeurIPS 2023）
- Edward J. Hu et al. — [*LoRA: Low-Rank Adaptation of Large Language Models*](https://arxiv.org/abs/2106.09685)（2021）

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
