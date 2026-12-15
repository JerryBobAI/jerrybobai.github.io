---
title: AI 工程师的炼丹之路（序）：发刊词
pubDate: 2026-12-10T09:00:00
figure: terrain
cover: /covers/blog-ai-road-00.jpg
tags: [炼丹之路, AI 工程, LLM, Agent]
summary: 读了 53 篇 Agent 工程文章之后，我决定把它们变成一条能走的路：从一次裸调用，到造一个常驻 Personal Agent。理论地图与施工图二合一，每篇的代码就在文章里跑。
seoDescription: 53 篇 Agent 文章读完后，我把它们压成一条能走的路：12 站连载，从裸调用到常驻 Personal Agent。这是地图，也是施工图。
---

<!-- 开篇 -->

最近两个月我干了一件事：把 Agent 工程这个领域里能找到的好文章集中精读了 53 篇——从 Karpathy 拆 GPT 内部机制，到 Anthropic 讲怎么构建 effective agents，到 Stanford 用 <span class="hl-data">5 家商业微调 API 实测新知识泛化只有 37%</span>。读完那天，我把 53 篇的骨架浓缩成一张总地图。看着它，我意识到一个问题：<strong>读懂了，不等于会做了</strong>。

这些文章教会我上千个判断，但没有一个判断变成过我亲手做出来的 Agent。知识在脑子里，手还是空的。

所以我给自己定了下一个项目：沿着那张地图，从零开始造一个真正干活的 <mark>Personal Agent</mark>——有记忆、能用工具、有护栏、定时干活，不止电脑能调，手机上、音箱上都能找到它，把我每天的工作流真正接过去一部分。路上的每一步写成这个连载。这篇发刊词交代三件事：这条路长什么样、终点是什么造物、怎么跟我一起走。

## 这是什么：一张地图加一份施工图

绝大多数教程停在地图——讲完原理给你一个「去读官方文档」。这个连载把地图和施工图钉在一起：

- **理论地图**：每站的知识骨架自含，不依赖你去读别的文章。白话讲清模型从哪来、Agent 怎么设计、怎么验证、怎么上生产、人在哪。
- **施工图**：每站有可复刻的动手里程碑，<span class="u-sketch"><strong>代码就写在文章里，就地运行</strong></span>——不用装环境、不用开 IDE、不用复制粘贴到别处。配上一个模型端点，点「运行」就能看到模型的真实输出。

读者画像：有编程基础、用过 ChatGPT 但没写过 LLM 应用的工程师。<span class="u-sketch"><strong>零 LLM 工程经验是起点，不是门槛</strong></span>。语言用 JavaScript 风格的伪代码，但核心循环只有十几行，任何语言的工程师都读得懂。

全篇按三阶段循序渐进，每个阶段结束你手里都有一个「当时就能用」的中间产物：

- **阶段一 · 会跑**——能调模型、有 loop、有评测，改变量不心虚；
- **阶段二 · 能干活**——接上知识（RAG）、工具、记忆、护栏，能替你干真活；
- **阶段三 · 上岗**——常驻运行、多端可调、能听会说、可观测、成本可控，真正天天替你值班。

<span class="u-sketch"><strong>它不是一个 demo 工程：连载的终点是一个你自己每天在用的 Agent，和一套让它持续活下去的生产化纪律</strong></span>。

## 成功标准：读完你会拥有什么

三样东西，缺一样都不算读完：

<div class="takeaway">理论都会：能白话讲清模型从哪来、Agent 怎么设计、怎么验证、怎么上生产、人在哪——每一句都能落地成工程决策。</div>

<div class="takeaway">实践都会：手里有一个你自己每天在用的 Personal Agent——有评测、有护栏、有日志、崩了会自己爬起来，而且每一行你都理解为什么在那。</div>

<div class="takeaway">延展有路：终章复盘上岗一周的校准账——人机怎么分工；番外补一张全栈选型地图——每层租什么、建什么、什么时候换边；每站末尾的「炼丹炉」给开放问题和下一步行动。</div>

## 最终形态：我们在造什么

先看终点。连载结束时的造物是一个常驻的 Personal Agent——跑在你自己的机器上，天天替你收信、干活、写产出，电脑、手机、音箱都能调到它。它的全部组件长这样：

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 320" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="常驻 Personal Agent 架构：inbox 到 loop 到 tools 到 outbox 流水线，memory 护栏 timers 三个挂件，底部是人写进去的指令与纠偏">
  <rect width="760" height="320" fill="#faf9f6" rx="10" shape-rendering="geometricPrecision"/>
  <defs>
    <marker id="arr0" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="380" y="46" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">常驻 Personal Agent 的全部组件</text>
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
    <text x="380" y="284" text-anchor="middle" font-size="12.5" fill="#78716c">inbox 是你唯一的入口：每天写进指令与纠偏，剩下的它自己跑</text>
  </g>
</svg>
</div>
</div>

看起来部件不少，拆开其实是<strong><mark>五个组件</mark></strong>，每一个都对应连载里的一站：

| 组件 | 能力 | 来自哪一篇 |
|---|---|---|
| loop | 收到事件→模型推理→执行→交付结果 | M2 |
| tools | 查数据、读写文件、跑命令——工具即函数 | M2 + M5（MCP 协议视角） |
| memory | 跨会话记住你是谁、项目在哪、上次纠了什么偏 | M6（文件系统即第二大脑） |
| guardrails | 红线动作必须过审批，爆炸半径有隔离 | M7（权限三层） |
| inbox · timers | 定时唤醒、事件排队，无人值守也干活 | M8（常驻两原语） |

## 十二个里程碑：三段温曲线

整条路拆成十二个里程碑、三个阶段。温控的原则是<span class="u-sketch"><strong>每一步都有能跑的东西</strong></span>——从第一篇起你手里就有真实模型输出，而不是憋一个大招。

### 阶段一 · 会跑（M1-M3）

| 里程碑 | 你造出的东西 | 验收 |
|---|---|---|
| M1 | 裸调用：浏览器里直接调 LLM，三个实验 + 徒手算显存账 | 4 道过站题 |
| M2 | 最小 Agent Loop：循环核心 + 三工具工具箱（真查真实世界数据）+ 熔断 | loop 跑通多步真实任务 |
| M3 | 评测集：10 题回归集 + prompt 迭代方法论，改动前先跑 | 改动前先过评测 |

阶段产物：一个会自己跑的 loop，和一把量它的尺子。

### 阶段二 · 能干活（M4-M7）

| 里程碑 | 你造出的东西 | 验收 |
|---|---|---|
| M4 | RAG：个人知识库问答——分块、检索、重排、引用出处 | 知识题带出处答对 |
| M5 | 工具：函数调用 + 结构化输出 + MCP 协议视角 | 查数据、读写文件、跑命令 |
| M6 | 记忆：文件系统第二大脑——索引、按需读取、每周大扫除 | 跨会话记得住 |
| M7 | 护栏：权限三层 + deny 规则 + 审批队列 + 注入对抗 + 隐私边界 | 危险动作被拦住 |

阶段产物：能替你干真活的 Agent——懂你的知识、会用工具、记得住事、闯不了祸。

### 阶段三 · 上岗（M8-M12）

| 里程碑 | 你造出的东西 | 验收 |
|---|---|---|
| M8 | 常驻：inbox / timers + 失败模式全表（重试、降级、幂等、崩溃恢复） | 无人值守干完活 |
| M9 | 生产化：可观测（日志、trace、token 计量）+ 成本（模型路由）+ 部署形态（进程守护、备份、升级） | 崩了会重启，账算得清 |
| M10 | 多端接入：服务化 API + 消息通道 + 推送通知 + 远程访问与鉴权 | 手机上也能使唤它 |
| M11 | 语音交互：ASR / TTS 管线 + 流式 + 全双工 + 打断 + 音箱等硬件入口 | 开口就能对话 |
| M12 | 终章：上岗一周复盘 + 人在环校准 + 岗位光谱 + 深化路线图，附转述链考证（引用怎么对账） | 复盘报告 |

阶段产物：<strong>一个你自己每天在用的 Agent——不止电脑能调，手机、音箱都行，开口就能说话——和一套让它持续活下去的生产化纪律</strong>。

## 章节即里程碑：每篇的四件套

每篇正文固定四段，读法也是这四段：

<div class="takeaway">炼丹叙事：这一步为什么难、我踩了什么坑——教程不会写的部分。<br>理论地图：自含的最小知识集，白话为主。<br>动手里程碑：文章里直接跑的代码加验收题。<br>炼丹炉：开放问题和下一步行动。</div>

## 你需要带什么上路

- **一个能调的模型端点**：免费方案是本机跑 <mark>Ollama</mark>（一条命令装好，连载第一篇会带你配）；付费方案是任意 OpenAI 兼容 API（OpenRouter、DeepSeek、通义都行）。
- **浏览器**：所有实验都在文章页里跑，配置只存你自己的浏览器，不经过任何第三方服务器。
- **一台能常开的机器**：Mac、家里的 NAS 或一台云服务器都行——阶段三要让它 7×24 值班；手机和音箱（如果手头有）会在多端与语音两篇派上用场，没有也不影响跟篇。
- **做笔记的习惯**：每站的过站验收是徒手回答——答不出来的地方就是火候没到的地方。

下一篇就是正式开工：不装任何框架，在浏览器里直接调通一个 LLM，亲手把「采样参数」和「system prompt」从玄学变成生产参数。


## 出处与延伸

<div class="ref-list">

- TMLS — *Fine-tuning vs. RAG vs. Prompting*（2025）· [tmls.nyc](https://www.tmls.nyc/research/finetune-vs-rag-vs-prompt) —「新知识泛化 37%」的转述源，一手数据出自 Stanford FineTuneBench

</div>
