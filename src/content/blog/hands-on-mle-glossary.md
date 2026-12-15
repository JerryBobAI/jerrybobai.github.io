---
title: 上手 MLE（番外）：三篇里的术语，一次说透
pubDate: 2026-11-30T09:03:00
cover: /covers/blog-hands-on-mle-glossary.jpg
figure: cabinet
tags: [MLE, 术语, LoRA, RAG, 实战]
summary: 正传三篇里的术语都是踩坑时登场的。番外把它们按三站顺序串成一张地图：每个术语给白话解释、登场故事、类比锚和常见误解，收尾附全系列速查表。
seoDescription: SFT、LoRA、DPO、judge、分层闸门……正传三篇的术语按三站顺序串成地图：白话解释、登场故事、类比锚、常见误解。
---

<!-- 开篇 -->

正传三篇有个刻意的写法：术语只在故事需要它的时候登场——30M 教会我们「先验」这个词，是在它学不会政策知识之后；「margin」有了实感，是在 DPO 翻盘的表格里。代价是，想快速查「某某词到底啥意思」的人得翻三篇文章。

番外补这个缺口。还是按三站顺序走（概念 → 流程 → 判断），但这次每个术语给足四样东西：**白话一句话、它在三篇里的登场故事、一个好记的类比、一个常见误解**。当回顾地图用，也可以当速查手册用。

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 260" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="三站路线图：30M 概念层、0.6B 流程层、4B 判断层">
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <defs>
    <marker id="gm1" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#d97706"/>
    </marker>
  </defs>
  <!-- 第一站 -->
  <rect x="40" y="50" width="180" height="150" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="130" y="78" font-size="15" font-weight="600" fill="#44403c" text-anchor="middle">第一站 · 30M</text>
  <text x="130" y="98" font-size="11" fill="#d97706" text-anchor="middle">概念层：训的是什么</text>
  <text x="130" y="122" font-size="11" fill="#78716c" text-anchor="middle">预训练 / 先验 / SFT</text>
  <text x="130" y="140" font-size="11" fill="#78716c" text-anchor="middle">LoRA / DPO / margin</text>
  <text x="130" y="172" font-size="11" fill="#a8a29e" text-anchor="middle">从零训个会说话的模型</text>
  <!-- 第二站 -->
  <rect x="270" y="50" width="180" height="150" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="360" y="78" font-size="15" font-weight="600" fill="#44403c" text-anchor="middle">第二站 · 0.6B</text>
  <text x="360" y="98" font-size="11" fill="#d97706" text-anchor="middle">流程层：配套工程</text>
  <text x="360" y="122" font-size="11" fill="#78716c" text-anchor="middle">judge / flat / ICA</text>
  <text x="360" y="140" font-size="11" fill="#78716c" text-anchor="middle">编排器 / fuse / 量化</text>
  <text x="360" y="172" font-size="11" fill="#a8a29e" text-anchor="middle">评测先行，多 LoRA 协作</text>
  <!-- 第三站 -->
  <rect x="500" y="50" width="180" height="150" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="590" y="78" font-size="15" font-weight="600" fill="#92400e" text-anchor="middle">第三站 · 4B</text>
  <text x="590" y="98" font-size="11" fill="#d97706" text-anchor="middle">判断层：怎么比较</text>
  <text x="590" y="122" font-size="11" fill="#78716c" text-anchor="middle">RAG / BM25 / embedding</text>
  <text x="590" y="140" font-size="11" fill="#78716c" text-anchor="middle">FAISS / RRF / hybrid</text>
  <text x="590" y="172" font-size="11" fill="#a8a29e" text-anchor="middle">变量拆开，一张矩阵定论</text>
  <!-- 串联箭头 -->
  <line x1="220" y1="125" x2="262" y2="125" stroke="#d97706" stroke-width="2" marker-end="url(#gm1)"/>
  <line x1="450" y1="125" x2="492" y2="125" stroke="#d97706" stroke-width="2" marker-end="url(#gm1)"/>
  <!-- 底注 -->
  <text x="360" y="232" font-size="12" fill="#78716c" text-anchor="middle">模型在长大，问题在换层：概念 → 流程 → 判断</text>
</svg>
</div>

## 第一站：30M 的世界——概念层

这一站的术语回答「训练一个模型到底训的是什么」。

### 预训练与先验：出厂的脑子
<div class="term-card">

**白话**：<mark>预训练</mark>就是拿海量文本让模型做「接下一句话」的练习，练完之后它脑子里留下的常识底子，叫<mark>先验</mark>。

**登场故事**：篇 1 的 30M 模型背不下任何政策知识——不是训练不到位，是它压根没有先验：它连「城市」「退款」这些词代表什么都不知道，微调自然无从谈起。这个失败直接引出了整条换大模型的路。

**类比**：先验是「读过的所有书」。一个读过万卷书的人学新知识快，是因为新知识能挂在他已有的知识网上；一张白纸学什么都得从头来。

**常见误解**：以为「训练 = 学知识」。预训练给的是语言能力和概念底子，具体领域知识恰恰要靠后面两步。

</div>

### SFT：全班重修，还是只补笔记
<div class="term-card">

**白话**：<mark>SFT</mark>（有监督微调）拿「问题 + 标准答案」的数据继续训练模型，让它学会特定任务的回答方式。

**登场故事**：篇 2 用 5349 条政策 QA 做 SFT，0.6B 模型学会了用官方口径回答取消政策——先验够了，SFT 就能把知识「挂」上去。

**类比**：SFT 这门课可以**全班重修**（全参数微调，所有权重都动），也可以**只补笔记**（LoRA，只动一小块新开的参数）。

**常见误解**：把 SFT 和 LoRA 当成同一层面的东西。其实它们分属两个维度——SFT 是「训练阶段」（预训练之后、对齐之前的任务训练），LoRA 是「实现手段」（动多少参数）。SFT 可以用全参数做（我们 30M 和 4B 都是），也可以用 LoRA 做；对齐同理。阶段轴 × 手段轴，正交。

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="阶段与手段正交：纵轴 SFT 与对齐，横轴全参数与 LoRA，四格填我们的四个实验">
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <!-- 轴标签 -->
  <text x="90" y="40" font-size="13" font-weight="600" fill="#44403c">阶段（练什么）</text>
  <text x="360" y="284" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">手段（动多少参数）</text>
  <!-- 列标签 -->
  <text x="240" y="64" font-size="12" fill="#78716c" text-anchor="middle">全参数微调</text>
  <text x="480" y="64" font-size="12" fill="#78716c" text-anchor="middle">LoRA</text>
  <!-- 行标签 -->
  <text x="130" y="112" font-size="12" fill="#78716c" text-anchor="middle">SFT</text>
  <text x="108" y="212" font-size="12" fill="#78716c" text-anchor="middle">对齐（DPO）</text>
  <!-- 四格 -->
  <rect x="160" y="76" width="220" height="86" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="270" y="104" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">30M 全参 SFT</text>
  <text x="270" y="126" font-size="11" fill="#78716c" text-anchor="middle">模型小，无底子可保，全动</text>
  <text x="270" y="146" font-size="11" fill="#a8a29e" text-anchor="middle">篇 1 · 三连败的反衬</text>
  <rect x="400" y="76" width="220" height="86" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="510" y="104" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">4B 政策 LoRA</text>
  <text x="510" y="126" font-size="11" fill="#78716c" text-anchor="middle">防遗忘 + 便签按需挂载</text>
  <text x="510" y="146" font-size="11" fill="#a8a29e" text-anchor="middle">篇 3 · 0.63 起点</text>
  <rect x="160" y="176" width="220" height="86" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1.5" stroke-dasharray="4,3"/>
  <text x="270" y="204" font-size="13" font-weight="600" fill="#a8a29e" text-anchor="middle">30M 全参 DPO</text>
  <text x="270" y="226" font-size="11" fill="#a8a29e" text-anchor="middle">三档学习率全灭（标本）</text>
  <text x="270" y="246" font-size="11" fill="#d6d3cd" text-anchor="middle">篇 1 · 失败保留</text>
  <rect x="400" y="176" width="220" height="86" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="510" y="204" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">4B LoRA DPO</text>
  <text x="510" y="226" font-size="11" fill="#92400e" text-anchor="middle">90% → 100%，啃最后硬骨头</text>
  <text x="510" y="246" font-size="11" fill="#d97706" text-anchor="middle">篇 3 · 翻盘复验</text>
</svg>
</div>

### LoRA、rank、adapter：一张便签的容量
<div class="term-card">

**白话**：<mark>LoRA</mark> 冻结原模型，只在旁边新开一小块低秩矩阵参与训练——原权重是「书」，便签上写的是这本书的「补充笔记」。

**登场故事**：篇 3 那条恒定 0.6 的 flat 虚线，就是 rank 8 便签的容量天花板：底座换成 4B 也顶不破，因为便签就这么大，写满就是写满了。

**类比**：<mark>rank</mark>（秩）就是便签的宽度——rank 8 是窄便签，rank 64 是宽便签，全参数微调是把整本书重印。训练完得到的那个小文件（<mark>adapter</mark>，几 MB 到几十 MB）就是便签本身，可以随插随拔。

**常见误解**：以为 LoRA 动的是「原有权重的一部分」。它新开的是旁路参数，原权重一个字节没变——这正是它能「按需挂载、随时卸下」的原因。

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="LoRA 旁路结构：问题进来后兵分两路，主路经过冻结的原权重，旁路经过 LoRA A、窄通道 rank、LoRA B，两路相加得到答案">
  <defs>
    <marker id="gm7" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#a8a29e"/></marker>
    <marker id="gm7a" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#d97706"/></marker>
  </defs>
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <path d="M 108 150 L 130 150" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm7)"/>
  <path d="M 130 150 L 130 95 L 180 95" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm7)"/>
  <path d="M 130 150 L 130 220 L 180 220" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm7a)"/>
  <path d="M 270 220 L 330 220" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm7a)"/>
  <path d="M 420 95 L 470 95 L 470 134" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm7)"/>
  <path d="M 420 220 L 470 220 L 470 166" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm7a)"/>
  <path d="M 486 150 L 520 150" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm7)"/>
  <rect x="28" y="126" width="80" height="48" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="68" y="155" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">问题进来</text>
  <rect x="180" y="55" width="240" height="80" rx="8" fill="#f5f5f4" stroke="#44403c" stroke-width="2"/>
  <text x="300" y="88" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">原权重 W（整本书）</text>
  <text x="300" y="112" font-size="11" fill="#78716c" text-anchor="middle">冻结：一个字节不动</text>
  <rect x="180" y="190" width="90" height="60" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="225" y="216" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">LoRA A</text>
  <text x="225" y="236" font-size="11" fill="#92400e" text-anchor="middle">便签上半张</text>
  <rect x="330" y="190" width="90" height="60" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="375" y="216" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">LoRA B</text>
  <text x="375" y="236" font-size="11" fill="#92400e" text-anchor="middle">便签下半张</text>
  <text x="300" y="206" font-size="11" font-weight="600" fill="#d97706" text-anchor="middle">rank</text>
  <circle cx="470" cy="150" r="16" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="470" y="156" font-size="16" font-weight="600" fill="#44403c" text-anchor="middle">+</text>
  <rect x="520" y="126" width="160" height="48" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="600" y="155" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">答案出去</text>
  <text x="360" y="282" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">训练只学便签上那点字（rank = 中间窄通道的宽度），原书一个字不改——挂载、卸载都是抽便签的事</text>
</svg>
</div>

### 对齐与 DPO：把偏心练到说到做到
<div class="term-card">

**白话**：<mark>对齐</mark>是让模型的行为「偏向」人类认可的那种回答——预训练让它见过好坏，对齐让它偏向好。<mark>DPO</mark>（直接偏好优化）是对齐的常用手段：给模型看成对的好答案和坏答案，让它学会「更认可好的那种」。

**登场故事**：篇 2 的 DPO 翻盘（53%→97%）靠的关键设计是 <mark>rejected</mark>——坏答案不是胡话，而是「我们自己的安抚 LoRA + 幻觉混合」做出的**像模像样但不对的回答**。30M 上三次全败的根因也是它：rejected 质量太差，模型学不到任何偏好信号。篇 3 在 4B 上复验时发现规律：底座越强，偏好基线越高（53% → 90% 起步），DPO 只需要啃最后一段硬骨头。

**类比**：DPO 是「品味课」——不是教新知识，是把学生「两个答案之间哪个更好」的品味磨锋利。margin（偏心的强度）就是这个品味的量尺。

**常见误解**：以为对齐是 SFT 的重复。SFT 教「标准答案长什么样」，对齐教「两个都说得通的答案里哪个更合心意」——一个管知识形状，一个管说话方式，分工不同，所以 4B 的 DPO 练完说话方式，事实精度还是得靠检索兜底。

**视野拓展：DPO 的后继者们**。DPO 2023 年出场后，社区又长出一串「XPO 系列」变体，每个都在补 DPO 的某块短板——听到名字不慌，记住各自补的是哪块就行：

- **KTO**：不要求成对数据，单条「好答案 / 坏答案」就能练——补「成对数据又贵又难攒」的短板。
- **SimPO**：把参考模型整个砍掉——补「训练要同时装两个模型、内存翻倍」的短板。
- **ORPO**：把 SFT 和对齐合并成一步——补「两阶段训练慢」的短板。
- **GRPO**：一组答案组内排名，奖励来自「可程序验证的对错」而不是人工标注——DeepSeek-R1 的推理能力就是它练出来的，补「偏好靠人标、标不过来」的短板。

记忆钩子：DPO 是「两份答案对比着批改」；后继者们分别在**数据**（KTO）、**装备**（SimPO）、**流程**（ORPO）、**奖励来源**（GRPO）上做减法。我们三篇只用了 DPO——在消费级硬件上跑实验，它是文档最全、实现最简单的那一个。

</div>

### margin：偏心的强度
<div class="term-card">

**白话**：DPO 训练前后，模型对「好答案比坏答案好多少」的认可差值。**对数尺度，没有满分**——读它看三件事：符号（正 = 偏向好答案）、倍数（翻倍 = 坚决了一倍）、行为对齐（偏好准确率有没有跟着涨）。

**登场故事**：篇 2 审稿时被问「+150 和 +310 是什么概念、满分多少」——答案是没有满分，就像「地震里氏 7 级」没有上限，倍数才有意义。篇 3 的对照表（<span class="hl-data">0.6B：+150 → +310；4B：+232.6 → +422.7</span>）里，4B 连起点都高出快一倍——底座强，出厂的品味基线就高。

**类比**：偏心的强度。<mark>margin</mark> 越大，模型在好坏之间的「站队」越坚决。

**常见误解**：拿它当百分制读。「margin +310 / 满分多少？」——不成立，它是不封顶的对数刻度，看趋势和倍数，不看绝对值。

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 260" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="margin 天平：训练前横梁轻微偏向好答案（+150），DPO 训练后倾斜明显加大（+310），对数刻度翻倍等于坚决一倍">
  <defs>
    <marker id="gm8" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#d97706"/></marker>
  </defs>
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <text x="210" y="56" font-size="13" font-weight="600" fill="#78716c" text-anchor="middle">训练前 · margin +150</text>
  <line x1="210" y1="110" x2="210" y2="160" stroke="#44403c" stroke-width="2"/>
  <line x1="160" y1="160" x2="260" y2="160" stroke="#44403c" stroke-width="3"/>
  <g transform="rotate(-8 210 110)">
    <line x1="120" y1="110" x2="300" y2="110" stroke="#44403c" stroke-width="2.5"/>
    <line x1="120" y1="110" x2="120" y2="122" stroke="#78716c" stroke-width="1.5"/>
    <line x1="300" y1="110" x2="300" y2="122" stroke="#78716c" stroke-width="1.5"/>
    <circle cx="120" cy="130" r="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
    <circle cx="300" cy="130" r="10" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  </g>
  <text x="100" y="190" font-size="11" font-weight="600" fill="#92400e" text-anchor="middle">好答案</text>
  <text x="300" y="158" font-size="11" fill="#78716c" text-anchor="middle">坏答案</text>
  <text x="210" y="185" font-size="11" fill="#a8a29e" text-anchor="middle">轻微偏心</text>
  <path d="M 330 120 L 400 120" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm8)"/>
  <text x="365" y="108" font-size="11" font-weight="600" fill="#d97706" text-anchor="middle">DPO 训练</text>
  <text x="510" y="56" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">训练后 · margin +310</text>
  <line x1="510" y1="110" x2="510" y2="160" stroke="#44403c" stroke-width="2"/>
  <line x1="460" y1="160" x2="560" y2="160" stroke="#44403c" stroke-width="3"/>
  <g transform="rotate(-20 510 110)">
    <line x1="420" y1="110" x2="600" y2="110" stroke="#44403c" stroke-width="2.5"/>
    <line x1="420" y1="110" x2="420" y2="122" stroke="#78716c" stroke-width="1.5"/>
    <line x1="600" y1="110" x2="600" y2="122" stroke="#78716c" stroke-width="1.5"/>
    <circle cx="420" cy="130" r="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
    <circle cx="600" cy="130" r="10" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  </g>
  <text x="400" y="190" font-size="11" font-weight="600" fill="#92400e" text-anchor="middle">好答案</text>
  <text x="600" y="158" font-size="11" fill="#78716c" text-anchor="middle">坏答案</text>
  <text x="510" y="196" font-size="11" font-weight="600" fill="#92400e" text-anchor="middle">坚决偏心</text>
  <text x="360" y="238" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">对数刻度不封顶：+310 ≈ 2×+150——读符号、读倍数，不读「满分」</text>
</svg>
</div>

<div class="takeaway">

概念层四个旋钮各管一层：预训练给先验、SFT 教听话、LoRA 控容量、DPO 调偏心——先认清旋钮，再谈拧法。

</div>

## 第二站：0.6B 的流水线——流程层

这一站的术语回答「训练之外还需要哪些配套工程」。

### judge：AI 判卷人
<div class="term-card">

**白话**：用一个足够强的大模型（这里是 deepseek）按固定标准给被测模型的回答打分，0/1/2 三档——0 = 答非所问或编造，1 = 方向对但细节缺，2 = 完全正确。

**登场故事**：篇 2 开篇先造考卷再训模型——<mark>评测先行</mark>的第一步就是把 <mark>judge</mark> 立起来。它的可靠性在篇 3 被专门验证过：同一份答案独立判两轮，0.60 和 0.60 分毫不差。后面五组实验的每一个数字都出自它之手。

**类比**：请一位按标准答案阅卷的老师。人类考官会累会漂，AI 判卷人标准恒定、随叫随到、同卷可重考。

**常见误解**：以为 judge 的判分是主观的。判分标准写死在提示词里，judge 只是执行者——可靠性靠「同卷重考分毫不差」来验证，不靠感觉。

</div>

### flat 与 ICA：两种把知识喂给模型的方式
<div class="term-card">

**白话**：<mark>flat</mark> = 把知识库平铺成「一问一答」直接训练（闭卷背书）；<mark>ICA</mark> = 把知识整理成带条件分支的行动指引再训练（按情况分岔的操作手册）。

**登场故事**：篇 2 的对照实验里 flat 整体优于 ICA——反过来证明了 Airbnb 论文为什么把 ICA 用在检索层而不是训练层：长条件分支塞进权重，效率不如让它留在检索文档里随取随用。

**类比**：flat 像背课文，ICA 像背流程图。流程图适合现查现用（RAG 的形态），课文适合背下来（SFT 的形态）——喂法错了事倍功半。

**常见误解**：以为「更结构化的数据 = 更好的训练数据」。我们实测恰好相反：结构化指引适合检索，平铺 QA 适合训练——数据形态要匹配它的消费方式。

</div>

### 编排器：前台路由，按需挂载
<div class="term-card">

**白话**：一个规则路由层，先判断用户的问题属于哪类（政策/安抚/越界拦截），再把对应的 LoRA adapter 挂到模型上作答。

**登场故事**：篇 2 的<mark>编排器</mark> demo 里，政策问题、安抚请求、越界请求各归各位，三路全部正确命中。它是「多个小 LoRA 协作」的粘合层。

**类比**：医院分诊台——先分诊，再把你转给对应科室的专科医生（adapter）。

**常见误解**：以为需要一个「万能大模型」包打一切。分工 + 路由的组合在小模型上跑得通，而且每个 adapter 可以独立迭代、独立回滚。

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="编排器：规则路由器按问题类型，把请求路由到政策、安抚、护栏三张 LoRA 便签，按需挂载">
  <defs>
    <marker id="gm4" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#d97706"/></marker>
  </defs>
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <path d="M 360 52 L 360 80" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm4)"/>
  <path d="M 300 132 L 300 160 L 130 160 L 130 196" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm4)"/>
  <path d="M 360 132 L 360 196" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm4)"/>
  <path d="M 420 132 L 420 160 L 590 160 L 590 196" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm4)"/>
  <rect x="300" y="16" width="120" height="36" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="360" y="39" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">用户问题</text>
  <rect x="270" y="80" width="180" height="52" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="360" y="101" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">规则路由器</text>
  <text x="360" y="120" font-size="11" fill="#92400e" text-anchor="middle">看问题属于哪一类</text>
  <text x="372" y="172" font-size="11" font-weight="600" fill="#d97706">按需挂载</text>
  <rect x="40" y="196" width="180" height="64" rx="8" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  <text x="130" y="222" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">政策 LoRA</text>
  <text x="130" y="244" font-size="11" fill="#a8a29e" text-anchor="middle">「退不了货怎么办？」</text>
  <rect x="270" y="196" width="180" height="64" rx="8" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  <text x="360" y="222" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">安抚 LoRA</text>
  <text x="360" y="244" font-size="11" fill="#a8a29e" text-anchor="middle">「你们搞什么鬼？」</text>
  <rect x="500" y="196" width="180" height="64" rx="8" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  <text x="590" y="222" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">护栏 LoRA</text>
  <text x="590" y="244" font-size="11" fill="#a8a29e" text-anchor="middle">「加微信私聊？」</text>
  <text x="360" y="282" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">前台管分类，后台按需挂载——小模型靠分工，不靠一个万能大模型</text>
</svg>
</div>

### fuse 与量化：把便签抄进书里，把书装进书包
<div class="term-card">

**白话**：<mark>fuse</mark>（合并）= 把训练好的 LoRA 便签合并回原模型，变成一个独立的完整模型；<mark>量化</mark> = 把模型权重压成更低的数值精度（如 4bit），换更小的内存占用。

**登场故事**：篇 2 的 DPO 管线靠 fuse 衔接——SFT 训完的 adapter 先 fuse 成底座模型，再在它上面跑 DPO。篇 3 的 4B 全程用 4bit 量化版（2.26GB），MacBook 统一内存直接跑得动。

**类比**：fuse 是把便签内容誊进书里（之后不用再夹着便签）；量化是把精装本压成口袋本——便携，但字迹略糊（精度损失换体积）。

**常见误解**：以为量化后的模型「变笨很多」。4bit 对小模型的损伤在实践中可控——我们整条 4B 实验线都在量化模型上跑，该翻盘照样翻盘。

</div>

<div class="takeaway">

流程层全是配套工程：评测先行、护栏最小锋利、编排按需挂载——训练只是流水线的一段。

</div>

## 第三站：4B 的矩阵——判断层

这一站的术语回答「怎么科学地比较两条路线」。

### RAG 与 flat：开卷考试与闭卷考试
<div class="term-card">

**白话**：<mark>RAG</mark>（检索增强生成）= 回答前先去知识库检索相关文档，把文档塞进提示词里「照着答」（开卷）；<mark>flat</mark> = 知识已经训进权重里，直接作答（闭卷）。

**登场故事**：三篇的主线之争。篇 2 平手埋钩子，篇 3 拆出真相：平手是互有胜负抵消的假象；检索质量抬上去后 RAG 一路领先到 1.27。结论不是「谁赢」，而是<strong><mark>乘积</mark></strong>——模型能力决定闭卷起点，检索质量决定开卷斜率。

**类比**：开卷考试的成绩 = 找书的速度 × 读书的能力。找书慢，脑子再好也白搭；找书快，读不懂也是白搭。

**常见误解**：把「微调 vs 检索」当二选一。它们管答案质量链条的不同环节，生产系统里几乎总是双管齐下——微调管语言能力和任务格式，检索管事实的时新与准确。

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="同一道题的两条路：闭卷 flat 走权重记忆直接作答，开卷 RAG 走检索器、知识库、塞进提示词照着答">
  <defs>
    <marker id="gm3" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#a8a29e"/></marker>
    <marker id="gm3a" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#d97706"/></marker>
  </defs>
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <!-- 箭头（先画，压在框后面） -->
  <path d="M 136 150 L 176 150 L 176 82 L 210 82" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm3)"/>
  <path d="M 176 150 L 176 210 L 210 210" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm3a)"/>
  <path d="M 380 82 L 470 82" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm3)"/>
  <path d="M 340 210 L 368 210" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm3a)"/>
  <path d="M 498 210 L 526 210" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm3a)"/>
  <!-- 题目起点 -->
  <rect x="16" y="122" width="120" height="56" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="76" y="156" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">同一道题</text>
  <!-- 闭卷路 -->
  <text x="210" y="42" font-size="12" font-weight="600" fill="#78716c">闭卷 · flat</text>
  <rect x="210" y="52" width="170" height="60" rx="8" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  <text x="295" y="77" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">权重里的记忆</text>
  <text x="295" y="97" font-size="11" fill="#a8a29e" text-anchor="middle">泛化能打，细节会编</text>
  <rect x="470" y="52" width="150" height="60" rx="8" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  <text x="545" y="77" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">直接作答</text>
  <text x="545" y="97" font-size="11" fill="#a8a29e" text-anchor="middle">答案全看出厂底子</text>
  <!-- 开卷路 -->
  <text x="210" y="170" font-size="12" font-weight="600" fill="#92400e">开卷 · RAG</text>
  <rect x="210" y="180" width="130" height="60" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="275" y="205" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">检索器：找书</text>
  <text x="275" y="225" font-size="11" fill="#92400e" text-anchor="middle">BM25 / 向量 / hybrid</text>
  <rect x="368" y="180" width="130" height="60" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="433" y="205" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">知识库 977 篇</text>
  <text x="433" y="225" font-size="11" fill="#92400e" text-anchor="middle">开卷的「课本」</text>
  <rect x="526" y="180" width="170" height="60" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="611" y="205" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">塞进提示词照着答</text>
  <text x="611" y="225" font-size="11" fill="#92400e" text-anchor="middle">检索命中即满分</text>
  <!-- 底注 -->
  <text x="360" y="278" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">开卷成绩 = 找书的速度 × 读书的能力——篇 3 的四行矩阵就是在分别搬这两个因子</text>
</svg>
</div>

### BM25 与 top-k：字面配对，和入场券
<div class="term-card">

**白话**：<mark>BM25</mark> = 经典的关键词匹配算法，按「字面重合度」给文档打分排序；top-k = 每次取排名前 k 篇文档喂给模型；<mark>命中率</mark> = 检索结果里真正包含答案文档的比例。

**登场故事**：篇 3 的检索质量第一格就是「BM25 top2 → top4」——纯扩窗口，<span class="hl-data">命中率 30%→47%</span>，平局立刻打破。BM25 的短板也在这站暴露：题目问「孩子闹脾气」、库里写「儿童情绪行为」，字面不重叠它就瞎了。

**类比**：BM25 是只认字面的图书员——你报书名它一找一个准，你描述情节它就抓瞎。top-k 是「给它几本书的预算」。

**常见误解**：以为检索结果不完美就没用。top-k 是概率游戏——窗口越大覆盖越广，但噪声也越多，所以才有了后面的格子和融合。

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 320" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="命中率与 RAG 得分联动：BM25 top2 30%、BM25 top4 47%、向量 top4 73%、hybrid top4 83%，RAG 得分 0.63 到 1.27 同步爬升">
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <text x="90" y="28" font-size="12" font-weight="600" fill="#d97706">命中率</text>
  <text x="640" y="28" font-size="12" font-weight="600" fill="#44403c" text-anchor="end">RAG 得分</text>
  <line x1="90" y1="40" x2="90" y2="250" stroke="#d6d3cd" stroke-width="1"/>
  <line x1="640" y1="40" x2="640" y2="250" stroke="#d6d3cd" stroke-width="1"/>
  <line x1="90" y1="250" x2="640" y2="250" stroke="#a8a29e" stroke-width="1.5"/>
  <text x="82" y="254" font-size="10" fill="#a8a29e" text-anchor="end">0%</text>
  <text x="82" y="149" font-size="10" fill="#a8a29e" text-anchor="end">50%</text>
  <text x="82" y="44" font-size="10" fill="#a8a29e" text-anchor="end">100%</text>
  <text x="648" y="254" font-size="10" fill="#a8a29e">0</text>
  <text x="648" y="149" font-size="10" fill="#a8a29e">0.65</text>
  <text x="648" y="44" font-size="10" fill="#a8a29e">1.3</text>
  <rect x="130" y="187" width="70" height="63" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <rect x="260" y="151" width="70" height="99" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <rect x="390" y="97" width="70" height="153" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <rect x="520" y="76" width="70" height="174" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="165" y="177" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">30%</text>
  <text x="295" y="141" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">47%</text>
  <text x="425" y="87" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">73%</text>
  <text x="555" y="66" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">83%</text>
  <polyline points="165,148 295,110 425,72 555,45" fill="none" stroke="#44403c" stroke-width="2"/>
  <circle cx="165" cy="148" r="4" fill="#44403c"/>
  <circle cx="295" cy="110" r="4" fill="#44403c"/>
  <circle cx="425" cy="72" r="4" fill="#44403c"/>
  <circle cx="555" cy="45" r="4" fill="#44403c"/>
  <text x="165" y="136" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">0.63</text>
  <text x="295" y="98" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">0.87</text>
  <text x="425" y="60" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">1.10</text>
  <text x="578" y="58" font-size="11" font-weight="600" fill="#44403c">1.27</text>
  <text x="165" y="230" font-size="11" fill="#92400e" text-anchor="middle">RAG 0.63</text>
  <text x="295" y="230" font-size="11" fill="#92400e" text-anchor="middle">RAG 0.87</text>
  <text x="425" y="230" font-size="11" fill="#92400e" text-anchor="middle">RAG 1.10</text>
  <text x="555" y="230" font-size="11" fill="#92400e" text-anchor="middle">RAG 1.27</text>
  <text x="165" y="270" font-size="12" font-weight="600" fill="#78716c" text-anchor="middle">BM25 top2</text>
  <text x="295" y="270" font-size="12" font-weight="600" fill="#78716c" text-anchor="middle">BM25 top4</text>
  <text x="425" y="270" font-size="12" font-weight="600" fill="#78716c" text-anchor="middle">向量 top4</text>
  <text x="555" y="270" font-size="12" font-weight="600" fill="#78716c" text-anchor="middle">hybrid top4</text>
  <text x="165" y="288" font-size="11" fill="#a8a29e" text-anchor="middle">30 题里命中 9 题</text>
  <text x="295" y="288" font-size="11" fill="#a8a29e" text-anchor="middle">命中 14 题</text>
  <text x="425" y="288" font-size="11" fill="#a8a29e" text-anchor="middle">命中 22 题</text>
  <text x="555" y="288" font-size="11" fill="#a8a29e" text-anchor="middle">命中 25 题</text>
  <text x="360" y="312" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">检索越准，开卷分越高：柱和线同步爬；闭卷 flat 恒定 0.60，卡在 rank8 的容量天花板</text>
</svg>
</div>

### embedding 与 bge-small-zh：翻译官
<div class="term-card">

**白话**：<mark>embedding</mark> 模型把一段文字翻译成一个语义向量（一串数字坐标），意思越近的文字坐标越近；检索就变成「找坐标最近的文档」。bge-small-zh 是智源出的中文嵌入模型，我们用的是它 95MB 的 ONNX 小版本。

**登场故事**：篇 3 检索第二格的主角——换上它命中率 47%→73%，因为「孩子闹脾气」和「儿童情绪行为」在坐标上真的离得近，BM25 看不见的这层关系它看得见。

**类比**：标定员——把每家店的位置标上 GPS 坐标。它只管翻译，不管查找。

**常见误解**：以为要跑 embedding 就得装 PyTorch 全家桶。实测 ONNX + onnxruntime 零 torch 依赖，模型小到 95MB，CPU 都跑得动。

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="embedding 翻译官：问题被 bge 翻译成一串坐标，落进语义空间；意思近的文档坐标也近，检索就是找近邻">
  <defs>
    <marker id="gm5" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#d97706"/></marker>
    <marker id="gm5b" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#a8a29e"/></marker>
  </defs>
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <path d="M 113 80 L 113 114" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm5b)"/>
  <path d="M 113 162 L 113 196" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm5b)"/>
  <path d="M 198 216 L 240 216" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm5)"/>
  <rect x="28" y="36" width="170" height="44" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="113" y="63" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">「行李额度怎么算？」</text>
  <rect x="28" y="114" width="170" height="48" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="113" y="134" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">翻译官 bge</text>
  <text x="113" y="152" font-size="11" fill="#92400e" text-anchor="middle">文字 → 坐标</text>
  <rect x="28" y="196" width="170" height="40" rx="8" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  <text x="113" y="221" font-size="12" fill="#78716c" text-anchor="middle">[0.12, -0.98, …]</text>
  <rect x="240" y="24" width="452" height="208" rx="10" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="256" y="46" font-size="12" font-weight="600" fill="#78716c">语义坐标空间（示意）</text>
  <ellipse cx="470" cy="142" rx="120" ry="70" fill="none" stroke="#d97706" stroke-width="1.5" stroke-dasharray="4,3" opacity="0.55"/>
  <text x="470" y="64" font-size="11" font-weight="600" fill="#92400e" text-anchor="middle">近邻 = 检索的候选</text>
  <circle cx="543" cy="108" r="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="543" y="96" font-size="11" fill="#92400e" text-anchor="middle">行李托运费</text>
  <circle cx="492" cy="186" r="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="492" y="203" font-size="11" fill="#92400e" text-anchor="middle">超重怎么收费</text>
  <circle cx="420" cy="142" r="6" fill="#d97706"/>
  <text x="420" y="163" font-size="11" font-weight="600" fill="#92400e" text-anchor="middle">行李额度</text>
  <circle cx="315" cy="196" r="6" fill="#a8a29e"/>
  <text x="315" y="213" font-size="11" fill="#78716c" text-anchor="middle">退款政策</text>
  <circle cx="635" cy="208" r="6" fill="#a8a29e"/>
  <text x="635" y="225" font-size="11" fill="#78716c" text-anchor="middle">怎么煮红烧肉</text>
  <text x="360" y="272" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">意思越近，坐标越近——检索就是在这个空间里找离问题最近的几篇文档</text>
</svg>
</div>

### FAISS 与向量数据库：查找加速器（不是模型）
<div class="term-card">

**白话**：<mark>FAISS</mark> 是 Meta 出的向量检索库——给一堆向量建索引，海量坐标里秒速找近邻。它和嵌入模型是上下游：bge 管翻译，FAISS 管查找。

**登场故事**：篇 3 里它的戏份是「没出场」——977 篇文档就是个 977×512 的小矩阵，numpy 一次矩阵乘毫秒级精确算完全库，专门的加速器没有用武之地。

**类比**：地图 App 的「附近搜索」引擎。店多到亿级才需要它；你家楼下 977 家店，翻个小本子就够了。

**常见误解**：把「向量数据库」当成一种嵌入模型。它是纯查找设施，不负责把文字变向量——先有 bge 翻译好的坐标，才有它发挥的舞台。规模不大时，numpy 就是完整的向量检索。

</div>

### RRF 与 hybrid：名次相加，不管分数
<div class="term-card">

**白话**：<mark>hybrid</mark>（混合检索）= 向量检索和 BM25 两路同时查；<mark>RRF</mark>（倒数排名融合）= 合并两路榜单的方法——每篇文档按「在某一路排第几」得分（排第 1 得 1/61，第 2 得 1/62……），两路得分相加重排。只看名次，不看原始分数。

**登场故事**：篇 3 压轴格——两路失分题恰好错开（向量漏字面题、BM25 漏语义题），融合后命中率 73%→83%，RAG 冲到 1.27 全线新高，而且没有一个需要手调的参数。

**类比**：两个评委各自排名次，把名次相加定总冠军。两评委都排前的稳赢，只有一人欣赏的也有机会进名单。

**常见误解**：以为融合要给两路「打分加权」。BM25 分数和余弦相似度量纲完全不同，加权就得调参地狱；RRF 用名次绕开了量纲问题——k=60 那个常数只是压平头名落差的平滑项，基本不用动。

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 340" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="RRF 数字例：BM25 榜与向量榜各取前三，每篇按 1/(60+名次) 得分相加重排，两个第二名的文章 C 合计 0.0323 拿融合第一">
  <defs>
    <marker id="gm6" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#d97706"/></marker>
  </defs>
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <path d="M 240 95 L 340 95 L 340 130 L 440 130" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm6)"/>
  <path d="M 240 239 L 340 239 L 340 190 L 440 190" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm6)"/>
  <text x="340" y="165" font-size="11" font-weight="600" fill="#d97706" text-anchor="middle">1/(60+名次)，相加后重排</text>
  <rect x="60" y="36" width="180" height="118" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="150" y="60" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">BM25 榜</text>
  <text x="150" y="86" font-size="12" fill="#78716c" text-anchor="middle">1. 文章 A</text>
  <text x="150" y="110" font-size="12" font-weight="600" fill="#92400e" text-anchor="middle">2. 文章 C</text>
  <text x="150" y="134" font-size="12" fill="#78716c" text-anchor="middle">3. 文章 B</text>
  <rect x="60" y="180" width="180" height="118" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="150" y="204" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">向量榜</text>
  <text x="150" y="230" font-size="12" fill="#78716c" text-anchor="middle">1. 文章 B</text>
  <text x="150" y="254" font-size="12" font-weight="600" fill="#92400e" text-anchor="middle">2. 文章 C</text>
  <text x="150" y="278" font-size="12" fill="#78716c" text-anchor="middle">3. 文章 D</text>
  <rect x="440" y="95" width="220" height="130" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="550" y="119" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">RRF 融合榜</text>
  <rect x="448" y="131" width="204" height="24" rx="8" fill="#fef3c7"/>
  <text x="458" y="147" font-size="12" font-weight="600" fill="#92400e">1. 文章 C</text>
  <text x="644" y="147" font-size="12" font-weight="600" fill="#92400e" text-anchor="end">0.0323</text>
  <text x="458" y="173" font-size="12" fill="#78716c">2. 文章 A</text>
  <text x="644" y="173" font-size="12" fill="#78716c" text-anchor="end">0.0164</text>
  <text x="458" y="199" font-size="12" fill="#78716c">2. 文章 B</text>
  <text x="644" y="199" font-size="12" fill="#78716c" text-anchor="end">0.0164</text>
  <text x="360" y="326" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">两个「第二名」合起来打败所有「第一名」——RRF 奖励两路都点头，全程不用调权重</text>
</svg>
</div>

<div class="takeaway">

判断层先拆变量再下结论：先看检索命中率，再谈微调还是检索——一张矩阵胜过十句争论。

</div>

## 全系列速查表

按三站顺序，一表流。记不住定义时，先记类比锚，再回正传看故事。

| 术语（登场篇章） | 白话一句话（括号里是类比锚） |
|---|---|
| 预训练 / 先验（篇 1） | 海量文本练出的语言能力和常识底子（读过的所有书） |
| SFT（篇 1-2） | 拿问答对继续训练，学特定任务的答法（上课，可全班重修） |
| LoRA / rank / adapter（篇 1-3） | 冻结原模型，旁路训练一小块新参数（便签 / 便签宽度 / 便签本身） |
| 对齐 / DPO（篇 1-3） | 让模型偏向人类认可的回答（品味课） |
| margin（篇 2-3） | 对「好比坏好多少」的认可差值，对数尺度无满分（偏心的强度） |
| rejected（篇 2） | 偏好对里的坏答案，质量决定 DPO 成败（像模像样的错误示范） |
| judge（篇 2-3） | 按固定标准给回答打分的 AI 判卷人（标准恒定的阅卷老师） |
| flat（篇 2-3） | 知识平铺训进权重，闭卷作答（背课文） |
| ICA（篇 2） | 带条件分支的行动指引式知识（背流程图） |
| 编排器 | 路由层，按问题类型挂载对应 LoRA | 医院分诊台 | 篇 2 |
| fuse / 量化 | 便签合并回书 / 权重压低精度换体积 | 誊抄进书 / 精装变口袋本 | 篇 2-3 |
| RAG | 检索知识库 + 照着文档作答，开卷考试 | 查书再答题 | 篇 2-3 |
| BM25 / top-k | 字面关键词匹配 / 每次取前 k 篇 | 只认书名的图书员 | 篇 2-3 |
| 命中率 | 检索结果里包含真答案文档的比例 | 入场券兑现率 | 篇 3 |
| embedding / bge | 文字翻译成语义坐标的模型 | 标定 GPS 的标定员 | 篇 3 |
| FAISS / 向量数据库 | 海量向量里秒速找近邻的检索库 | 地图 App 的附近搜索 | 篇 3 |
| hybrid / RRF | 两路检索同时查 / 按名次相加融合榜单 | 两个评委合名次 | 篇 3 |

## 写在最后

三篇正传 + 这张地图，系列正式收官。如果你刚从这篇进来：术语只是路标，真正让它们长出实感的是正传里的失败——30M 学不会知识、DPO 三连败、平手假象、恒定 0.6 的虚线。<span class="u-sketch"><strong>术语可以速查，理解没有捷径</strong></span>，每一个词背后都是一次踩坑。

番外的定位是「正传的路标合集」，建议按正传顺序阅读后再回来当手册用。

## 出处与延伸

<div class="ref-list">

- [karpathy/nanoGPT](https://github.com/karpathy/nanoGPT) · [jingyaogong/minimind](https://github.com/jingyaogong/minimind) — 篇 1 的从零训练底座
- [ml-explore/mlx](https://github.com/ml-explore/mlx) · [QwenLM/Qwen3](https://github.com/QwenLM/Qwen3) — 篇 2/3 的训练框架与开源底座
- [BAAI/bge-small-zh-v1.5](https://huggingface.co/BAAI/bge-small-zh-v1.5) · [facebookresearch/faiss](https://github.com/facebookresearch/faiss) — 篇 3 的嵌入模型与查找加速器
- Edward J. Hu et al. — [*LoRA*](https://arxiv.org/abs/2106.09685)（2021）· Rafael Rafailov et al. — [*Direct Preference Optimization*](https://arxiv.org/abs/2305.18290)（NeurIPS 2023）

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
