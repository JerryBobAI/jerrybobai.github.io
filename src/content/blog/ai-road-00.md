---
title: AI 工程师的炼丹之路（序）：发刊词——从 53 篇精读到一条能走的路
pubDate: 2026-12-10T09:00:00
figure: plot
tags: [炼丹之路, AI 工程, LLM, Agent]
summary: 读了 53 篇 Agent 工程文章之后，我决定把它们变成一条能走的路：从一次裸调用，到造一个常驻 Personal Agent。理论地图与施工图二合一，每篇的代码就在文章里跑。
---

<!-- 开篇 -->

最近两个月我干了一件事：把 Agent 工程这个领域里能找到的好文章集中精读了 53 篇——从 Karpathy 拆 GPT 内部机制，到 Anthropic 讲怎么构建 effective agents，到 Stanford 用 <span class="hl-data">5 家商业微调 API 实测新知识泛化只有 37%</span>。读完那天，我把 53 篇的骨架浓缩成一张总地图。看着它，我意识到一个问题：<strong>读懂了，不等于会做了</strong>。

这些文章教会我上千个判断，但没有一个判断变成过我亲手做出来的 Agent。知识在脑子里，手还是空的。

所以我给自己定了下一个项目：沿着那张地图，从零开始造一个真正干活的 <mark>Personal Agent</mark>——有记忆、能用工具、有护栏、定时干活，把我每天的工作流真正接过去一部分。路上的每一步写成这个连载。这篇发刊词交代三件事：这条路长什么样、终点是什么造物、怎么跟我一起走。

## 这是什么：一张地图加一份施工图

绝大多数教程停在地图——讲完原理给你一个「去读官方文档」。这个连载把地图和施工图钉在一起：

- **理论地图**：每站的知识骨架自含，不依赖你去读别的文章。白话讲清模型从哪来、Agent 怎么设计、怎么验证、怎么上生产、人在哪。
- **施工图**：每站有可复刻的动手里程碑，<span class="u-sketch"><strong>代码就写在文章里，就地运行</strong></span>——不用装环境、不用开 IDE、不用复制粘贴到别处。配上一个模型端点，点「运行」就能看到模型的真实输出。

读者画像：有编程基础、用过 ChatGPT 但没写过 LLM 应用的工程师。<span class="u-sketch"><strong>零 LLM 工程经验是起点，不是门槛</strong></span>。语言用 JavaScript 风格的伪代码，但核心循环不到 20 行，任何语言的工程师都读得懂。

## 成功标准：读完你会拥有什么

三样东西，缺一样都不算读完：

<div class="takeaway">理论都会：能白话讲清模型从哪来、Agent 怎么设计、怎么验证、怎么上生产、人在哪——每一句都能落地成工程决策。</div>

<div class="takeaway">实践都会：手里有一个跑起来的 Personal Agent，<span class="hl-data">约 500 行代码</span>，而且每一行你都理解为什么在那。</div>

<div class="takeaway">延展有路：每站末尾的「炼丹炉」给你开放问题和下一步行动——知道自己站在岗位光谱哪一格，下一个炼什么。</div>

## 最终形态：我们在造什么

先看终点。连载结束时的造物是一个常驻的 Personal Agent，它的全部器官长这样：

<div style="margin:2rem 0">
<svg viewBox="0 0 760 320" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="常驻 Personal Agent 架构：inbox 到 loop 到 tools 到 outbox 流水线，memory 护栏 timers 三个挂件，底部是人写进去的指令与纠偏">
  <rect width="760" height="320" fill="#faf9f6" rx="10" shape-rendering="geometricPrecision"/>
  <defs>
    <marker id="arr0" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="380" y="46" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">常驻 Personal Agent 的全部器官</text>
  <g font-family="sans-serif">
    <!-- 主流水四节点 -->
    <rect x="40.5" y="80.5" width="130" height="46" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="105" y="108" text-anchor="middle" font-size="15" fill="#44403c">inbox 收件箱</text>
    <rect x="225.5" y="80.5" width="130" height="46" rx="8" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="290" y="108" text-anchor="middle" font-size="15" fill="#7e4630" font-weight="bold">loop 推理循环</text>
    <rect x="410.5" y="80.5" width="130" height="46" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="475" y="108" text-anchor="middle" font-size="15" fill="#44403c">tools 工具</text>
    <rect x="595.5" y="80.5" width="130" height="46" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="660" y="108" text-anchor="middle" font-size="15" fill="#44403c">outbox 产出</text>
    <path d="M 171 103 L 224 103" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr0)"/>
    <path d="M 356 103 L 409 103" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr0)"/>
    <path d="M 541 103 L 594 103" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr0)"/>
    <!-- 三个挂件 -->
    <rect x="30.5" y="190.5" width="150" height="44" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="105" y="212" text-anchor="middle" font-size="13.5" fill="#57534e">timers 定时任务</text>
    <text x="105" y="228" text-anchor="middle" font-size="11" fill="#a8a29e">无人值守也干活</text>
    <rect x="215.5" y="190.5" width="150" height="44" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="290" y="212" text-anchor="middle" font-size="13.5" fill="#57534e">memory 记忆</text>
    <text x="290" y="228" text-anchor="middle" font-size="11" fill="#a8a29e">文件系统即第二大脑</text>
    <rect x="400.5" y="190.5" width="150" height="44" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="475" y="212" text-anchor="middle" font-size="13.5" fill="#57534e">护栏</text>
    <text x="475" y="228" text-anchor="middle" font-size="11" fill="#a8a29e">红线动作过审批</text>
    <path d="M 105 189 L 105 128" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="3 3" marker-end="url(#arr0)"/>
    <path d="M 290 189 L 290 128" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="3 3" marker-end="url(#arr0)"/>
    <path d="M 475 189 L 475 128" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="3 3" marker-end="url(#arr0)"/>
    <!-- 人 -->
    <text x="380" y="284" text-anchor="middle" font-size="13" fill="#7e4630">你每天写进去的指令与纠偏 —— inbox 的人类输入侧</text>
    <path d="M 380 262 L 110 130" fill="none" stroke="#c26d4f" stroke-width="1.1" stroke-dasharray="5 3" marker-end="url(#arr0)"/>
  </g>
</svg>
</div>

看起来部件不少，拆开其实是<strong><mark>五个器官</mark></strong>，每一个都对应连载里的一站：

| 器官 | 能力 | 来自哪一站 |
|---|---|---|
| `loop` | 收到事件→模型推理→执行→回报 | 站 2（核心 20 行） |
| `tools` | 查数据/读写文件/跑命令，工具即函数 | 站 2 + 站 4（MCP 协议视角） |
| `memory` | 跨会话记住你是谁、项目在哪、上次纠了什么偏 | 站 4（文件系统即第二大脑） |
| 护栏 | 红线动作必须过审批，爆炸半径有隔离 | 站 4（权限三层） |
| `timers / inbox` | 定时唤醒、事件排队，无人值守也干活 | 站 4（常驻五原语） |

## 七个里程碑：炼丹炉温曲线

整条路拆成七个里程碑，每篇正文就是一个里程碑。温控的原则是<span class="u-sketch"><strong>每一步都有能跑的东西</strong></span>——从第一篇起你手里就有真实模型输出，而不是憋一个大招：

| 里程碑 | 你造出的东西 | 对应站 | 验收 |
|---|---|---|---|
| M1 | 裸调用：浏览器里直接调 LLM，三个实验 + 徒手算显存账 | 站 1 | 4 道过站题 |
| M2 | 最小 Agent Loop：20 行核心循环 + 熔断 + 自纠 | 站 2 | loop 跑通多步任务 |
| M3 | 评测集：给 loop 建 10 题回归集，改动前先跑 | 站 3 | 改动前先过评测 |
| M4 | 工具 + 护栏：3 个工具 + deny 规则 + 审批队列 | 站 4 | 危险动作被拦住 |
| M5 | 记忆：索引 + 按需读取 + 每周大扫除 | 站 4 | 跨会话记得住 |
| M6 | 常驻：inbox / timers 两原语 + 定时任务草稿模式 | 站 4 | 无人值守干完活 |
| M7 | 终章：Agent 上岗一周复盘 + 你在岗位光谱的位置 | 站 6 | 复盘报告 |

## 章节即里程碑：每篇的四件套

每篇正文固定四段，读法也是这四段：

<div class="takeaway">炼丹叙事：这一步为什么难、我踩了什么坑——教程不会写的部分。理论地图：自含的最小知识集，白话为主。动手里程碑：文章里直接跑的代码加验收题。炼丹炉：开放问题和下一步行动。</div>

语音实时（站 5）作支线番外，主线上完可选修。

## 你需要带什么上路

- **一个能调的模型端点**：免费方案是本机跑 <mark>Ollama</mark>（一条命令装好，连载第一篇会带你配）；付费方案是任意 OpenAI 兼容 API（OpenRouter、DeepSeek、通义都行）。
- **浏览器**：所有实验都在文章页里跑，配置只存你自己的浏览器，不经过任何第三方服务器。
- **做笔记的习惯**：每站的过站验收是徒手回答——答不出来的地方就是火候没到的地方。

下一篇就是正式开工：不装任何框架，在浏览器里直接调通一个 LLM，亲手把「采样参数」和「system prompt」从玄学变成直觉。


<div class="ref-list">

- TMLS — *Fine-tuning vs. RAG vs. Prompting*（2025）· [tmls.nyc](https://www.tmls.nyc/research/finetune-vs-rag-vs-prompt) —「新知识泛化 37%」的转述源，一手数据出自 Stanford FineTuneBench

</div>
