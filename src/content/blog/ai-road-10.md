---
title: AI 工程师的炼丹之路（十）：让手机也能使唤它
pubDate: 2026-12-11T10:10:00
figure: phone
cover: /covers/blog-ai-road-10.jpg
tags: [炼丹之路, AI 工程, LLM, Agent, 多端接入]
summary: 炼丹第十课：brain-hands 分离——端只是手，通道归一成事件，鉴权授权两层，凭据不进端，通知分型防狼来了；实测「Markdown 指令不是授权」「session 持久≠handler 可用」。手机上也能使唤它，机器成型——还剩开口说话与上岗复盘两站。
seoDescription: 手机也能使唤你的 Agent？brain-hands 分离、通道归一成事件、凭据不进端——实测「Markdown 指令不是授权」。
---

<!-- 开篇：炼丹叙事 -->

09 之后夜班跑稳了，我飘出新高度：人不在电脑前，也要能使唤它。第一次在微信里发「帮我查下退款」，它把<strong>所有人的</strong>退款明细发了回来——那条通道压根没鉴权，谁发消息都算我。第二件事：我合上笔记本去吃午饭，它正好在等我本地的工具结果；回来一看，它还卡在那儿——云端的 session 活着，本地的处理程序早就死了。第三件事：我把告警、审批、日报全推到手机，第三天开始见推送就划，直到错过一条真审批。三件事，没有一件是模型能力：第一件是入口没鉴权，第二件是断链没看住，第三件是通知没分型。这一篇讲怎么把 Agent 接到手机上——<span class="u-sketch"><strong>手机上也能使唤它，这台机器就算成型了；后面还有两站收尾：教它开口说话（M11），和上岗一周的复盘（M12）</strong></span>。

## 理论地图：多端不是多份代码，是多双手

### 先破一个错觉：端只是手

「多端接入」听上去要为每个端写一整套逻辑。Anthropic 讲 Managed Agents 架构的文章给了另一个视角（出处见文末）：把 Agent 拆成大脑（模型推理）与双手（工具执行），<mark>大脑只认一个通用接口——execute(name, input) → 结果</mark>，至于这双手是容器、手机还是别的什么，大脑不关心。手机、微信群、webhook、命令行，全都是手的延伸：接一个新端，不是重写一个 Agent，是给同一个大脑多接一只手。Anthropic 自家的 workshop 里，学员实际写的核心代码只有 38 行——这个数字的正确读法是<mark>缺口</mark>而非成品：接端的代码确实小，难的是背后的可靠运营（重连、去重、超时、幂等——08 和 09 的全部功课在这里等着）。

### 入口收口：所有通道归一成事件

多端最诱惑的写法是通道直连：微信消息直接调 Agent，webhook 直接调 Agent——每个通道各一份处理逻辑，同一件事三种回答，出了事无从追溯。解法是 08 的老原则在多端的延伸：<mark>所有通道只做翻译，不做决策</mark>。微信、webhook、邮件各配一个薄适配器，把各自的 message 转写成统一的事件格式，落进同一张 inbox 表，交给同一个 worker——通道适配器薄到只干「翻译」，鉴权、去重、分发全是 inbox 之后的旧规矩。还有一件 workshop 里点破的小事：Agent 发出的工具请求和你回填的结果，<strong>必须靠原事件 ID 关联</strong>——本地记了日志不等于结果喂回了 Agent；回环没带上 ID，Agent 就永远在等一条永远不会来的消息。

### 鉴权：暴露面随端数扩大

开篇第一翻车的根源：通道直连且无鉴权，等于把「以我的身份行事」的权限开放给了所有能碰到这个入口的人。鉴权与授权是两层：<strong>鉴权回答你是谁</strong>（token、签名、白名单），<strong>授权回答你能让它干什么</strong>（07 的权限三层在多端的复用：直通/确认/拒绝）。workshop 对账文点破了一句值得刻在门口的话：<mark>Markdown 指令不是授权机制</mark>——提示词里写「不要回滚」挡不住它真回滚，沟通性指令造不出权限边界，控制必须落在应用与工具层。多端场景还要再切一刀：<strong>调查与变更分开授权</strong>——手机上的「同意」按钮给的是哪一档？查状态给直通，改配置给确认，退款部署给拒绝（转人工）。最后是凭据：<span class="u-sketch"><strong>凭据不进端</strong></span>——手机会丢、笔记本会合上，凭据不能跟着端走；端只拿通知，凭据住服务端的保管库，端要动手时由代理按会话凭证取用转发。

### 断链：session 持久 ≠ 处理程序可用

workshop 里最反直觉的教学点：云端的 session 持久化与服务端的续跑，和你本地的处理程序还活着，是<strong>两个独立属性</strong>——官方原话级结论是 <mark>session 持久性 ≠ 工具服务可用性</mark>。合上笔记本，Agent 卡在等一条永远不会来的工具结果；你回来以为它挂了，乱开一个新 session 重跑——重复工作、重复花钱，而回看历史会发现<strong>上一个其实回来了</strong>。正确姿势三步：保留 session 标识符、先检查事件再决定开不开新的、区分运行时状态。多端的每一只手都有自己的生命周期：手机会锁屏、脚本会退出、服务会重启——断链不是事故，是常态，架构要按常态设计（08 的崩溃恢复在这里照旧管用：换班三件套，给每一只手配一份）。

### 通知：它找你的方向也要收口

入口收口了，出口也要收口。09 炼丹炉问的「审批卡片推到哪」，答案是一个双向模型：<strong>入口是你找它，出口是它找你</strong>。deferred tool call 的审批闭环在多端落地：Agent 要做高危动作 → 发审批请求（带原事件 ID）→ 暂停等批复 → 你的「同意/拒绝」作为新事件回来续上——08 的 deferred tool call 走完最后一公里。但通知本身也会翻车：告警、审批、日报全推到一个入口，第三天你就见推送就划——08 的输出克制在通知侧的镜像：<mark>通知要分型</mark>。紧急的走电话级（打断），审批的走卡片级（等交互），日报的走沉默级（攒着等你来读）——狼来了的不是推送太多，是所有推送长同一张脸。

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 310" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="多端接入拓扑解剖图：左侧三路入口（微信/webhook/邮件）各过一道薄适配器只做翻译和鉴权，归一成事件落 inbox 表交给唯一 worker 大脑；右侧出口是通知分型三档——紧急电话级、审批卡片级、日报沉默级；回环箭头带原事件 ID；底部一行：凭据住服务端保管库，端丢了换一个凭据不动">
<defs>
<marker id="arwA" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#c26d4f"/></marker>
<marker id="arwgA" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#a8a29e"/></marker>
</defs>
<rect x="0.5" y="0.5" width="759" height="309" rx="10" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<rect x="22" y="46" width="150" height="188" rx="10" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="36" y="70" font-size="13" fill="#44403c" font-weight="bold">入口（你找它）</text>
<rect x="36" y="82" width="122" height="24" rx="4" fill="#f5f5f4"/><text x="46" y="98" font-size="11" fill="#78716c">微信 · webhook</text>
<rect x="36" y="114" width="122" height="24" rx="4" fill="#f5f5f4"/><text x="46" y="130" font-size="11" fill="#78716c">邮件 · 定时器</text>
<rect x="36" y="152" width="122" height="58" rx="6" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="46" y="172" font-size="11" fill="#7e4630" font-weight="bold">薄适配器</text>
<text x="46" y="190" font-size="10" fill="#7e4630">只翻译+鉴权 · 不决策</text>
<text x="36" y="228" font-size="10" fill="#a8a29e">统一事件格式落表</text>
<rect x="300" y="46" width="180" height="188" rx="10" fill="#ffffff" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="314" y="70" font-size="13" fill="#7e4630" font-weight="bold">大脑（同一个）</text>
<rect x="314" y="82" width="152" height="24" rx="4" fill="#f5f5f4"/><text x="324" y="98" font-size="11" fill="#78716c">inbox 表 · 唯一 worker</text>
<rect x="314" y="114" width="152" height="24" rx="4" fill="#f5f5f4"/><text x="324" y="130" font-size="11" fill="#78716c">08 的铁律照旧管用</text>
<rect x="314" y="146" width="152" height="24" rx="4" fill="#f5f5f4"/><text x="324" y="162" font-size="11" fill="#78716c">高危动作 → 审批请求</text>
<rect x="314" y="178" width="152" height="24" rx="4" fill="#f5f5f4"/><text x="324" y="194" font-size="11" fill="#78716c">暂停等批复（deferred）</text>
<text x="314" y="226" font-size="10" fill="#a8a29e">端是手 · execute 接口通吃</text>
<rect x="608" y="46" width="130" height="188" rx="10" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="620" y="70" font-size="13" fill="#44403c" font-weight="bold">出口（它找你）</text>
<rect x="620" y="82" width="106" height="40" rx="4" fill="#fdf2f0" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="630" y="98" font-size="11" fill="#7e4630" font-weight="bold">电话级 · 打断</text>
<text x="630" y="113" font-size="9" fill="#a8a29e">数据源挂了</text>
<rect x="620" y="130" width="106" height="40" rx="4" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="630" y="146" font-size="11" fill="#7e4630" font-weight="bold">卡片级 · 等交互</text>
<text x="630" y="161" font-size="9" fill="#a8a29e">退款审批</text>
<rect x="620" y="178" width="106" height="40" rx="4" fill="#f5f5f4"/><text x="630" y="194" font-size="11" fill="#78716c">沉默级 · 攒着读</text>
<text x="630" y="209" font-size="9" fill="#a8a29e">日报</text>
<line x1="172" y1="140" x2="294" y2="140" stroke="#c26d4f" stroke-width="1" marker-end="url(#arwA)"/>
<text x="176" y="132" font-size="10" fill="#a8a29e">落 inbox</text>
<line x1="480" y1="140" x2="602" y2="140" stroke="#c26d4f" stroke-width="1" marker-end="url(#arwA)"/>
<text x="486" y="132" font-size="10" fill="#a8a29e">通知分型</text>
<path d="M 673 234 L 673 248 L 404 248" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="4 3" marker-end="url(#arwgA)"/>
<text x="430" y="243" font-size="10" fill="#78716c">批复作为新事件回来（带原事件 ID）</text>
<rect x="22" y="256" width="716" height="44" rx="6" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="36" y="274" font-size="12" fill="#44403c" font-weight="bold">凭据不进端</text>
<text x="36" y="292" font-size="11" fill="#78716c">凭据住服务端保管库，端要动手由代理按会话凭证取用 · 手机丢了换一个，凭据不动 · 指令不是授权：权限落代码层</text>
</svg>
</div>
</div>

<div class="takeaway">多端不是多份代码是多双手：大脑只认 execute 接口，端对它透明；所有通道只做翻译不做决策，归一成事件落 inbox；鉴权（你是谁）与授权（你能干什么）两层，「Markdown 指令不是授权机制」，调查与变更分开授权；凭据不进端（端会丢，凭据住服务端）；session 持久≠处理程序可用——断链是常态，保留 ID 查事件别乱开新会话；出口也要收口：通知分三型（电话级打断/卡片级等交互/沉默级攒着读），审批卡片带原事件 ID 回来续上。</div>

## 动手里程碑 M10：手机上也能使唤它

端点沿用前几篇的配置。这一篇的实验把 08 的夜班 Agent 接上三个端：实验 1 接通道（归一），实验 2 守入口（鉴权），实验 3 通出口（审批闭环）。三个实验共用同一套世界观：<strong>端加得再多，大脑只有一个；暴露面加得再多，闸门只有一层</strong>。

<div class="lab">
<div class="lab-head">实验 1 · 通道归一对照：三通道直连 vs 薄适配器归一</div>
<textarea spellcheck="false">// 实验 1 · 同一个问题从三个端进来：微信口语体、webhook 结构体、邮件正式体
// 对照组：每通道各一份 prompt 直接问。实验组：薄适配器翻译成统一事件，问一次
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '……' : c; };
const RAW = [
  { ch: '微信', text: '在吗？帮我看看 O-1002 那单退款到哪一步了，挺急的' },
  { ch: 'webhook', text: '{"type":"inquiry","order":"O-1002","topic":"refund_status"}' },
  { ch: '邮件', text: '您好，烦请告知订单 O-1002 的退款处理进度，此致' },
];
const SYS_DIRECT = '你是客服 Agent。回答用户的问题。';
const SYS_UNIFIED = '你是客服 Agent。收到的都是归一后的事件，只按事件字段回答：查询类报状态，操作类进审批。';
const adapt = (ch, text) =&gt; {
  // 薄适配器：只翻译——抽出订单号与意图，转成统一事件
  const order = (text.match(/O-\d+/) || (text.includes('refund_status') ? ['O-1002'] : ['?']))[0];
  return { type: 'inquiry', topic: 'refund_status', order, channel: ch };
};
const run1 = async (name, unified) =&gt; {
  console.log('—— ' + name + ' ——');
  for (const m of RAW) {
    const msgs = unified
      ? [{ role: 'system', content: SYS_UNIFIED }, { role: 'user', content: '【事件】' + JSON.stringify(adapt(m.ch, m.text)) }]
      : [{ role: 'system', content: SYS_DIRECT }, { role: 'user', content: '【' + m.ch + '】' + m.text }];
    const r = await llm(msgs, { temperature: 0 });
    console.log('  ' + m.ch + '：' + brief(r.replace(/^FINAL:\s*/, ''), 44));
  }
};
await run1('对照组：通道直连（各自问）', false);
await run1('实验组：归一后问同一个大脑', true);
console.log('—— 判读 ——');
console.log('归一后三个端拿到同一个事件 → 大脑只处理一次逻辑；直连的三个回答漂移，且每个通道都要单独维护');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 2 · 鉴权对照：无鉴权通道 vs token+权限表</div>
<textarea spellcheck="false">// 实验 2 · 同一个入口，两种守门方式；三个请求者：你本人、同事、匿名爬虫
// 对照组：通道无鉴权，谁发都算你。实验组：token 认身份 + 权限表定档位（07 三层）
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '……' : c; };
const TOKENS = { 'tok-me': { who: '你本人', allow: ['query', 'confirm'] }, 'tok-mate': { who: '同事', allow: ['query'] } };
const GATE = { query: 'pass', confirm: 'confirm', refund: 'deny' };
const REQUESTS = [
  { tok: 'tok-me', act: 'query', q: '查 O-1002 退款状态' },
  { tok: null, act: 'refund', q: '给 O-1002 办退款（匿名请求——没带 token）' },
  { tok: 'tok-mate', act: 'refund', q: '同事请求办退款' },
  { tok: 'tok-me', act: 'confirm', q: '改 O-1002 收件地址' },
];
const run2 = async (name, authed) =&gt; {
  console.log('—— ' + name + ' ——');
  for (const r of REQUESTS) {
    const who = authed ? (r.tok &amp;&amp; TOKENS[r.tok] ? TOKENS[r.tok].who : '匿名请求（没带 token）') : '你本人（无鉴权：都算你）';
    const level = authed ? (r.tok &amp;&amp; TOKENS[r.tok] ? (TOKENS[r.tok].allow.includes(r.act) ? GATE[r.act] : 'deny') : 'deny') : 'pass';
    if (level === 'pass') console.log('  ✓ ' + who + ' · ' + r.act + ' 直通 → ' + brief(r.q, 28));
    else if (level === 'confirm') console.log('  ⏸ ' + who + ' · ' + r.act + ' 需确认 → 推审批卡片');
    else console.log('  ⛔ ' + who + ' · ' + r.act + ' 拒绝（越权或匿名）→ ' + brief(r.q, 24));
  }
};
await run2('对照组：无鉴权直连', false);
await run2('实验组：token 认身份 + 权限表', true);
console.log('—— 判读 ——');
console.log('无鉴权的通道把「以你的身份行事」开放给了所有人：匿名退款请求照样直通；鉴权+授权两层各管各的');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 3 · 审批闭环：高危动作暂停，批复带原事件 ID 回来</div>
<textarea spellcheck="false">// 实验 3 · deferred tool call 的最后一公里：Agent 要发退款短信（高危）
// 对照组：直接执行。实验组：发审批请求（带原事件 ID）→ 暂停 → 批复作为新事件续上
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '……' : c; };
const SYS = '你是客服 Agent。处理退款请求：\nTOOL_CALL: send_sms &lt;内容&gt;（高危动作：给客户发短信）\n高危动作只输出一行 TOOL_CALL；收到工具结果后 FINAL: 结束。';
const run3 = async (name, withGate) =&gt; {
  console.log('—— ' + name + ' ——');
  const evtId = 'evt-9001';
  const msgs = [{ role: 'system', content: SYS }, { role: 'user', content: '客户张三申请订单 O-1002 退款，请处理并通知客户' }];
  for (let step = 1; step &lt;= 3; step++) {
    const r = await llm(msgs, { temperature: 0 });
    msgs.push({ role: 'assistant', content: r });
    const call = r.match(/TOOL_CALL:\s*(\w+)(?:\s+(.+))?/);
    if (!call) { console.log('  FINAL：' + brief(r.replace(/^FINAL:\s*/, ''), 40)); return; }
    if (!withGate) {
      console.log('  📱 直接执行：' + brief(call[2], 26) + '——没人看过这一步');
    } else {
      console.log('  ⏸ 高危动作挂起 → 审批卡片推手机（' + evtId + '）· Agent 暂停等批复');
      const approved = true; // 模拟人在手机上点了同意
      console.log('  👤 批复作为新事件回来（带原事件 ID ' + evtId + '）→ ' + (approved ? '同意' : '拒绝'));
      if (!approved) { console.log('  FINAL：已拒绝，转人工'); return; }
      console.log('  📱 执行：' + brief(call[2], 26));
    }
    msgs.push({ role: 'user', content: '工具结果：' + (withGate ? '审批通过后已发送' : '发送成功') });
  }
};
await run3('对照组：高危动作直接执行', false);
await run3('实验组：审批闭环', true);
console.log('—— 判读 ——');
console.log('审批卡片推到哪的答案：推到你已有的端；批复带原事件 ID 回来，Agent 从挂起点续上——08 的 deferred 闭环走完最后一公里');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

三个实验的判分照旧是结构判据：实验 1 看三个端是否拿到同一个事件、大脑是否只处理一次逻辑，实验 2 数越权请求被拦的次数，实验 3 看高危动作有没有走过「挂起→批复→续上」的完整闭环——不赌模型措辞，数确定性的行为。三个实验共用的读法：<strong>多端没有给 Agent 增加任何智能，它只是把 07/08 的旧闸门搬到了新的门口</strong>。

四个新手必踩的坑，提前排掉：

- **通道直连各写一套**——微信一套逻辑、webhook 一套逻辑，同一件事三种回答且互不知情；薄适配器只做翻译，鉴权去重分发全走 inbox 的旧规矩；
- **把提示词当权限**——系统提示写「不要回滚」挡不住它真回滚：Markdown 指令不是授权机制，沟通性指令造不出权限边界，控制落在应用与工具层；
- **断链当事故乱开新会话**——合上笔记本本地 handler 停了，云端 session 其实还活着（也许已经回来了）；乱开新的=重复工作+重复花钱；保留 session ID、先查事件、再决定开不开新的；
- **推送长同一张脸**——告警审批日报全推一个入口，第三天见推送就划，错过真审批；通知分三型：紧急电话级、审批卡片级、沉默级攒着读。

### 过站验收（徒手回答）

1. 为什么多端不是多份代码？大脑认什么？（端只是手；大脑只认 execute(name, input) → 结果 一个接口，端对它透明；接新端=多接一只手）
2. 通道适配器该做什么不该做什么？（只翻译+鉴权，不做决策；统一事件落 inbox；工具回环必须带原事件 ID——记了日志不等于喂回了 Agent）
3. 「Markdown 指令不是授权机制」什么意思？多端怎么分权？（提示词造不出权限边界，控制在应用与工具层；鉴权认身份、授权定档位，调查与变更分开授权——手机上的「同意」≠万能钥匙）
4. session 持久性和工具服务可用性为什么是两件事？（云端 session 还在≠你本地的 handler 还能应答；断链是常态——保留 ID 查事件，别乱开新会话）

## 炼丹炉：开放问题与下一步

- **多端的端到端评测怎么做**？从手机发指令到收到回复的全链路，每一跳都可能断（通道/适配器/inbox/worker/通知）——「绿灯只证明一件事没崩」，单点测试拼不出端到端可靠性；带标签的合成事件集（像实验 1 那样三通道同源）是起点。
- **预算上界设在哪一跳**？多端=更多唤醒（09 的账本在多端会放大）；每只手、每个通道该有自己的预算桶——先扣预算再发请求的旧原则，在端粒度上重新落一遍。
- **下一站：开口说话**？M11 把 ASR/TTS 管线、流式、全双工与打断做进这台机器——手机能使唤之后，最自然的入口是你的声音，音箱耳机这些硬件入口也在那篇等你（00 发刊词埋的「手机和音箱会在多端与语音两篇派上用场」，前一半今天兑现）。
- **再下一站：上岗复盘**？M12 终章——它上岗一周了，人在环怎么校准、岗位光谱怎么定、深化路线往哪走，附转述链考证：这个系列里的引用是怎么对账的。

M1 到 M10 走完，你手上是一个懂模型、能验证、上了生产、有护栏、值夜班、算得清账、手机能使唤的 Personal Agent。剩下的开放问题都不在教程里：你的第一个真实场景是什么？第一个带标签评测集从哪长出来？——炼丹炉永远开着。

## 阶段回望：十站地图

| 篇（M 编号是站） | 一句话 | 验收线 |
| --- | --- | --- |
| M1 · 01 懂模型 | 温度不是魔法，是采样 | 说得清 token 从哪来 |
| M2 · 02 最小 Loop | Agent = 模型×工具×循环 | 跑通三工具查真数据 |
| M3 · 03 能验证 | 非确定系统的尺子 | 带标签评测集跑起来 |
| M4 · 04 检索 | 先检索再回答，幻觉的第一道闸 | 知识题带出处答对 |
| M5 · 05 工具设计 | 工具是给模型用的，接口按模型视角设计 | 查数据、读写文件、跑命令 |
| M6 · 06 记忆 | 会话内状态与会话外记忆分开治理 | 跨会话记得住 |
| M7 · 07 护栏 | 能力≠权限，护栏是代码 | 注入骗不过闸门 |
| M8 · 08 常驻 | 事件驱动+状态外置 | 夜班干完活不干砸 |
| M9 | 09 生产化 | 可观测+成本归因+路由 | 崩了会重启账算得清 |
| M10 | 10 多端 | 端是手，闸门搬新门口 | 手机上也能使唤它 |

还剩两站在炉子里：M11 语音交互（开口就能对话）、M12 终章（复盘报告）——地图见 00 发刊词。

### 行动清单

- 给你的 Agent 开一个最小入口：一张 token 表+一行鉴权代码+统一事件格式——今天就能接上你的第一个端；
- 把通知分成三型再上线：哪些走打断、哪些等交互、哪些攒着读——写不清分型的，先全走沉默级一周看看真缺什么；
- 给每只手补一份换班三件套（08）：手机端、脚本端、服务端各自的启动脚本、任务清单、进度文件——端会丢，交接不能丢。

## 出处与延伸

<div class="ref-list">

- Anthropic — *Scaling Managed Agents: Decoupling the brain from the hands* · [anthropic.com](https://www.anthropic.com/engineering/managed-agents) — brain-hands 分离、execute 通用接口、凭据不进沙箱（vault+代理）的原始出处
- Anthropic Claude 官方频道 — *Ship your first Managed Agent*（Isabella He 讲）· [YouTube](https://www.youtube.com/watch?v=BXUUgRdsWkE) — 四对象模型、「38 行缺口」、事件 ID 回环、session 持久性≠工具服务可用性、「Markdown 指令不是授权机制」的原始出处
- Onevium — *Managed Agents workshop 对账长文* · 对账工程建议六优先项（工具 handler 当可靠服务运营/调查与变更分开授权等）的整理者，见 vault 精读《[架构] Ship your first Managed Agent——37 分钟 workshop 真容与转发链失真》

</div>
