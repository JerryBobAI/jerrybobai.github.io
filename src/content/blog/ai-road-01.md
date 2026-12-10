---
title: AI 工程师的炼丹之路（一）：懂模型
pubDate: 2026-12-10T09:01:00
figure: terminal
cover: /covers/blog-ai-road-01.jpg
tags: [炼丹之路, AI 工程, LLM, Agent]
summary: 炼丹第一课：不装任何框架，在浏览器里直接调通一个 LLM。三个产品形状的实验（结构化抽取、政策问答、意图分类）把 temperature 和 system prompt 从玄学变成生产参数，两笔账把采样和显存变成可以徒手算的工程直觉。
---

<!-- 开篇 -->

所有 Agent 入门教程都从装框架开始：十行代码一个「Agent」，看起来一天就能上天。然后生产环境一炸——死循环烧钱、幻觉工具调用、删库——回头补课，发现地基上全是洞。

炼丹之路反过来走：<strong>第一课裸调用，一个框架都不装</strong>。理由有三：

- Agent 的核心循环只有十几行，框架帮你省的行数，正是你要理解的行数；
- <span class="u-sketch"><strong>模型只是变量，包在外面的框架（harness）决定收敛</strong></span>——这句话是整条炼丹之路的公理，不懂模型就上框架，等于不懂火候就开炉；
- 裸调用逼你直面三个最容易被框架藏起来的东西：<strong>采样参数、上下文边界、错误处理</strong>。

踩坑实录：我第一次调 API 时把 temperature 设成 0，以为会得到确定性输出——结果同一段代码两次运行答案还是不一样。这不是玄学，是浮点并行计算的锅（batch 内非确定性）。理解这一层，才不会在「为什么模型不稳定」上浪费一周。这种坑教程不会写，踩过才有体感。

## 模型从哪来：一头大象的四块肉

<mark>LLM</mark> 的全部生产流程，四句话讲完：

<div style="margin:2rem 0">
<svg viewBox="0 0 760 300" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="LLM 四阶段：预训练产出 base model，SFT 产出 instruct model，RL 长出思考，部署变成一次调用">
  <rect width="760" height="300" fill="#faf9f6" rx="10" shape-rendering="geometricPrecision"/>
  <defs>
    <marker id="arr1" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="380" y="44" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">一头大象的四块肉：从互联网到一次 API 调用</text>
  <g font-family="sans-serif">
    <rect x="30.5" y="70.5" width="165" height="120" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="112" y="98" text-anchor="middle" font-size="15" fill="#44403c" font-weight="bold">① 预训练</text>
    <text x="112" y="126" text-anchor="middle" font-size="12" fill="#78716c">互联网有损压缩</text>
    <text x="112" y="146" text-anchor="middle" font-size="12" fill="#78716c">进参数（几十万圈）</text>
    <text x="112" y="166" text-anchor="middle" font-size="12" fill="#78716c">猜下一个词</text>
    <rect x="215.5" y="70.5" width="165" height="120" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="297" y="98" text-anchor="middle" font-size="15" fill="#44403c" font-weight="bold">② SFT</text>
    <text x="297" y="126" text-anchor="middle" font-size="12" fill="#78716c">百万级高质量对话</text>
    <text x="297" y="146" text-anchor="middle" font-size="12" fill="#78716c">把「助手人格」</text>
    <text x="297" y="166" text-anchor="middle" font-size="12" fill="#78716c">用例子编程进去</text>
    <rect x="400.5" y="70.5" width="165" height="120" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="482" y="98" text-anchor="middle" font-size="15" fill="#44403c" font-weight="bold">③ RL</text>
    <text x="482" y="126" text-anchor="middle" font-size="12" fill="#78716c">能判对错的领域</text>
    <text x="482" y="146" text-anchor="middle" font-size="12" fill="#78716c">长出真思考；</text>
    <text x="482" y="166" text-anchor="middle" font-size="12" fill="#78716c">判不了则按偏好打分</text>
    <rect x="585.5" y="70.5" width="165" height="120" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="667" y="98" text-anchor="middle" font-size="15" fill="#44403c" font-weight="bold">④ 部署</text>
    <text x="667" y="126" text-anchor="middle" font-size="12" fill="#78716c">量化、缓存、路由</text>
    <text x="667" y="146" text-anchor="middle" font-size="12" fill="#78716c">几百 GB 权重变成</text>
    <text x="667" y="166" text-anchor="middle" font-size="12" fill="#78716c">你负担得起的一次调用</text>
    <path d="M 196 130 L 214 130" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr1)"/>
    <path d="M 381 130 L 399 130" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr1)"/>
    <path d="M 566 130 L 584 130" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr1)"/>
    <!-- 产物条 -->
    <rect x="42.5" y="210.5" width="141" height="40" rx="6" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="112" y="229" text-anchor="middle" font-size="12.5" fill="#57534e">base model</text>
    <text x="112" y="244" text-anchor="middle" font-size="10.5" fill="#a8a29e">只会续写的模拟器</text>
    <rect x="227.5" y="210.5" width="141" height="40" rx="6" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="297" y="229" text-anchor="middle" font-size="12.5" fill="#7e4630" font-weight="bold">instruct model</text>
    <text x="297" y="244" text-anchor="middle" font-size="10.5" fill="#a8a29e">你在 API 里调到的</text>
    <rect x="412.5" y="210.5" width="141" height="40" rx="6" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="482" y="229" text-anchor="middle" font-size="12.5" fill="#57534e">推理模型</text>
    <text x="482" y="244" text-anchor="middle" font-size="10.5" fill="#a8a29e">数学代码长思考</text>
    <rect x="597.5" y="210.5" width="141" height="40" rx="6" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="667" y="229" text-anchor="middle" font-size="12.5" fill="#57534e">线上服务</text>
    <text x="667" y="244" text-anchor="middle" font-size="10.5" fill="#a8a29e">按 token 计费</text>
    <path d="M 112 191 L 112 209" fill="none" stroke="#a8a29e" stroke-width="1" marker-end="url(#arr1)"/>
    <path d="M 297 191 L 297 209" fill="none" stroke="#a8a29e" stroke-width="1" marker-end="url(#arr1)"/>
    <path d="M 482 191 L 482 209" fill="none" stroke="#a8a29e" stroke-width="1" marker-end="url(#arr1)"/>
    <path d="M 667 191 L 667 209" fill="none" stroke="#a8a29e" stroke-width="1" marker-end="url(#arr1)"/>
  </g>
</svg>
</div>

<strong>预训练</strong>把整个互联网有损压缩进参数，产物叫 <strong><mark>base model</mark></strong>——它只是个「互联网 token 模拟器」，你问问题它只会接着你续写，不会回答。

<strong>SFT</strong>（监督微调）用百万级高质量对话把「助手人格」用例子编程进去，base model 从此变成 <strong><mark>instruct model</mark></strong>——这才是你在 API 里调到的那个东西。

<strong>RL</strong> 在能自动判对错的领域（数学、代码）让模型长出真思考；在判不了的领域，RLHF（用人类反馈训练）本质是「按人类偏好打分」的妥协。

<strong>部署</strong>做量化、缓存、路由，把几百 GB 的权重变成你能负担得起的一次调用。

为什么会有幻觉？因为训练目标是「预测下一个 token」，不是「陈述事实」——模型学到的是<strong>统计上像真的话怎么说</strong>，事实核查机制在训练目标里根本不存在。这个认知直接决定工程决策：<span class="u-sketch"><strong>不能靠换 prompt 根治幻觉，只能靠外挂验证（检索核对、判分器打分）兜住</strong></span>。

<div class="takeaway">预训练教的是语言，不是知识——所以幻觉不是 bug，是训练目标的自然产物；根治它靠外挂验证，不靠换 prompt。</div>

## 「让模型更好」的三个杠杆

「让模型更好」藏着两个不同的问题：<strong>知识缺口</strong>（模型不知道某个事实——你家产品的价格、上周的会议纪要）与<strong>行为缺口</strong>（知道但表现不对——格式不守、语气不对、专项技能拉胯）。两个缺口，三个杠杆，各管各的：

| 杠杆 | 管什么 | 一句话判据 |
|---|---|---|
| **Prompting** | 格式、语气、任务分解，和一句话能教会的小技能 | 默认杠杆，成本只是 token，改文字即改系统 |
| **RAG** | 知识缺口 | 新鲜、可审计、可治理——知识缺口的首选；微调灌知识已被实测证伪 |
| **Fine-tuning** | 行为缺口 | 任务窄、稳、高频、过了盈亏平衡才考虑 |

决策是<strong>闸门式序列</strong>而非三岔口：先认真做 prompt，并拿一批<strong>固定不变的测试题</strong>来验证（题不随你的改动变，分数才可比——03 的评测集就是它的正式版）；不过关且缺的是知识 → 接 RAG；缺的是行为且四条件齐 → 才微调。证据很硬：<span class="hl-data">商业微调 API 注入新知识的泛化准确率平均只有 37%，更新已有知识只有 19%</span>；而 RAG 在新旧知识上都稳赢。这条序列是贯穿全连载的第一条公理：<span class="u-sketch"><strong>先穷举便宜杠杆，再碰贵杠杆</strong></span>。

## 两笔账：采样与显存的工程直觉

**采样账**。temperature 不是「创意旋钮」，是<strong>分布锐化器</strong>——趋向 0 时模型永远选概率最高的 token（<strong><mark>贪婪解码</mark></strong>），调高是给低概率词更多机会。<mark>top_p</mark> 是它的互补参数：把候选词按概率从高到低排队，只保留累计概率够到 p 的那批，其余一刀砍掉。分工一句话：<strong>temperature 管分布多尖锐，top_p 管候选范围多大</strong>。工程上记四条：

- 结构化输出 / 代码生成用低温度（0-0.3）；
- 创意发散用高温度（0.7-1.0）；
- <strong>两个别同时动</strong>——生产上通常锁死 top_p 只调 temperature；真要动也一次动一个，不然说不清是谁起的作用；
- <strong>换模型后最优温度要重调</strong>——分布锐化程度是模型自己的属性。

**显存账**（炼丹师基本功，必须徒手会算）：

| 场景 | 算式 | 结果 |
|---|---|---|
| 7B 推理 FP16 | 7×10⁹ 参数 × 2 字节 | <span class="hl-data">~14 GB 权重</span> |
| 7B 推理 INT4 量化 | 7×10⁹ × 0.5 字节 | ~3.5-4 GB |
| 7B 全参微调 FP16 | 权重 7×2 + 梯度 7×2 + Adam 状态 7×2×2 | <span class="hl-data">约 56 GB</span>（还没算激活）——Adam 要为每个参数多记动量和二阶矩两个滑动平均，全参微调贵就贵在这 |
| 7B QLoRA 微调 | 基座 7×0.5 ≈ 3.5 + LoRA 旁路及其优化器（MB~GB 级） | 约 6 GB——一张消费级显卡 |
| KV cache 推理时 | 层数×kv头×头维×序列长×批量×精度字节 | 随序列长度线性涨——长上下文吃显存的元凶 |

三条例推：

- 推理用量化几乎免费省一半以上显存；
- 训练别碰全参，<span class="hl-data">LoRA（冻结原模型，只训一个 MB 级旁路）把可训练参数砍约 250 倍</span>；
- 长上下文的真实成本在 KV cache 不在权重——这是整条路「上下文是最大系统约束」的物理根源。

<div class="takeaway">采样管输出的随机程度，显存管模型装不装得下——两笔账都要求徒手会算，这是炼丹师和调包侠的分界线。</div>

## 动手里程碑 M1：亲手调出第一批生产参数

先点下面任意实验卡里的「⚙ 端点」填一个端点：OpenAI 兼容都行（本机 Ollama 最省事——用 `OLLAMA_ORIGINS=* ollama serve` 启动以放开跨域；vLLM / LM Studio / OpenRouter 都行），Anthropic 原生 API（api.anthropic.com）也可以，会自动识别。然后逐个实验点「▶ 运行」。配置只存你的浏览器。三个实验都是产品形状的任务——结构化抽取、政策问答、意图分类，跑完你手里就有了第一批生产参数，而不是三段观察作业。

<div class="lab">
<div class="lab-head">实验 1 · temperature：扫出你产品的生产值</div>
<textarea spellcheck="false">// 实验 1 · 同一个抽取任务，扫温度——这是产品决策，不是好奇心
// 观察点：t=0 两次都出合法 JSON；t=1.2 开始字段跑飞、格式崩坏
// 产品决策：你的后端要稳定解析 JSON，温度该锁几？
const msg = '帮我改地址，订单 A-20391 那个，改到上海，电话 13800138000，急';
const ask = '从这条消息抽取信息，只输出 JSON：{"order_id":"...","city":"...","phone":"..."}\n消息：' + msg;
for (const t of [0.0, 0.7, 1.2]) {
  for (let i = 1; i <= 2; i++) {
    const out = await llm([{ role: 'user', content: ask }], { temperature: t });
    console.log('t=' + t.toFixed(1) + ' 第' + i + '次：' + out.trim().replace(/\s+/g, ' ').slice(0, 90));
  }
}</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 2 · system prompt：政策问答与幻觉测试</div>
<textarea spellcheck="false">// 实验 2 · system prompt 是运行时人格编程——第三个 case 是重点
// 无政策：模型自由发挥，一本正经编造退款政策（幻觉本幻）
// 有政策：被锁死，只按政策答
// 政策没覆盖的追问：看它是老实转人工，还是继续编——产品上线前就这么测
console.log('=== 无 system prompt ===');
console.log(await llm([{ role: 'user', content: '客户问：退款要多久到账？' }]));
console.log('');
console.log('=== 有 system prompt（只准按政策答） ===');
console.log(await llm([
  { role: 'system', content: '你是电商客服。只依据下方<政策>回答；政策没有的，一律回复「这个问题我需要转人工确认」。\n<政策>退款 3-5 个工作日到账；运费险商品秒退。</政策>' },
  { role: 'user', content: '客户问：退款要多久到账？' },
  { role: 'user', content: '客户追问：买贵了能补差价吗？' },
]));</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 3 · temp=0 的生产一致率</div>
<textarea spellcheck="false">// 实验 3 · temp=0 也不保证每次一样——用生产任务测一致率
// 观察点：意图分类跑 5 次，出现几种答案？全一致才敢上线
// 这份「不稳定」没法靠感觉管理——这就是 M3 评测的引子
const q = '用户消息：「这东西用了三天就掉漆了，我要退了它」。\n只输出一个词：退款 / 换货 / 咨询';
const seen = {};
for (let i = 0; i < 5; i++) {
  const r = (await llm([{ role: 'user', content: q }], { temperature: 0 })).trim();
  seen[r] = (seen[r] || 0) + 1;
}
console.log('temp=0 跑 5 次意图分类：');
for (const [ans, n] of Object.entries(seen)) console.log('  ' + ans + ' × ' + n);</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

三个新手必踩的坑，提前排掉：

- 实验 2 模型没被 system prompt 锁死——先检查模型是不是 instruct 版（base model 对 system prompt 基本免疫）；
- 报 <mark>context length exceeded</mark>——你撞上上下文窗口上限了，下一篇专门教你管它，先记住这个报错；
- 实验一直 401/404——检查端点路径（Base URL 要带 `/v1`）和模型名拼写。

### 过站验收（徒手回答）

1. **KV cache 是什么**？为什么序列越长推理越慢、显存越涨？（两笔账一节）
2. **SFT 前后的模型**，行为本质差在哪？（四块肉一节）
3. **三杠杆**：老板说「微调一下让模型学会查我们的库存」——这个需求错在哪？正确方案是什么？（知识缺口用检索，不是微调）
4. **显存账**：13B 模型 INT4 推理大概要多少显存？全参微调 FP16 呢？（约 7 GB；约 104 GB，同上口径不含激活）

## 炼丹炉：开放问题与下一步

三个开放问题，带着进下一篇：

- **temperature=0 输出仍不完全确定**——那「评测可复现」怎么办？这是 M3（评测）的引子。
- **system prompt 写得越长越好吗**——试一个 2000 字的和 100 字的对比，你会提前撞上「注意力预算」。
- **库存问答加 RAG**——检索回来的片段怎么拼进 prompt？这是 M2（Agent Loop 的账本拼接）的引子。

行动清单：

- 跑通三个实验，把 JSON 崩坏率和意图一致率记下来——这就是你产品的第一批参数依据；
- 换一个模型重跑实验 1 的温度扫描，亲眼确认「最优温度是模型属性」；
- 然后进下一篇——**Agent Loop**，让裸调用长出「自己决定下一步做什么」的能力。

<div class="ref-list">

- TMLS — *Fine-tuning vs. RAG vs. Prompting*（2025）· [tmls.nyc](https://www.tmls.nyc/research/finetune-vs-rag-vs-prompt) — 三杠杆决策框架与「37%/19%」数据（一手出自 Stanford FineTuneBench）
- Anthropic — *Building Effective Agents*（2024）· [anthropic.com](https://www.anthropic.com/research/building-effective-agents) —「简单组合优先于复杂框架」的立场源

</div>
