---
title: AI 工程师的炼丹之路（二）：最小 Agent Loop
pubDate: 2026-12-10T09:02:00
figure: turntable
cover: /covers/blog-ai-road-02.jpg
tags: [炼丹之路, AI 工程, LLM, Agent]
summary: 炼丹第二课：把裸调用装进循环。十几行循环加三工具工具箱，让模型自己决定下一步——工具的本质是文本协议，熔断是二十行也要装的保险丝。
seoDescription: 十几行循环加三个工具，Agent 就会自己决定下一步？工具的本质是文本协议，熔断是二十行也要装的保险丝——最小 Agent Loop 从这篇开始。
---

<!-- 开篇：炼丹叙事 -->

上一篇结尾说，裸调用长出「自己决定下一步做什么」的能力，中间隔着一个循环。这一篇就补这个循环。要解决的问题很具体：<span class="u-sketch">让模型从「答一题」变成「干一件事」</span>——中间隔好几步、要查要算要做决定的那种任务。

答案平淡得可疑：<span class="u-sketch"><strong>把模型调用装进 for 循环，让它上一轮的输出变成下一轮的输入</strong></span>。Agent 的全部秘密就这一句。但第一次写 loop 的人几乎都要撞上三个坑，我一个不落全踩过：

- **模型不按<mark>协议</mark>出牌**——该发工具请求时自由发挥写散文；
- **死循环**——模型反复请求同一个工具，或者永远忘记收尾；
- **最阴险的是<mark>上下文账本</mark>记错**——忘了把 assistant 的发言 push 回去，下一轮模型「失忆」，一本正经地重复自己。

这三个坑的学费我都是真交过的。教程里它们通常就一句「注意维护对话历史」——看完该踩还是踩。

## 理论地图：Agent 到底是什么

Anthropic 在《Building Effective Agents》里给过一组分辨：<strong>workflow</strong> 是你写死的代码路径里按部就班地调模型，<strong><mark>agent</mark></strong> 是模型自己在循环里决定下一步做什么。<span class="u-sketch">区别不在技术含量，在<strong>谁做主</strong></span>——workflow 的流程图是你画的，agent 的流程图是模型边干边画的。你手里这个连载造的东西，最终形态是后者。

先补一块地基。上一篇说过「LLM 是无状态函数」，当时是认知，现在它是工程约束：模型自己没有任何记忆，<span class="u-sketch"><strong>每次调用都必须把全部历史重发一遍</strong></span>。所以 <strong><mark>messages 数组就是 Agent 的全部工作记忆</mark></strong>，我叫它<strong>上下文账本</strong>：system 是岗位说明书，user 是任务原文，assistant 是模型自己说过的话，工具结果也以消息身份拼进去。别小看它的涨速：实验 2 那个任务，四步工具调用就把账本从 2 条消息堆到 11 条，每一轮都比上一轮更贵。账本越拼越长，token 越烧越多，逼近上一篇让你记住的那个报错——context length exceeded。从这一篇起，你开始亲手管这个账本。

再看工具。很多人以为模型「执行」了什么——没有，模型从来不执行任何东西，它只能输出文本：「我想查北京的天气」。真正执行的是<strong>你的代码</strong>：解析这行文本、真的去调天气接口、把结果作为一条消息拼回账本，模型看到结果才继续下一步。<span class="u-sketch"><strong>执行权从头到尾在你的代码手里</strong></span>——这不是实现细节，这是后面护栏篇（M7）的种子：<span class="u-sketch">危险的从来不是模型，是替模型按键的那段代码</span>。


<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 300" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Agent Loop：任务进入 LLM 推理，输出解析分两路，FINAL 直接给用户答案，TOOL_CALL 交给你的代码执行工具，结果拼回上下文账本再回到 LLM，maxSteps 是步数保险丝">
  <rect width="760" height="300" fill="#faf9f6" rx="10" shape-rendering="geometricPrecision"/>
  <defs>
    <marker id="arr2" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="380" y="42" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">Agent Loop：模型的输出变成它的输入</text>
  <g font-family="sans-serif">
    <rect x="30.5" y="70.5" width="115" height="52" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="88" y="93" text-anchor="middle" font-size="14" fill="#44403c">user 任务</text>
    <text x="88" y="111" text-anchor="middle" font-size="10.5" fill="#a8a29e">你交给它的活</text>
    <rect x="190.5" y="70.5" width="135" height="52" rx="8" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="258" y="93" text-anchor="middle" font-size="14" fill="#7e4630" font-weight="bold">LLM 推理</text>
    <text x="258" y="111" text-anchor="middle" font-size="10.5" fill="#a1705a">看到全部账本</text>
    <rect x="370.5" y="70.5" width="135" height="52" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="438" y="93" text-anchor="middle" font-size="14" fill="#44403c">输出解析</text>
    <text x="438" y="111" text-anchor="middle" font-size="10.5" fill="#a8a29e">你的 loop 代码</text>
    <rect x="550.5" y="70.5" width="140" height="52" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="620" y="93" text-anchor="middle" font-size="14" fill="#44403c">FINAL 答案</text>
    <text x="620" y="111" text-anchor="middle" font-size="10.5" fill="#a8a29e">交回给用户</text>
    <path d="M 146 96 L 189 96" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr2)"/>
    <path d="M 326 96 L 369 96" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr2)"/>
    <path d="M 506 96 L 549 96" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr2)"/>
    <rect x="300.5" y="170.5" width="220" height="48" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="410" y="191" text-anchor="middle" font-size="14" fill="#44403c">你的代码执行工具</text>
    <text x="410" y="209" text-anchor="middle" font-size="10.5" fill="#a8a29e">真算 → 结果拼回账本</text>
    <path d="M 438 123 L 438 169" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr2)"/>
    <text x="447" y="150" font-size="10.5" fill="#a1705a">TOOL_CALL</text>
    <path d="M 299 194 L 258 194 L 258 124" fill="none" stroke="#a8a29e" stroke-width="1" marker-end="url(#arr2)"/>
    <text x="196" y="188" font-size="10.5" fill="#a8a29e">带着工具结果再调一轮</text>
    <text x="380" y="284" text-anchor="middle" font-size="12.5" fill="#78716c">maxSteps 步数上限是保险丝：到数即停——防死循环烧钱</text>
  </g>
</svg>
</div>
</div>

循环还差最后一件小事：保险丝。不加保险丝的 Agent 是烧钱机器——模型卡在两个工具调用之间来回横跳时，烧的是你的真金白银。保险丝只需一行：<code>for (let step = 1; step &lt;= 6; step++)</code>，到数就停、如实报错——这个动作叫 <mark>熔断</mark>。<span class="u-sketch"><strong>二十行的代码也要装保险丝</strong></span>，这是 Agent 和玩具的分界线之一。

<div class="takeaway">Agent = 模型 + 循环 + 上下文账本 + 你执行的工具 + 熔断保险丝——五样东西，加起来不到二十行。</div>

## 动手里程碑 M2：一个会查真实世界的 Agent，就地跑

端点沿用上一篇的配置（⚙ 填过一次全站生效；还没配过就去上一篇任意实验卡配一次）。三个实验层层对照，实验 2 和 3 会真查天气——Open-Meteo 的开放接口，免 key、浏览器可直连：

<div class="lab">
<div class="lab-head">实验 1 · 裸调用的两条天花板</div>
<textarea spellcheck="false">// 实验 1 · 裸调用：口算不可靠 + 不接真实世界
// 观察点 a：算术答案在不在真值 14996 附近；多跑几次看波动
// 观察点 b：它根本不知道「现在」的天气——注意它是不是编得很自信
const a = await llm([{ role: 'user', content: '483 * 27 + 1955 等于多少？只回答最终数字。' }], { temperature: 0 });
console.log('算术：' + a.trim());
const b = await llm([{ role: 'user', content: '北京现在的气温是多少度？只回答数字。' }], { temperature: 0 });
console.log('天气：' + b.trim());</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 2 · Agent + 三工具工具箱：真查天气</div>
<textarea spellcheck="false">// 实验 2 · 同一个问题，装上工具箱——模型决定下一步，你的代码执行工具
// 工具箱 11 行 + 循环核心 15 行；weather 是真实世界数据（Open-Meteo，免 key）
const tools = {
  time: () => new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }),
  calc: (arg) => Function('"use strict"; return (' + arg + ')')(),
  weather: async (city) => {
    const geo = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(city) + '&amp;count=1&amp;language=zh')).json();
    if (!geo.results) return '查不到城市：' + city;
    const g = geo.results[0];
    const w = await (await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + g.latitude + '&amp;longitude=' + g.longitude + '&amp;current=temperature_2m&amp;timezone=auto')).json();
    if (w.error) return '天气接口报错：' + (w.reason || '未知原因') + '（稍后重试）';
    return g.name + ' 现在气温 ' + w.current.temperature_2m + ' °C';
  },
};
const SYSTEM = '你有三个工具。需要时只输出一行（不要输出别的）：\nTOOL_CALL: time\nTOOL_CALL: weather <城市名>\nTOOL_CALL: calc <JS表达式>\n收到「工具结果」后继续；完成任务时只输出一行：\nFINAL: <答案>';
const q = '现在几点了？北京和上海现在哪个热？温差多少度？';
const msgs = [
  { role: 'system', content: SYSTEM },
  { role: 'user', content: q },
];
for (let step = 1; step <= 8; step++) {
  const reply = await llm(msgs, { temperature: 0 });
  console.log('--- step ' + step + '：' + reply.trim().slice(0, 60));
  msgs.push({ role: 'assistant', content: reply });
  const fin = reply.match(/FINAL:\s*(.+)/);
  if (fin) { console.log('✓ 收工：' + fin[1].trim()); break; }
  const call = reply.match(/TOOL_CALL:\s*(\w+)(?:\s+(.+))?/);
  if (!call || !tools[call[1]]) { console.log('⚠ 没按协议出牌，loop 终止'); break; }
  const result = await tools[call[1]]((call[2] ?? '').trim());
  console.log('    你的代码执行 ' + call[1] + ' → ' + result);
  msgs.push({ role: 'user', content: '工具结果：' + result });
}
console.log('上下文账本：' + msgs.length + ' 条消息');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 3 · 熔断与账本膨胀</div>
<textarea spellcheck="false">// 实验 3 · 同一个任务，把步数上限调成 2——多步任务撞上保险丝
// 观察点：MAX=2 时任务必然没做完就被掐断；再看账本怎么一轮轮变厚
const tools = {
  time: () => new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }),
  calc: (arg) => Function('"use strict"; return (' + arg + ')')(),
  weather: async (city) => {
    const geo = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(city) + '&amp;count=1&amp;language=zh')).json();
    if (!geo.results) return '查不到城市：' + city;
    const g = geo.results[0];
    const w = await (await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + g.latitude + '&amp;longitude=' + g.longitude + '&amp;current=temperature_2m&amp;timezone=auto')).json();
    if (w.error) return '天气接口报错：' + (w.reason || '未知原因') + '（稍后重试）';
    return g.name + ' 现在气温 ' + w.current.temperature_2m + ' °C';
  },
};
const SYSTEM = '你有三个工具。需要时只输出一行：\nTOOL_CALL: time\nTOOL_CALL: weather <城市名>\nTOOL_CALL: calc <JS表达式>\n完成任务时只输出一行：\nFINAL: <答案>';
const q = '现在几点了？北京和上海现在哪个热？温差多少度？';
const msgs = [
  { role: 'system', content: SYSTEM },
  { role: 'user', content: q },
];
const MAX = 2;
for (let step = 1; step <= MAX; step++) {
  const reply = await llm(msgs, { temperature: 0 });
  msgs.push({ role: 'assistant', content: reply });
  console.log('step ' + step + ' 账本 ' + msgs.length + ' 条：' + reply.trim().slice(0, 50));
  const fin = reply.match(/FINAL:\s*(.+)/);
  if (fin) { console.log('✓ 收工：' + fin[1].trim()); break; }
  const call = reply.match(/TOOL_CALL:\s*(\w+)(?:\s+(.+))?/);
  if (!call || !tools[call[1]]) { console.log('⚠ 没按协议出牌'); break; }
  const result = await tools[call[1]]((call[2] ?? '').trim());
  console.log('    ' + call[1] + ' → ' + result);
  msgs.push({ role: 'user', content: '工具结果：' + result });
}
if (!msgs[msgs.length - 1].content.includes('FINAL:')) {
  console.log('⚡ 保险丝断了：' + MAX + ' 步内没有 FINAL，任务只完成了一部分');
}</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

这个三十行的<mark>骨架</mark>就是你产品的胚，改三样东西就能换个行业：

- **换 system 里的岗位描述**——它就从算题员变成你的客服、你的研究助理；
- **换 tools 里的工具箱**——把 weather 换成你自家产品的查询接口（<span class="u-sketch">只要它返回字符串，协议和循环都不用动</span>）；
- **换交给它的任务**——就是代码里那个 q 变量，从「几点了哪热」换成你每天真正想托付的那件事。

<span class="u-sketch">后面十篇都在给这个骨架加东西，但这个循环本身不再变了</span>。

三个新手必踩的坑，提前排掉：

- 模型没按协议出牌（TOOL_CALL 拼错、忘写 <mark>FINAL</mark>）——<span class="u-sketch">不是模型坏了，是协议提示不够狠</span>，补一个 few-shot 例子或加上「只准输出以下两种格式之一」会显著好转；
- 偶发抽风就算 temperature=0 也一样——重跑一次，这份「不稳定」本身就是下一篇评测的引子；
- 账本拼错角色（把工具结果 push 成 assistant）——模型会像精神分裂一样自问自答，排查方法就是把每轮的账本完整打出来看。

我自己还踩过一个隐蔽的：判断「模型收工了吗」时扫全账本找 FINAL——结果 system 的协议说明里就写着「FINAL:」这个词，判断永远为真。<span class="u-sketch">**检查只看最后一条 assistant 消息**，账本里其他消息的话都不作数</span>。

### 过站验收（徒手回答）

1. **workflow 和 agent 的区别**一句话？（谁决定流程）
2. 模型「调用」了工具，**真正执行的是谁**？这个设计为什么是护栏的种子？
3. 上下文账本里有哪些角色的消息？**忘 push 哪条**模型会失忆？
4. **maxSteps 怎么权衡**——太小截断正常任务，太大火烧钱？实验 2 那个任务用了几步工具、收工时账本几条？

## 炼丹炉：开放问题与下一步

- **loop 对了几题怎么量**？靠目测的时代该结束了——这是 M3（评测）的引子。
- **工具给几个合适**？<span class="u-sketch">工具越多模型越选不准</span>——「菜单设计」会在 M5（工具）展开。
- **账本只增不减，撞墙前怎么办**？压缩、裁剪、外置记忆是 M4（RAG）与 M6（记忆）的主线。

### 行动清单

- 跑通三个实验，对照实验 1 的两条天花板：工具分别解掉了哪一个；
- 把 tools 里的 weather 换成你工作里真实的一个查询（公司内部接口、你的记账数据都行），只改工具箱、不动循环，看协议是否还稳；
- 同一个任务跑 5 次，把 FINAL 的对错记下来——进 M3 时，这就是你的第一批评测数据。

## 出处与延伸

<div class="ref-list">

- Anthropic — *Building Effective Agents*（2024）· [anthropic.com](https://www.anthropic.com/research/building-effective-agents) —「workflow 按预定义代码路径编排，agent 由模型动态决定过程」的定义源

</div>
