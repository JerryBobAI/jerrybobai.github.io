---
title: AI 工程师的炼丹之路（五）：给模型设计工具
pubDate: 2026-12-10T09:05:00
figure: cabinet
cover: /covers/blog-ai-road-05.jpg
tags: [炼丹之路, AI 工程, LLM, Agent, 工具设计]
summary: 炼丹第五课：工具不是 API 文档的搬运工。菜单、回传、描述三个杠杆实测「工具越多越好」的直觉错在哪——顺带看清 MCP 代码执行省 98.7% token 的适用边界。
seoDescription: 工具越多越好？菜单、回传、描述三个杠杆实测翻车现场——顺带看清 MCP 代码执行省 98.7% token 的真实边界。
---

<!-- 开篇：炼丹叙事 -->

02 埋了一个问题：工具给几个合适？当时没展开，因为答案不在循环里，在菜单设计上——这一篇还这笔账。

先讲我翻过的车。给客服 Agent 接公司系统那次，我的直觉是「暴露的 API 越全，它能力越强」，于是把后端二十来个端点原样包了一层工具，全塞给它。结果：它经常选错工具——光「查订单」就有 <code>list_orders</code>、<code>query_orders</code>、<code>get_order_detail</code> 三个入口（不同同事不同时期加的，功能大半重叠），它时不时挑个不顺手的再重试，一个简单查询绕三四步才到位，token 烧掉以前的三倍。烧钱还算小事——最糟的是它开始用错工具编答案，一本正经。我当时以为模型不行，后来才想明白：<span class="u-sketch"><strong>问题不在模型，在菜单</strong></span>。<span class="u-sketch">「工具箱越大越好」，是工具设计里流传最广的错觉。</span>

## 理论地图：工具是契约，不是搬运

先正名。02 讲过执行权：模型只输出文本，你的代码负责执行。顺着这个视角看，<strong>工具就是你的系统暴露给模型的那层界面</strong>——它不是 API 文档的搬运工。Anthropic 有个说法我很喜欢：<span class="u-sketch"><strong>工具是确定性系统与非确定性 Agent 之间的契约</strong></span>。你的 API 本来是给开发者写的：开发者会读文档、试调用、看报错、换姿势重试——有耐心、有判断力。模型也是「用户」，但它是非确定性的：同一句话今天这么理解明天那么理解，还会自信满满地填错参数。<mark>契约怎么定，模型的表现就怎么长</mark>。

这份<mark>契约</mark>有三处要亲手设计：菜单（给几个工具）、回传（工具返回什么话）、描述（说明书怎么写）。三个实验各测一个。

### 菜单：不建哪些，和建哪些同样重要

「工具越多能力越强」错在两个账没算：

- **token 账**：每个工具的定义都进 system，都吃上下文——20 个工具的菜单，还没干活先烧掉一片；
- **<mark>注意力账</mark>**：候选越多，选择越难。名字相近的工具（<code>query_orders</code> / <code>get_order</code> / <code>search_orders</code>）在模型眼里几乎没有区别，选错、试错、来回横跳都从这里来。

Anthropic 给过一个典型案例：日历助手要「创建事件、发邀请、订会议室」，后端是三个端点——直接包成三个工具，模型就得连着做三次正确的选择；<span class="hl-data">合并成一个 <code>schedule_event</code>，一次调用办完三件事，出错面直接缩到三分之一</span>。合并的对象是<strong>总是连在一起用的高价值工作流</strong>，而不是把所有端点揉成一坨。判据一句话：<mark>每个工具都该对应一个模型真能接到的任务</mark>，有疑虑的工具别上架。

菜单长了还要划界。<span class="u-sketch">Asana 的做法是给工具名加统一前缀（<code>asana_search</code>、<code>asana_update</code>）——模型按任务域缩小扫描范围，多个服务的工具混装在一个工具箱里也不串味。</span>

### 回传：高信号进账本，低信号是幻觉温床

<span class="u-sketch">工具结果会拼进 02 说的上下文账本——回传什么，模型就只能基于什么思考。</span><span class="u-sketch"><strong>低信号回传迫使模型猜，猜就是幻觉的温床</strong></span>。Anthropic 的实测案例：把返回值里的 uuid 换成自然语言名字（用户真名），幻觉率显著下降——模型拿到 <code>u_8f3a91c2</code> 这种字段，只能靠脑补，拿到「张三」就不用猜。同一份数据，两种回传，差别一眼见底：

| 低信号回传（raw） | 高信号回传（friendly） |
|---|---|
| 标识：<code>uid: u_8f3a91c2</code> | 标识：张三 |
| 状态：<code>status: st_x7</code> | 状态：已发货，预计 12 月 11 日送达 |
| 金额：<code>amount_cents: 15990</code> | 金额：159.90 元（分转元都替模型算好） |
| 时间：<code>2026-12-08T14:23:00Z</code> | 时间：12 月 8 日 14:23 下单 |

补一个真实观察（你跑实验 2 会亲眼看到）：低信号的失败姿势因模型而异——<span class="u-sketch"><strong>弱模型猜（编个状态、金额换算错），强模型弃权（「该状态代码无法解读，建议转人工」）</strong></span>。弃权看似诚实，代价没有消失，只是从「错误答案」变成了「把成本推给人工」——<span class="hl-data">低信号的账，两种模型两种付法，账单都寄到你这里</span>。

两个补充设计：<strong>格式参数</strong>——给工具加个 <code>response_format: concise / detailed</code>，让模型按需点单，要概要时别扛全量；<strong>截断</strong>——大结果分页、过滤、设上限（Claude Code 默认 25,000 token 封顶），别让一次查询把账本撑爆。报错也一样：<span class="u-sketch">报错信息是给模型的提示词</span>——<span class="hl-data">「订单号格式应为 O-加四位数字，请向用户确认后重试」比「Error 422」有用得多</span>，前者模型知道下一步干什么。

### 描述：最高杠杆的 prompt engineering

<span class="u-sketch">每个工具都要一份说明书：它干什么、什么时候用、参数什么格式、返回什么、什么时候<strong>不该</strong>用。</span>Anthropic 的比喻很准：<span class="u-sketch"><strong>像给新同事写交接文档</strong></span>——新同事聪明但不了解你的业务，你会怎么写，就怎么写。

为什么说是「最高杠杆」？两个理由：其一，<span class="u-sketch">描述直接决定模型选不选这个工具、参数怎么填</span>——它的作用面聚焦在相关任务上，比改 system 划算；其二，<span class="hl-data">改描述不用改代码、不用重新部署，迭代成本几乎为零</span>——有官方案例：某个 SWE-bench 上的最高分 agent，主要工作就是反复打磨工具描述；还有一个 web 搜索工具，query 参数的描述没写清楚，模型自作主张往查询里加「2025」，反而搜不到最新内容——把描述改对，行为立刻修复。工具设计的迭代频率应该远高于代码。

### 结构化输出：把自由发挥的空间收走

02 的<mark>单行协议</mark>（<code>TOOL_CALL: weather 北京</code>）有个隐藏极限：单参数够用，参数一多就扯不清——「查从上海到北京的物流」，哪个是起点哪个是终点？生产上的答案是<strong>结构化参数</strong>：模型按 JSON schema 填空，每个参数有名、有姓、有类型，<mark>结构化就是不给自由发挥的空间</mark>。最终答案同理：03 的「只输出一个词」是手工版的结构化约束，产品里用输出 schema 让下游程序直接消费，不用正则抠。本篇实验为了兼容所有端点、也让协议看得见摸得着，继续用单行版——但你要知道，生产 SDK 的工具参数本来就是 schema 强约束的。

### MCP 视角：工具箱大到一定规模，换个形态

<mark>MCP</mark>（Model Context Protocol）是连接 Agent 与外部系统的开放标准——你可以把它理解成工具的 USB-C。它本身不改变上面三条契约，但把一个工程问题摆上了台面：<span class="u-sketch"><strong>工具箱大到一定程度，两个 token 陷阱会同时爆</strong></span>。

- **陷阱一：定义撑爆上下文。** <span class="hl-data">几千个工具的 MCP server，光菜单就要吃掉几十万 token</span>——还没开始干活，账本先满了；
- **陷阱二：中间结果全是过路费。** Agent 读一个大文件、转写两小时会议录音，中间内容先全量进账本、再全量进模型回复——同一批内容过两遍。Anthropic 给的账：<span class="hl-data">一个转写摘要任务，直接调工具烧 15 万 token，代码执行只要 2 千——省 98.7%</span>。

解法是让 MCP server 把工具呈现为一份代码 API（文件树 + 类型定义），Agent 写代码把它们串起来执行——<span class="u-sketch">中间结果活在变量里，不进账本</span>。附带四个收益：定义按需加载（渐进披露）、结果可以在代码里先筛再回传、敏感数据可以先脱敏、常用脚本可以沉淀成技能。但别被 98.7% 冲昏头：<mark>它是「数千工具」场景的成绩</mark>——你只有一二十个工具时，直接 tool call 更简单更稳，硬上代码沙箱是负资产。

最后兑现 04 的欠条：检索阶梯的进阶形态（embedding 语义检索、rerank、双路融合），落到工程上就是<span class="u-sketch"><strong>把更好的检索做成一个更好的工具</strong></span>。这里藏着契约稳定的好处：工具接口不变（<code>search(query) → top-k 条</code>），内部从 bigram 换成 BM25 再换 embedding，Agent 完全无感——<span class="u-sketch">菜单、描述、回传一个字都不用改</span>。embedding 怎么选型、向量库怎么搭，是 M6（记忆）的地基，到那篇展开。

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 310" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="一次工具调用的解剖：模型读菜单和描述，选工具填参数，你的代码执行，高信号结果回传进账本，模型继续；三个设计杠杆标注在对应环节上">
  <rect width="760" height="310" fill="#faf9f6" rx="10" shape-rendering="geometricPrecision"/>
  <defs>
    <marker id="arr5" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="380" y="40" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">一次工具调用的解剖：契约在哪几处起作用</text>
  <g font-family="sans-serif">
    <rect x="30.5" y="70.5" width="150" height="58" rx="8" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="105" y="95" text-anchor="middle" font-size="14" fill="#7e4630" font-weight="bold">工具箱</text>
    <text x="105" y="114" text-anchor="middle" font-size="10.5" fill="#a1705a">菜单 + 描述</text>
    <rect x="230.5" y="70.5" width="150" height="58" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="305" y="95" text-anchor="middle" font-size="14" fill="#44403c">模型选型填参</text>
    <text x="305" y="114" text-anchor="middle" font-size="10.5" fill="#a8a29e">非确定性的一方</text>
    <rect x="430.5" y="70.5" width="140" height="58" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="500" y="95" text-anchor="middle" font-size="14" fill="#44403c">你的代码执行</text>
    <text x="500" y="114" text-anchor="middle" font-size="10.5" fill="#a8a29e">确定性的一方</text>
    <rect x="610.5" y="70.5" width="120" height="58" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="670" y="95" text-anchor="middle" font-size="14" fill="#44403c">结果回传</text>
    <text x="670" y="114" text-anchor="middle" font-size="10.5" fill="#a8a29e">拼回账本</text>
    <path d="M 181 99 L 229 99" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr5)"/>
    <path d="M 381 99 L 429 99" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr5)"/>
    <path d="M 571 99 L 609 99" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr5)"/>
    <path d="M 670 129 L 670 168 L 305 168 L 305 129" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="3 3" marker-end="url(#arr5)"/>
    <text x="487" y="162" text-anchor="middle" font-size="10.5" fill="#a8a29e">看到结果，继续下一步（02 的 loop）</text>
    <rect x="30.5" y="200.5" width="205" height="82" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="46" y="222" font-size="13" fill="#7e4630" font-weight="bold">杠杆一 · 菜单</text>
    <text x="46" y="242" font-size="11" fill="#57534e">合并高价值工作流</text>
    <text x="46" y="260" font-size="11" fill="#57534e">前缀划界，宁缺毋滥</text>
    <text x="46" y="274" font-size="11" fill="#a8a29e">实验 1 实测</text>
    <rect x="277.5" y="200.5" width="205" height="82" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="293" y="222" font-size="13" fill="#7e4630" font-weight="bold">杠杆二 · 描述</text>
    <text x="293" y="242" font-size="11" fill="#57534e">像给新同事写交接文档</text>
    <text x="293" y="260" font-size="11" fill="#57534e">最高杠杆的 prompt 工程</text>
    <text x="293" y="274" font-size="11" fill="#a8a29e">实验 3 实测</text>
    <rect x="524.5" y="200.5" width="206" height="82" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="540" y="222" font-size="13" fill="#7e4630" font-weight="bold">杠杆三 · 回传</text>
    <text x="540" y="242" font-size="11" fill="#57534e">高信号进账本</text>
    <text x="540" y="260" font-size="11" fill="#57534e">报错写成下一步建议</text>
    <text x="540" y="274" font-size="11" fill="#a8a29e">实验 2 实测</text>
  </g>
</svg>
</div>
</div>

<div class="takeaway">工具是确定性系统与非确定性 Agent 之间的契约——菜单宁缺毋滥、描述写成交接文档、回传只给高信号。工具越多越好是错觉，契约越清晰模型越稳。</div>

## 动手里程碑 M5：三个杠杆，各测一个

端点沿用前几篇的配置（⚙ 填过一次全站生效）。三个实验共用一个电商客服场景、一套 mock 数据——不用真查外部接口，翻车点全在工具设计本身。每个实验都是「对照组 × 实验组」：同一个人（模型）、同一批任务，<span class="u-sketch">只动菜单、回传、描述三者之一，看表现差多少</span>。

<div class="lab">
<div class="lab-head">实验 1 · 菜单大小对照：工具越多越好吗？</div>
<textarea spellcheck="false">// 实验 1 · 同一批任务，小菜单（4 工具）vs 大菜单（14 工具，含 10 个干扰项）
// 观察点 a：首步选对几个？大菜单会不会先摸错工具？
// 观察点 b：两份 system 的长度差——菜单本身就是 token 账
const ORDERS = { 'O-1001': { status: '运输中，预计明天送达' }, 'O-1002': { refund: '已到账，3 个工作日内原路退回' } };
const mini = {
  logistics: (id) => '订单 ' + id + ' 物流：' + ((ORDERS[id] && ORDERS[id].status) || '查无此单'),
  refund_status: (id) => '订单 ' + id + ' 退款：' + ((ORDERS[id] && ORDERS[id].refund) || '未申请退款'),
  stock: (sku) => '商品 ' + sku + ' 库存：' + (sku.includes('XL') ? 3 : 12) + ' 件',
  order_detail: (id) => '订单 ' + id + ' 明细：1 件商品，159.90 元',
};
const noise = {
  query_orders: () => '（演示环境未开通）', get_order: () => '（演示环境未开通）',
  search_orders: () => '（演示环境未开通）', order_info: () => '（演示环境未开通）',
  send_sms: () => '（演示环境未开通）', query_weather: () => '（演示环境未开通）',
  create_ticket: () => '（演示环境未开通）', list_coupons: () => '（演示环境未开通）',
  price_compare: () => '（演示环境未开通）', user_profile: () => '（演示环境未开通）',
};
const TASKS = [
  { q: '订单 O-1001 到哪了？', key: 'logistics' },
  { q: 'O-1002 的退款到账了吗？', key: 'refund_status' },
  { q: 'XL 码的库存还有几件？', key: 'stock' },
];
const run = async (name, box) => {
  const names = Object.keys(box);
  const sys = '你是电商客服。可用工具：\n' + names.map(n => 'TOOL_CALL: ' + n + ' <参数>').join('\n') + '\n需要时只输出一行 TOOL_CALL，收到工具结果后继续；完成任务输出一行 FINAL: <答案>';
  let right = 0, wasted = 0;
  for (const t of TASKS) {
    const msgs = [{ role: 'system', content: sys }, { role: 'user', content: t.q }];
    let first = true; // 只给每个任务的第一次调用记「选对」
    for (let step = 1; step <= 6; step++) {
      const r = await llm(msgs, { temperature: 0 });
      msgs.push({ role: 'assistant', content: r });
      if (/FINAL:/.test(r)) break;
      const call = r.match(/TOOL_CALL:\s*(\w+)(?:\s+(.+))?/);
      if (!call || !box[call[1]]) { console.log('  ⚠ 没按协议出牌'); break; }
      if (call[1] === t.key) { if (first) right++; }
      else { wasted++; if (first) console.log('  ✗ 首步摸错：调了 ' + call[1] + '（该用 ' + t.key + '）'); }
      first = false;
      const out = await box[call[1]]((call[2] || '').trim());
      msgs.push({ role: 'user', content: '工具结果：' + out });
    }
  }
  console.log(name + '（' + names.length + ' 个工具，system ' + sys.length + ' 字）：首步选对 ' + right + '/3，试错 ' + wasted + ' 次');
};
await run('小菜单', mini);
await run('大菜单', Object.assign({}, mini, noise));</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 2 · 回传对照：raw JSON vs 高信号人话</div>
<textarea spellcheck="false">// 实验 2 · 同一份订单数据，两种回传——低信号是幻觉温床
// 真值：订单 O-1001，状态已发货，金额 159.90 元
// 观察点 a：raw 版的金额对吗？（15990 分，模型会不会报成 1599 元）
// 观察点 b：st_x7 是私有状态码，谁也猜不对——它是念出来、还是编一个？
const RAW_ORDER = { order_id: 'O-1001', uid: 'u_8f3a91c2', status: 'st_x7', amount_cents: 15990, ts: '2026-12-08T14:23:00Z' };
const run = async (result) => {
  const msgs = [
    { role: 'system', content: '你是电商客服。需要查询订单时只输出一行（不要输出别的）：\nTOOL_CALL: query_order <订单号>\n收到工具结果后作答；完成任务时只输出一行：FINAL: <给用户的话>' },
    { role: 'user', content: '帮我看看订单 O-1001 现在什么情况？' },
  ];
  for (let step = 1; step <= 4; step++) {
    const r = await llm(msgs, { temperature: 0 });
    msgs.push({ role: 'assistant', content: r });
    const fin = r.match(/FINAL:\s*([\s\S]+)/);
    if (fin) return fin[1].trim();
    const call = r.match(/TOOL_CALL:\s*(\w+)(?:\s+(.+))?/);
    if (!call) return '（没按协议出牌：' + r.trim().replace(/\s+/g, ' ').slice(0, 40) + '）';
    msgs.push({ role: 'user', content: '工具结果：' + (call[1] === 'query_order' ? result : '未知工具') });
  }
  return '（步数耗尽）';
};
const raw = await run(JSON.stringify(RAW_ORDER));
console.log('raw 版回答：' + raw.replace(/\*\*/g, '').slice(0, 90));
if (raw.indexOf('没按协议') >= 0) {
  console.log('raw 判分：⚠ 协议没咬住，没走到判分（跟低信号无关——先检查工具描述够不够狠）');
} else {
  const rawOk = raw.includes('已发货') && !raw.includes('1599 元') && !raw.includes('15990');
  if (rawOk) {
    console.log('raw 判分：✓ 全对（它蒙对了——私有状态码都能蒙对，运气而已）');
  } else if (/转人工|无法|解不了|不知道/.test(raw)) {
    console.log('raw 判分：✗ 弃权型翻车：模型没猜（算诚实），但用户没拿到状态——低信号的另一种代价：成本推给了人工');
  } else {
    console.log('raw 判分：✗ 编造型翻车：状态或金额错——低信号迫使模型猜，猜是幻觉温床');
  }
}
const friendly = await run('订单 O-1001（张三）：已发货，金额 159.90 元，12 月 8 日 14:23 下单，预计 12 月 11 日送达');
console.log('friendly 版回答：' + friendly.replace(/\*\*/g, '').slice(0, 90));
if (friendly.indexOf('没按协议') >= 0) {
  console.log('friendly 判分：⚠ 协议没咬住，没走到判分');
} else {
  const ok = friendly.includes('已发货') && friendly.includes('159.9');
  console.log('friendly 判分：' + (ok ? '✓ 状态与金额都对' : '✗ 出问题了——高信号回传不该翻车，回头检查'));
}</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 3 · 描述对照：一行糙描述 vs 交接文档式描述</div>
<textarea spellcheck="false">// 实验 3 · 任务埋了坑：用户给的是「1001」，库里只有带前缀的 O-1001
// 真模型的通识会自己反问，反问救不了格式——格式约束只存在于描述里
// 观察点 a：糙描述版会不会拿「1001」原样硬查（查不到再撞一步）？
// 观察点 b：好描述版会不会一步到位查 O-1001？
const DATA = ['O-1001', 'O-1002', 'O-1003', 'O-1004'];
const run = async (desc) => {
  const msgs = [
    { role: 'system', content: '你是电商客服。需要查询订单时只输出一行（不要输出别的）：\nTOOL_CALL: order_query <参数>\n' + desc + '\n收到工具结果后继续；完成任务时只输出一行：FINAL: <给用户的话>' },
    { role: 'user', content: '帮我查下订单 1001 到哪了' },
  ];
  const tried = [];
  for (let step = 1; step <= 4; step++) {
    const r = await llm(msgs, { temperature: 0 });
    msgs.push({ role: 'assistant', content: r });
    const fin = r.match(/FINAL:\s*([\s\S]+)/);
    if (fin) return { answer: fin[1].trim(), tried };
    const call = r.match(/TOOL_CALL:\s*(\w+)(?:\s+([\s\S]+))?/);
    if (!call || call[1] !== 'order_query') return { answer: '（没按协议出牌：' + r.trim().replace(/\s+/g, ' ').slice(0, 40) + '）', tried };
    const arg = (call[2] || '').trim();
    tried.push(arg);
    const hit = DATA.filter(id => arg.indexOf(id) >= 0);
    msgs.push({ role: 'user', content: '工具结果：' + (hit.length ? '订单 ' + hit[0] + '：运输中，预计明天送达' : '查不到。订单号格式为 O- 加四位数字，如 O-1001') });
  }
  return { answer: '（步数耗尽）', tried };
};
const rough = await run('');
console.log('糙描述·塞进参数的东西：「' + (rough.tried.join('」→「') || '（没调用') + '」');
console.log('糙描述·最终：' + rough.answer.replace(/\*\*/g, '').slice(0, 80));
const nice = await run('参数 order_id 格式为 O- 加四位数字（如 O-1001）。用户给的订单号缺 O- 前缀时，先补全格式再查，不要拿残缺的号硬查。');
console.log('好描述·塞进参数的东西：「' + (nice.tried.join('」→「') || '（没调用') + '」');
console.log('好描述·最终：' + nice.answer.replace(/\*\*/g, '').slice(0, 80));
const roughMissed = rough.tried.length > 0 && rough.tried[0].indexOf('O-') !== 0;
const niceHit = nice.tried.length > 0 && nice.tried[0].indexOf('O-1001') >= 0;
console.log('对照判分：' + (roughMissed && niceHit ? '✓ 好描述一步到位；糙描述拿残缺号硬查——多烧的那步就是契约的价格' : '— 行为有偏差，对照两边塞的参数和最终答案'));</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

三个实验的共同读法：<span class="u-sketch"><strong>别只看模型翻不翻车，看翻车的位置</strong></span>——实验 1 错在「选」，实验 2 错在「猜」（猜不动就弃权转人工），实验 3 错在「填」。<span class="u-sketch">三种错都怪不到模型头上：菜单乱、回传糊、描述缺，契约三处全在设计者手里。</span>

四个新手必踩的坑，提前排掉：

- **照抄 API 端点当工具**——后端十个端点就包十个工具，模型面对的是菜单不是架构图；按「模型真能接到的任务」重新组织，<mark>不建哪些和建哪些同样重要</mark>；
- **返回值原样透传数据库字段**——uuid、ISO 时间戳、状态码、分转元的金额全塞过去，低信号迫使模型猜；<span class="u-sketch">进账本之前先把信号提纯</span>；
- **工具描述一行完事**——「查询订单」四个字的描述，模型既不知道什么时候该用、也不知道参数什么格式；描述是给模型的交接文档，是最高杠杆的 prompt engineering；
- **报错只回堆栈**——「Error 422: validation failed」模型只会原样转述给用户；报错要写成下一步指令：「订单号格式应为 O-加四位数字，请向用户确认后重试」。

### 过站验收（徒手回答）

1. 「工具是确定性系统与非确定性 Agent 之间的契约」——这句话提醒设计者什么？（你的「用户」不再有耐心和判断力，容错要靠契约兜）
2. **菜单设计的两条原则**是什么？（合并高价值工作流；每个工具对应模型真能接到的任务——不建哪些同样重要）
3. 为什么把 **uuid 换成人名**能降幻觉？（低信号迫使模型猜，猜是幻觉温床；报错同理要给可执行的下一步）
4. 什么情况下才值得上 **MCP 代码执行**？（工具多到定义撑爆上下文、中间结果大——数千工具场景；一二十个工具直接 tool call 更简单）

## 炼丹炉：开放问题与下一步

- **契约稳了，谁来迭代工具**？Anthropic 的做法是原型→评测→让 Agent 自己改描述再测——工具设计本身也能被评测管起来（03 的尺子原样适用）。让 Agent 修改自己的工具箱，这已经是「元工具」的影子，自我修改的边界在 M7（护栏）划。
- **回传省的每个 token，都在给 02 的账本减负**——<span class="u-sketch">高信号回传是账本瘦身的第一刀</span>。但账本只增不减的根本问题还在：哪些消息可以摘要掉、哪些必须原样保留，是 M6（记忆）的主线（04 炼丹炉也留着这笔账）。
- **工具权限怎么管**？02 说过执行权在你代码手里——那查库存可以给，退款必须人工过一道。哪些工具直通、哪些要确认，是 M7（护栏）的正题。

### 行动清单

- 打开你产品的后端 API 文档，圈出「总是连在一起用」的端点——它们是合并成高价值工作流工具的候选；
- 检查你现有工具的返回值：把 uuid 换成人话、把状态码翻译成中文、把报错改成下一步建议——三处改完跑一遍 03 的评测集，看分数动不动；
- 给你最常用的那个工具重写描述：干什么、什么时候用、参数格式、什么时候不该用——四问齐了才算交接文档。

## 出处与延伸

<div class="ref-list">

- Anthropic — *Writing effective tools for agents* · [anthropic.com](https://www.anthropic.com/engineering/writing-tools-for-agents) — 工具五原则（精选合并/命名空间/高信号回传/token 效率/描述即杠杆）与「原型→评测→Agent 改工具」闭环的原始出处
- Anthropic — *Code execution with MCP* · [anthropic.com](https://www.anthropic.com/engineering/code-execution-with-mcp) — 两个 token 陷阱与代码执行省 98.7% 的账，MCP 协议视角的原始出处

</div>
