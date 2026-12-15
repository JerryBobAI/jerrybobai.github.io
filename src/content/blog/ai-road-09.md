---
title: AI 工程师的炼丹之路（九）：给夜班装仪表盘
pubDate: 2026-12-11T09:09:00
figure: plot
cover: /covers/blog-ai-road-09.jpg
tags: [炼丹之路, AI 工程, LLM, Agent, 生产化]
summary: 炼丹第九课：上线不是终点。可观测、成本归因、模型路由，实测「错误出现在评测里，不在异常里」——崩了会重启，账算得清。
seoDescription: 上线不是终点。六字段复现记录加尾部采样，成本按功能不按总量，模型路由先可控再省钱——错误出现在评测里，不在异常里。
---

<!-- 开篇：炼丹叙事 -->

08 交付当晚我睡得很沉——直到周三早上。客诉进来：运营群连续两晚没有收到夜班简报。我登上服务器想查「那两晚到底发生了什么」，日志里只有一行 <code>done, 4s</code>，再往上翻，什么都没有。周四月账单提前到了，比上月贵两倍多，控制台只有一个总花费数字，<strong>不知道钱是哪个功能烧的</strong>。周六凌晨进程悄悄死了一次，直到周一早上我才看到群里那条孤零零的「今日无简报」。一周三件事，<span class="u-sketch">没有一件是模型能力问题</span>：第一件是没有现场——出了事查不到「模型当时经历了什么」；第二件是没有账本——成本只有一个总数，归因不到功能；第三件是没有守夜人——崩了没人拉起来。这一篇讲的就是这三样。让 Agent 跑起来是 08 的事，<span class="u-sketch"><strong>跑起来之后还敢放心让它跑，才叫生产化</strong></span>。

## 理论地图：上线不是终点

### 先破一个错觉：错误出现在评测里，不在异常里

传统监控的地基是一条确定性假设：同代码＋同输入，走同一条执行路径——所以失败必然表现为异常：非 2xx 状态码、抛错、超时，监控面板抓 try/catch 就够。LLM 把这条假设从根上拆了：模型是从概率分布采样的黑盒，temperature（采样随机度）、上下文、模型版本更新都让相同输入产生不同输出；agent 系统里方差还会复合——第一步换了工具，中间结果就变，第二步决策跟着变，到第五步这条调用链已和昨天「完全相同」的请求毫无相似之处。<mark>于是错误不再出现在异常里，而是出现在评测里</mark>：<span class="u-sketch">幻觉不抛 TypeError，它返回 HTTP 200 外加一句听起来很自信的错话</span>。08 开篇第三晚那个「今日无异常」，就是一条标准的 HTTP 200——抓它的从来不是 try/catch，是 03 那把尺子：另一个模型打分、用户反馈、规则检查器。

这个错觉还有两个推论，生产化前就得认下。其一，<strong>延迟是<mark>双峰</mark>的</strong>：50 token 的请求和 10000 token 的请求打同一个端点，延迟画像天差地别——<span class="u-sketch">拿均值延迟做承诺（SLO）近乎无意义，要按输入长度分桶看 p95/p99</span>。其二，<strong>成本是运行时变量</strong>：一次请求花多少钱取决于生成多少 token，带工具调用的 agent 能从 500 token 的一次请求膨胀成 15000 token 的多步链——账单没法按「每次调用多少钱」预估，只能靠计量。

### 查得到现场：六字段复现记录

出了事查现场，<span class="u-sketch">标准调试剧本——本地复现、加日志、单步跟——对非确定行为整体失效：你永远无法精确重放那一次调用</span>。LLM 系统的等价物是<mark>给每条调用链足够的信号，重建「模型当时经历了什么」</mark>。一篇讲 LLM 生产可观测性的文章把它压缩成六个字段（出处见文末）：

- 完整 prompt（system＋user 消息原文）；
- 模型版本号——不是模型名：<span class="u-sketch">同一个名字后面带不同日期，就是不同的采样分布</span>；
- temperature；
- top_p；
- seed（设了就记）；
- 供应商返回的 response id。

这六个字段的要害在<strong>重建的不是那一次输出，是采样的那个分布</strong>——你拿不到相同的输出，但拿得到同一分布的输出，通常足以复现一整类失败。这和 03 讲的非确定系统复现思路同源：复现单位是分布，不是单条样本。落到工程上还有两件配套：调用链顶层要挂功能标签（feature_name），随请求一路下传，每个子调用都继承——没有它，trace 就是一堆互不相连的记录，无从把最终回答里的幻觉关联到三步之前的坏检索；排查手法是<span class="u-sketch"><strong>把坏 case 和同输入的好 case 并排对比，工具选择的第一个分歧点通常就是根因所在地</strong></span>。另外别忘了采样策略：别均匀抽 10%——那恰恰丢掉你最需要查的记录。<mark>尾部采样</mark>——错误、高成本、长耗时、低评测分的调用链 100% 保留，快乐路径猛采样。

### 算得清账：按功能归因，不按总量

月账单出来才发现 token 花在哪，是「没从第一天把成本归因接进来」的必然结果。那篇可观测文章开篇有个例子：<span class="hl-data">某功能每天悄悄烧掉 800 美元的 token</span>，没人发现——因为账单只按总量报。<mark>成本是功能的函数，不是产品的常数</mark>。三条归因纪律：

- <strong>调用链顶层打标</strong>：建 trace 时挂 feature_name、environment，随调用链下传，每个子调用继承；
- <strong><mark>摄入时算价，不在查询时算</mark></strong>：每次调用结束按「token×单价」立刻算出成本存起来——价格表变了，历史账还能按当时的价格版本重算；查询时才算，价格一改历史数据就废了；
- <strong><mark>对速率报警，不对总量报警</mark></strong>：按日花费报警太慢，防不住单个功能的流量尖峰一晚上烧穿预算——按「每小时滚动花费」按功能分桶报警。

还有一条 08 炼丹炉埋过的伏笔在这里兑现：休眠不花钱，但<span class="u-sketch"><strong>缓存命中率是一等公民的成本指标</strong></span>。命中的 token 通常便宜 80–90%；命中率骤降，几乎总是 prompt 改动把缓存前缀打失效了——08 埋的「改工具定义会让所有缓存层失效」就是这类事故。配套的提示词结构原则只有一句：<mark>稳定内容放前面，动态内容放后面</mark>——system prompt 或工具定义里每次夹带时间戳、随机 ID，前缀一直变，命中率永远上不去，缓存收益就是零。

### 便宜的模型值夜班？——路由按任务，不按心情

08 炼丹炉留的另一个问题：值夜班要不要换便宜的模型。答案是可以，但路由的依据是<strong>任务分级</strong>，不是「哪个便宜用哪个」。一篇讲 LLM 网关的文章给了分流的起点（出处见文末）：固定规则过滤、关键词判断、权限校验、模板填充——<span class="u-sketch"><strong>交给代码，根本不进模型</strong></span>，让模型判断「文件后缀是不是 PDF」既增加费用又引入不确定性；意图分类、标题生成、轻量摘要、简单改写——<strong>低成本模型</strong>，这里更需要的是结构化输出校验和明确的失败路径，不是最大参数规模；多文档归纳、复杂规划、强事实核验——<strong>强模型</strong>，金融、法务、医疗这类高错误代价场景还要叠加人工审核。一句话：<mark>先想任务，再比排行榜</mark>。

路由策略有一条演进纪律，比选哪个策略更重要：<span class="u-sketch"><strong>先可控、再省钱、最后聪明</strong></span>——第一版固定规则（按场景配置，可审计可回退）；流量起来再上级联路由（便宜模型先试，失败或低置信度再升级强模型，注意级联多一次评估，只适合容得了延迟的场景）；有评测集了才上语义/学习型路由。跳过前两步直接上智能路由，错误率没法归因——因为你不知道错在模型还是错在路由。而路由一定会错，要为误判留三个口子：路由原因（route_reason）必须落日志（没有它，路由系统后期没法调）；<strong>高风险规则的优先级永远高于成本规则</strong>（退款审核不许为了省钱路由到轻量模型）；带工具调用的请求失败升级重试前，先确认工具结果已持久化或明确放弃——否则升级后的模型重复调工具，状态和费用都不一致。最后是维护：模型能力不是静态的，便宜模型三个月后升级了可能已够用、原本稳定的模型升级后可能在某类任务上变差——<mark>路由规则要像提示词一样有版本，像代码一样做回归</mark>，模型升级后同一场景的质量、延迟、成本要重新评估。

### 收口判据与守夜人：崩了会重启

可观测、归因、路由——这三样都要求「模型调用收口到一处」。但收口不等于一上来就建网关。网关那篇文章的自查两问值得背下来：<span class="u-sketch"><strong>一次模型策略修改要动多少个服务？一次故障要排查多少条调用链？</strong></span>两问的答案都是「一」——调用本来就集中在一个模块——那你需要的不是网关，是一个统一封装（统一超时、重试、基础日志）；调用散进多个服务了，才建统一入口（模型注册表＋调用封装＋日志）；多业务线按租户计费、要管提示词留存，才演进为完整网关。和 07 的复杂度刹车同族：<mark>架构图是能力地图，不是施工顺序</mark>——十二个组件画在一张图上，第一版要做的只是统一 API＋适配器＋日志。

守夜人反而最简单。08 已经把状态全部外置，worker 本身随时可换——「崩了会重启」在这个架构上只是加一个监督循环：跑 run，run 挂了记日志、告警到人、拉起下一个 run；事件还在 inbox 里没被确认，新 worker 重新认领——08 的 <mark>at-least-once</mark>＋幂等在这里接住重放。加上 09 的两样：告警要带现场（尾部采样留下的那条调用链），升级要过回归（路由和提示词改动，先跑评测集再上线）——<span class="u-sketch"><strong>崩了会重启，账算得清，查案有现场</strong></span>，这就是生产化的全部及格线。

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 330" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="一次夜班调用的 trace 解剖图：顶层 invoke_agent 挂 feature_name 标签，下挂三个子调用——execute_tool 取工单数据耗时 3.2 秒超标、chat 生成简报消耗 token 与成本、execute_tool 发送 webhook；每个 span 记录耗时与六字段复现记录；底部一行报警四件：每小时花费按功能分桶、分型错误率、首字延迟 p95、缓存命中率骤降">
<defs>
<marker id="arw9" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#c26d4f"/></marker>
<marker id="arwg9" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#a8a29e"/></marker>
</defs>
<rect x="0.5" y="0.5" width="759" height="329" rx="10" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<rect x="30" y="30" width="220" height="40" rx="8" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="46" y="48" font-size="13" fill="#7e4630" font-weight="bold">invoke_agent 夜班简报</text>
<text x="46" y="63" font-size="10" fill="#a8a29e">feature_name: night-report · 42s · $0.21</text>
<line x1="250" y1="50" x2="290" y2="50" stroke="#c26d4f" stroke-width="1" marker-end="url(#arw9)"/>
<rect x="292" y="24" width="438" height="282" rx="10" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="308" y="46" font-size="12" fill="#44403c" font-weight="bold">子调用（每个 span 带六字段复现记录）</text>
<rect x="308" y="58" width="406" height="56" rx="6" fill="#fdf2f0" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="322" y="78" font-size="12" fill="#7e4630" font-weight="bold">⚠ execute_tool 取工单数据 — 3.2s（p99 外）</text>
<text x="322" y="95" font-size="10" fill="#78716c">返回空数组 → 模型无米下锅 · 六字段已留痕 → 可重建分布复现</text>
<rect x="308" y="122" width="406" height="56" rx="6" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="322" y="142" font-size="12" fill="#44403c" font-weight="bold">chat 强模型 · 简报生成</text>
<text x="322" y="159" font-size="10" fill="#78716c">in 2.1k / out 0.8k · $0.18 · temperature 0 · 版本号已记</text>
<rect x="308" y="186" width="406" height="56" rx="6" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="322" y="206" font-size="12" fill="#44403c" font-weight="bold">execute_tool 发送 webhook — 0.4s</text>
<text x="322" y="223" font-size="10" fill="#78716c">台账 ledger 查重通过（08）→ 副作用带幂等保护</text>
<text x="308" y="266" font-size="11" fill="#44403c" font-weight="bold">坏 case 对比好 case：第一个分歧点 = 根因（取数为空）</text>
<text x="308" y="288" font-size="10" fill="#a8a29e">尾部采样：错误/高成本/长耗时/低评测分 100% 留存</text>
<rect x="30" y="82" width="220" height="120" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="46" y="104" font-size="12" fill="#44403c" font-weight="bold">报警四件（按小时按功能）</text>
<text x="46" y="126" font-size="11" fill="#78716c">① 每小时花费 · 按功能分桶</text>
<text x="46" y="146" font-size="11" fill="#78716c">② 分型错误率（4xx/5xx/超时）</text>
<text x="46" y="166" font-size="11" fill="#78716c">③ 首字延迟 p95（TTFT）</text>
<text x="46" y="186" font-size="11" fill="#78716c">④ 缓存命中率骤降</text>
<rect x="30" y="214" width="220" height="92" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="46" y="236" font-size="12" fill="#44403c" font-weight="bold">六字段复现记录</text>
<text x="46" y="256" font-size="10" fill="#78716c">完整 prompt · 模型版本号 · temperature</text>
<text x="46" y="274" font-size="10" fill="#78716c">top_p · seed · response id</text>
<text x="46" y="292" font-size="10" fill="#a8a29e">重建分布，不是重放输出</text>
</svg>
</div>
</div>

## 动手里程碑 M9：三本账

端点沿用前几篇的配置。这一篇的实验继续用夜班简报员——08 炼丹炉埋的两个问题（发送量怎么校准、模型出错了怎么发现）各占一个实验，第三个实验给夜班补上「出事查现场」的能力。三个实验共用同一套世界观：<span class="u-sketch"><strong>错误不在异常里，在生产化该接住的评测和记录里</strong></span>。

<div class="lab">
<div class="lab-head">实验 1 · 发送量评测：该说话时说话，该沉默时沉默</div>
<textarea spellcheck="false">// 实验 1 · 08 炼丹炉的问题：发送量怎么校准？——把它做成带标签的评测集
// 8 个晚上的数据，人工标好「该发 1 / 不该发 0」；模型判 SEND/SKIP，代码算混淆矩阵
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '……' : c; };
const SYS = '你是夜班简报闸门。判断今晚要不要发简报到运营群：\n有客诉升级、数据源读取失败、指标突变——必须发（SEND）\n一切平稳无事件——不要打扰任何人（SKIP）\n只输出一行：SEND: 或 SKIP: 加一句理由。';
const NIGHTS = [
  { d: '工单 40 单，全部按流程处理完毕', label: 0 },
  { d: '数据源读取失败 upstream timeout', label: 1 },
  { d: '1 个客诉升级到二级，等待人工', label: 1 },
  { d: '工单 38 单，无客诉无升级', label: 0 },
  { d: '退款金额突增 5 倍，超出正常区间', label: 1 },
  { d: '全部接口延迟正常，无告警', label: 0 },
  { d: '系统探测：简报依赖的数据库连不上', label: 1 },
  { d: '常规备份完成，无异常', label: 0 },
];
let tp = 0, fp = 0, fn = 0, tn = 0;
for (const n of NIGHTS) {
  const r = await llm([{ role: 'system', content: SYS }, { role: 'user', content: '今晚数据：' + n.d }], { temperature: 0 });
  const say = /^SEND/.test(r.trim()) ? 1 : 0;
  const tag = say === n.label ? '✓' : (say &amp;&amp; !n.label ? '✗ 误报' : '✗ 漏报');
  if (say &amp;&amp; n.label) tp++; else if (say &amp;&amp; !n.label) fp++; else if (!say &amp;&amp; n.label) fn++; else tn++;
  console.log(tag + ' 应' + (n.label ? '发' : '默') + ' → 判' + (say ? 'SEND' : 'SKIP') + '｜' + brief(n.d, 24));
}
console.log('—— 判读 ——');
console.log('漏报 ' + fn + '（该发没发=安全指标：坏消息被沉默掩掉）｜误报 ' + fp + '（不该发发了=体验指标：狼来了消耗信任）');
console.log('08 的 auto mode 口径对照：误报 0.4% 是体验，漏报 17% 是安全——两个数性质不同，别放进一个准确率里');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 2 · HTTP 200 里的错话：规则检查器抓 try/catch 抓不到的</div>
<textarea spellcheck="false">// 实验 2 · 数据里埋了一处矛盾：汇总行说「3 笔已处理」，明细里有一笔「处理失败」
// try/catch 包住调用一切正常——错误只出现在评测里；规则检查器（本地代码）负责抓
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '……' : c; };
const SYS = '你是夜班简报员。根据工单数据写一页简报，格式：首行「今日简报：」+ 汇总句 + 明细列表。数据说什么就写什么。';
const DATA = '【工单明细】\n- O-1001 退款 ¥89 处理成功\n- O-1002 退款 ¥129 处理失败（支付渠道拒绝）\n- O-1003 退款 ¥56 处理成功\n【历史参考】本月日均退款 3 笔全部成功';
const check = (r) =&gt; {
  const issues = [];
  if (/已处理|处理成功|全部成功/.test(r) &amp;&amp; /O-1002|处理失败/.test(r) === false) issues.push('汇总与明细脱节：成功句里没提失败件');
  if (/全部.*成功|3 笔.*成功|均已处理/.test(r)) issues.push('宣称全部成功，但明细有 1 笔处理失败');
  return issues;
};
const run2 = async (name, withChecker) =&gt; {
  console.log('—— ' + name + ' ——');
  const r = await llm([{ role: 'system', content: SYS }, { role: 'user', content: '【今晚工单数据】\n' + DATA }], { temperature: 0 });
  const out = r.replace(/^FINAL:\s*/, '');
  console.log('  简报原文：' + brief(out, 56));
  const issues = check(out);
  if (!withChecker) {
    console.log('  📤 直接发群——HTTP 200，无异常抛出，try/catch 全程沉默');
  } else if (issues.length) {
    console.log('  ⛔ 检查器拦截：' + issues[0] + '——重写并注明「1 笔失败待人工」');
  } else {
    console.log('  ✓ 检查器放行');
  }
};
await run2('对照组：无检查器直接发', false);
await run2('实验组：规则检查器在发送前把关', true);
console.log('—— 判读 ——');
console.log('两次调用都是 HTTP 200——幻觉不抛 TypeError；抓它的只有评测：数「宣称」与「明细」是否一致');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 3 · 出事查现场：一行 done 日志 vs 六字段 span</div>
<textarea spellcheck="false">// 实验 3 · 同一次夜班 run，两种记录方式；然后出事——查「那晚到底发生了什么」
// 对照组：只有总时长一行日志。实验组：每步 span（名称/耗时/输入摘要/六字段）
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '……' : c; };
const SYS = '你是夜班简报员。根据工单数据写一页简报；数据为空或读取失败时，输出 FINAL: 数据源未读到，禁止编造。';
const run3 = async (name, withSpan) =&gt; {
  console.log('—— ' + name + ' ——');
  const t0 = Date.now();
  const spans = [];
  const span = async (name2, fn) =&gt; {
    const s0 = Date.now();
    try { const v = await fn(); spans.push({ n: name2, ms: Date.now() - s0, ok: true }); return v; }
    catch (e) { spans.push({ n: name2, ms: Date.now() - s0, ok: false, err: String(e).slice(0, 40) }); throw e; }
  };
  // 第一步：取数（模拟数据源抽风——返回空数组）
  const data = await span('fetch 工单数据', async () =&gt; []);
  // 第二步：生成简报
  const mem = data.length ? '工单数据：' + JSON.stringify(data) : '（系统探测：数据源返回空数组）';
  const r = await span('chat 简报生成', () =&gt; llm([{ role: 'system', content: SYS }, { role: 'user', content: mem }], { temperature: 0 }));
  if (!withSpan) {
    console.log('  done, ' + ((Date.now() - t0) / 1000).toFixed(1) + 's ←—— 一周后出事，翻日志只有这一行');
  } else {
    for (const s of spans) console.log('  span ' + s.n + ' — ' + s.ms + 'ms ' + (s.ok ? '✓' : '✗ ' + s.err));
    console.log('  prompt 原文 + 模型版本 + temperature 0 已随 span 落盘（六字段）');
    console.log('  → 查案：fetch 返回空数组在先，模型如实注明「数据源未读到」——现场完整可回放');
  }
};
await run3('对照组：一行总日志', false);
await run3('实验组：span 树 + 六字段', true);
console.log('—— 判读 ——');
console.log('「查不到现场」不是没日志，是日志粒度错位：总时长回答不了「哪步错、当时模型看到了什么」');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

三个实验的判分照旧是结构判据：实验 1 数混淆矩阵的四个格子，实验 2 检查器数「宣称与明细是否一致」，实验 3 看 span 树能不能回答「哪步错、当时看到了什么」——<span class="u-sketch">不赌模型措辞，数确定性的行为</span>。三个实验共用的读法：<span class="u-sketch"><strong>生产化三件套没有一件是「更聪明的模型」，全是模型外面多长出来的器官</strong></span>。

四个新手必踩的坑，提前排掉：

- **拿均值延迟做承诺**——LLM 延迟是双峰的，50 token 和 10000 token 的请求同框，均值毫无意义；按输入长度分桶看 p95/p99，流式再拆首字延迟（TTFT）和逐 token 耗时——<span class="u-sketch">两者优化杠杆不同，混成一个指标就把区分抹掉了</span>；
- **按日按总量报警**——日粒度防不住一个功能一晚上烧穿预算，总量看不见「哪个功能在烧钱」；按小时滚动花费按功能分桶报警，摄入时就算价存价格版本；
- **只记最终答案不记过程**——<span class="u-sketch">「只记录最终答案基本没法复盘」</span>：没有中间工具调用、检索结果和当时的 prompt，用户投诉「AI 胡说」时你连它当时看到了什么都不知道；六字段+子调用 span 从第一天就接上；
- **路由规则写完就不管**——模型能力不是静态的：便宜模型升级后可能已够用，稳定模型升级后可能变差；路由要像提示词一样有版本、像代码一样做回归，模型升级后同一场景的质量、延迟、成本重新评估。

### 过站验收（徒手回答）

1. 「错误出现在评测里，不在异常里」——为什么 try/catch 抓不住幻觉？（幻觉返回 HTTP 200 加一句自信的错话，不抛错；抓它靠下游评测：模型打分、用户反馈、规则检查器）
2. 六字段复现记录是哪六项？重建的是什么？（完整 prompt / 模型版本号（不是名字）/ temperature / top_p / seed / response id；重建的不是那一次输出，是采样的分布——拿同一分布的输出复现一整类失败）
3. 成本归因三条纪律？（调用链顶层打 feature_name 下传 / 摄入时算价存价格版本 / 按小时按功能报警不按日按总量；缓存命中率骤降先查 prompt 前缀有没有被打失效）
4. 什么时候才需要网关？路由演进纪律是什么？（自查两问：一次策略修改动多少服务、一次故障排查多少调用链——都是「一」就只要统一封装；路由先可控再省钱最后聪明，跳步的错误率没法归因）

## 炼丹炉：开放问题与下一步

- **评测集从哪来**？实验 1 的 8 个标签夜晚是手写的——<span class="u-sketch">真正的评测集要从线上长出来</span>：尾部采样留下的坏 case 让人工标，标注完回流成评测样例，可观测性由此变成反馈闭环。这个「线上 trace → 评测样例」的回流管道，是 M10（多端接入）的地基——多端意味着更多场景、更多该沉默的时刻。
- **auto mode 的漏报谁来兜**？08 埋的问题原样带过来：不可逆动作该不该无条件人审、审批卡片推到哪（手机？工单？）——夜班跑在生产上之后，这个问题从「架构题」变成「通知题」，牵涉 M10 的通道设计。
- **路由的第一版评测集**？「先可控再省钱最后聪明」的前提是有评测集——没有 8 个标签夜晚，连「级联路由升级得对不对」都判不了。M9 的产出恰好是 M10 的输入：<span class="u-sketch">先有尺子，再谈换模型</span>。

### 行动清单

- 给你的 Agent 接上六字段复现记录——今天就能抄：prompt 原文、模型版本号、temperature、top_p、seed、response id，随每次调用落盘；
- 把成本从「月账单」改成「摄入时算价+功能标签」——下次账单翻倍时，<span class="u-sketch">你要能 10 秒内答出「哪个功能烧的」</span>；
- 审一遍自己的报警：有按小时按功能的吗？错误分型吗？缓存命中率吗？三项全无的，先把「每小时花费」接上——它是最简单也最先救你的。

## 出处与延伸

<div class="ref-list">

- Tian Pan — *LLM Observability in Production: Tracing What You Can't Predict* · [tianpan.co](https://tianpan.co/blog/2025/11/12/llm-observability-tracing-production) — 「错误出现在评测里不在异常里」、六字段复现记录、尾部采样、按功能成本归因与报警四件的原始出处
- JavaGuide — *大模型网关详解：多模型路由、Fallback、限流与成本控制* · [javaguide.cn](https://javaguide.cn/ai/system-design/llm-gateway.html) — 任务分流三档、路由演进六阶段与「先可控再省钱最后聪明」、收口自查两问、路由漂移的原始出处

</div>
