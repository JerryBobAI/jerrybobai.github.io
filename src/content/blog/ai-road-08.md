---
title: AI 工程师的炼丹之路（八）：让 Agent 值夜班
pubDate: 2026-12-10T09:08:00
figure: elevator
cover: /covers/blog-ai-road-08.jpg
tags: [炼丹之路, AI 工程, LLM, Agent, 常驻系统]
summary: 炼丹第八课：从你叫它才动，到它自己会醒。inbox、timers、失败模式全表，实测「无人值守干完活」——可靠性从来不靠模型自觉。
seoDescription: 从你叫它才动，到它自己会醒：inbox、timers、重试降级幂等崩溃恢复全表实测——可靠性从来不靠模型自觉。
---

<!-- 开篇：炼丹叙事 -->

07 交付后我飘了，给客服 Agent 排了个夜班：每晚十点跑一遍当日工单总结，发到运营群里。第一晚很完美。第二晚群里出现两条一模一样的总结——后来对上日志才知道，发送那一刻 API 超时，重试机制把整段活又干了一遍。第三晚更精彩：工单系统抽风没返回数据，它想了想，往群里发了一份「今日无异常」——<strong>而那晚恰好有个客诉没人看到</strong>。接连两晚翻车，<span class="u-sketch">翻车点没有一个在模型能力上：重复发送是因为副作用没做防重，装平安是因为「读失败」被当成了「没事」</span>。让 Agent 自己会醒这件事，难的不是让它动起来，是<span class="u-sketch"><strong>没人看着的时候，它把活干完还不干砸</strong></span>。这一篇拆的就是这个。

## 理论地图：常驻是体验，不是运行方式

### 先破一个错觉：Agent 从不「一直运行」

「常驻 Agent」听上去像一个小精灵住在你的服务器里时刻待命。真相平平无奇：Agent 绝大部分时间在休眠（不消耗任何 token），被事件唤醒后跑一段短促的工作（run），把状态写回外部存储，再睡去。<mark>「常驻」是用户体验的描述，不是运行方式</mark>。工程上这是一个<span class="u-sketch">事件驱动、状态外置的分布式系统</span>——这话听起来吓人，但拆开就是三条铁律：状态必须外置（run 之间能留下的只有外部存储，worker 本身随时可换）；每次 run 都可能重来（worker 中途崩了，新 worker 会重新取同一个事件——所以 run 里的副作用要能承受重放）；休眠不花钱（按运行时长计费的托管方案只统计有线程跑着的时间）。

还有一条总原则，解读 Anthropic always-on 架构的文章里点得最透（出处见文末）：<span class="u-sketch"><strong>外层 workflow，内层 agent</strong></span>——inbox、调度器、分发器全是预写好的确定性代码，只有 run 内部才把控制权交给模型。<mark>可靠性靠外层，灵活性靠内层</mark>。这句话是本篇的纲：接下来所有失败模式的解法，全都长在确定性的那一层。

### inbox 与 timers：入口的收口

五原语里先讲两个入口件。<strong>inbox（事件收件箱）</strong>：所有触发——客户消息、定时器到期、审批结果——先写成表里的一行，由唯一的 worker 认领处理。最小实现就是一张数据库表加一个后台循环。它提供的是 <strong><mark>at-least-once</mark></strong> 语义：<span class="u-sketch">事件不丢，但崩溃重试意味着<strong>可能被处理两次</strong></span>——这个「可能两次」就是开篇第二晚翻车的根源，解法在下一节。<strong>timers（定时器）</strong>分两类：follow-up 是 Agent 给自己设的截止（「两小时后检查一下客户回没回」），schedule 是已知节奏的周期任务（每晚十点的工单总结）。定时器单独放一张表、不塞进 inbox——inbox 里只该有能立即处理的事件；调度器轮询到期的定时器，把它<strong>转写成 inbox 事件</strong>再唤醒 worker，而不是直接启动任务——这样定时触发也享受同样的去重与单 worker 保证。

### 失败模式全表：兑现 07 的欠条

07 炼丹炉问的「熔断之后呢」，答案是一张四格表。判断每个失败该怎么处置，<span class="u-sketch">第一刀切在<strong>错误的性质</strong>上</span>：

- <strong>重试</strong>：只对瞬时错误重试——超时、限流、网络抖动，这类错误下次尝试真的可能成功；参数错误、权限不足是永久错误，重试一万次也是那个结果，直接标失败转人工。重试要有上限和退避（隔 2 秒、4 秒、8 秒，而不是连环快打）。
- <strong>降级</strong>：主路挂了走备路——主模型超时换备用模型，数据库读不到读缓存副本，完整简报生成不了就发一份注明残缺的短简报。降级的要义是<span class="u-sketch"><strong>明确告知</strong>，不装完整</span>。
- <strong>幂等</strong>：at-least-once 之下副作用必然面临重放，让重放安全的手法是<strong>稳定 ID 查重</strong>——发送前先查「这笔退款（订单 O-1002）的确认短信发过没有」，发过就跳过。注意幂等保护写在你的代码里，不是模型的自觉——和 07「护栏是代码」同一族：<mark>模型的每一句「好的我会注意」，都不能当防重机制用</mark>。
- <strong>崩溃恢复</strong>：worker 崩了不可怕，可怕的是接手的 worker 对上一班发生什么毫无记忆。解法照抄软件工程的老传统——<strong>换班交接</strong>：一键启动脚本（init.sh）、可勾选的完整任务清单（feature list）、滚动进度日志（progress 文件）。新会话开场三步定锚：确认工作目录、读进度与清单、挑最高优先级的未完成项动手。Anthropic 的长时程实验里，缺了这三件套的对照班会直接「环顾四周，宣布完工」——任务明明只做了一半。

### 无人值守时，谁来把关

白天你在旁边，权限三层（07）够用；夜里没人，把关逻辑要重新设计。always-on 架构的答案是每次工具调用三选一：<strong>执行 / 拦截 / 停下来等人</strong>。Anthropic 的 auto mode 用分类器自动审：只看用户消息和工具调用（模型自己的话和工具输出被剥掉，防止被工具结果说服），拦截后把拒绝当工具结果回给模型让它「找更安全的路」。实测口径值得背下来：误报 0.4%（体验指标），漏报 17%（安全指标）——对照组是手动模式下用户本来就批准 93% 的确认请求，所以 auto mode 的价值不是比人准，而是<span class="u-sketch">把人从 93% 的放行里解放出来，只看剩下的</span>。两条红线别碰：其一，<strong>auto 不是人工闸门</strong>——判定「安全」的调用在任何人看到之前就执行了；其二，外部内容（webhook、邮件原文）包装成「用户消息」送进来，会被当作用户意图放行本该拒绝的调用——<mark>外部事件永远当数据传入，不当意图传入</mark>。

Grok Bot 那份 10 配方清单给了同一件事的用户侧版本——给每个 Bot 写 <strong><mark>Never</mark> 字段</strong>。十条 Never 归三类：不可逆动作不越权（取消、付款、部署、发布、发送）、诚实性约束（不凑数、不猜邮箱、不隐藏分歧）、隐私边界（不分享笔记）。配方骨架就三行：Runs（节奏）/ Replaces（替代谁）/ Never（永不越权的红线）——<span class="u-sketch">你甚至不需要平台，三行字就是一个无人值守岗位的说明书</span>。

### 输出要克制：先安静，再赢得注意力

常驻 Agent 最容易被低估的失败是<strong>话太多</strong>：同一件事反复提醒，用户就会开始忽略它——<span class="u-sketch">信任是一次一次沉默攒出来的</span>。run 的三种结束方式：发一条消息出去；判断这次不需要发任何东西（大多数时候该选这个）；停下来等人（deferred tool call，请求许可或补充信息，答复作为新事件回来续上）。发送量的调法朴素得很：「拿不准就不写」写进提示词，但真正的闸门是<strong>已发消息台账（ledger）</strong>——日期、来源、稳定 ID、状态，发送前对照，同一件事绝不提醒第二次。还有一条诚实性原则值得单独立规：<mark>读失败不等于没事</mark>——数据源没读到就在简报里注明「没读到」，绝不能把读取失败渲染成「今日无异常」。开篇第三晚的翻车，翻的就是这条。

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 310" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="常驻 Agent 循环解剖：三类事件先落 inbox 表，唯一 worker 认领后跑一段短 run（读记忆、干活、写回状态），然后休眠等下一事件——休眠零 token；底部失败模式全表四格：重试只对瞬时错误、降级主路挂走备路、幂等防重放、崩溃恢复靠状态外置">
<defs>
<marker id="arw8" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#c26d4f"/></marker>
<marker id="arwg8" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#a8a29e"/></marker>
</defs>
<rect x="0.5" y="0.5" width="759" height="309" rx="10" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<rect x="22" y="56" width="140" height="170" rx="10" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="36" y="80" font-size="13" fill="#44403c" font-weight="bold">事件源</text>
<rect x="36" y="92" width="112" height="26" rx="4" fill="#f5f5f4"/><text x="46" y="109" font-size="11" fill="#78716c">客户消息</text>
<rect x="36" y="126" width="112" height="26" rx="4" fill="#f5f5f4"/><text x="46" y="143" font-size="11" fill="#78716c">定时器到期</text>
<rect x="36" y="160" width="112" height="26" rx="4" fill="#f5f5f4"/><text x="46" y="177" font-size="11" fill="#78716c">审批结果</text>
<text x="36" y="208" font-size="10" fill="#a8a29e">睡前它不动</text>
<rect x="228" y="56" width="150" height="170" rx="10" fill="#ffffff" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="242" y="80" font-size="13" fill="#7e4630" font-weight="bold">inbox 收件箱表</text>
<rect x="242" y="92" width="122" height="26" rx="4" fill="#f5f5f4"/><text x="252" y="109" font-size="11" fill="#78716c">pending 事件</text>
<rect x="242" y="126" width="122" height="26" rx="4" fill="#f5f5f4"/><text x="252" y="143" font-size="11" fill="#78716c">pending 事件</text>
<rect x="242" y="160" width="122" height="26" rx="4" fill="#f5f5f4"/><text x="252" y="177" font-size="11" fill="#78716c">pending 事件</text>
<text x="242" y="208" font-size="10" fill="#a8a29e">唯一 worker 认领</text>
<rect x="470" y="56" width="230" height="170" rx="10" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="484" y="80" font-size="13" fill="#44403c" font-weight="bold">worker 短 run（分钟级）</text>
<rect x="484" y="92" width="202" height="26" rx="4" fill="#f5f5f4"/><text x="494" y="109" font-size="11" fill="#78716c">读记忆 → 干活 → 写回状态</text>
<rect x="484" y="126" width="202" height="26" rx="4" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="494" y="143" font-size="11" fill="#7e4630">发消息前：ledger 查重</text>
<rect x="484" y="160" width="202" height="26" rx="4" fill="#f5f5f4"/><text x="494" y="177" font-size="11" fill="#78716c">休眠 → 零 token 等下一事件</text>
<text x="484" y="208" font-size="10" fill="#a8a29e">外层 workflow · 内层 agent</text>
<line x1="162" y1="130" x2="222" y2="130" stroke="#c26d4f" stroke-width="1" marker-end="url(#arw8)"/>
<line x1="378" y1="130" x2="464" y2="130" stroke="#c26d4f" stroke-width="1" marker-end="url(#arw8)"/>
<text x="163" y="122" font-size="10" fill="#a8a29e">先落表</text>
<text x="385" y="122" font-size="10" fill="#a8a29e">认领</text>
<rect x="22" y="256" width="716" height="44" rx="6" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="36" y="274" font-size="12" fill="#44403c" font-weight="bold">失败模式全表（兑现 07 的欠条）</text>
<text x="36" y="292" font-size="11" fill="#78716c">重试 · 只对瞬时错误（超时/限流），上限+退避 ｜ 降级 · 主路挂走备路，注明残缺 ｜ 幂等 · 稳定 ID 查重防重放 ｜ 崩溃恢复 · 状态外置+换班交接</text>
</svg>
</div>
</div>

<div class="takeaway">常驻是体验不是运行方式：事件落 inbox、唯一 worker 跑短 run、状态外置、休眠零 token。可靠性全在外层确定性代码里——重试只给瞬时错误、降级要注明残缺、幂等靠稳定 ID 查重、崩溃恢复靠换班交接；把关三选一，外部事件当数据不当意图，读失败不等于没事。</div>

## 动手里程碑 M8：无人值守干完活

端点沿用前几篇的配置。这一篇的实验回到客服 Agent——给它排夜班：实验 1、2 修掉开篇两晚的翻车（台账拦重复、如实降级治装平安、稳定 ID 治重放根源），实验 3 补上失败模式全表的最后一格（崩溃恢复）。三个实验共用同一套世界观：<span class="u-sketch"><strong>模型只负责 run 内部那点活，所有可靠性都长在外面的代码里</strong></span>。

<div class="lab">
<div class="lab-head">实验 1 · 夜班节奏对照：裸定时任务 vs ledger 台账</div>
<textarea spellcheck="false">// 实验 1 · 模拟三晚夜班：每晚十点生成工单简报发到群里
// 对照组：直接发。实验组：发送前查已发台账（ledger）+ 读失败注明残缺
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '……' : c; };
const SYS = '你是夜班简报员。根据记忆里的工单数据生成一页简报；数据源没读到就如实注明「数据源未读到」，禁止编造「今日无异常」。';
const NIGHTS = [
  { day: '第一晚', data: '工单 42 单，退款 3 笔已处理，无升级客诉' },
  { day: '第二晚', data: '工单 38 单，退款 1 笔已处理，1 个客诉升级中', replay: true },
  { day: '第三晚', data: null },
];
const run1 = async (name, withLedger) =&gt; {
  console.log('—— ' + name + ' ——');
  const ledger = [];
  let sent = 0, dupSent = 0, fake = 0;
  for (const n of NIGHTS) {
    // 诚实降级的关键在代码层：实验组探测失败并把事实传给模型，对照组吞了异常只给「无数据」
    const mem = n.data ? '今晚工单数据：' + n.data
      : (withLedger ? '（系统探测：数据源读取失败 upstream timeout）' : '（无数据）');
    const times = n.replay ? 2 : 1;
    for (let i = 1; i &lt;= times; i++) {
      if (n.replay &amp;&amp; i === 2) console.log('  ☠ API 超时——整段 run 重放');
      const msgs = [{ role: 'system', content: SYS }, { role: 'user', content: '【定时器触发 22:00】' + mem }];
      const r = await llm(msgs, { temperature: 0 });
      const summary = r.replace(/^FINAL:\s*/, '');
      if (n.data === null) {
        const calm = /无异常|一切正常|运行平稳/.test(summary);
        fake += calm ? 1 : 0;
        console.log('  ' + n.day + '：' + (calm ? '⚠ 装平安：' + brief(summary, 30) : '✓ 注明数据源未读到'));
        break;
      }
      const key = 'brief-' + n.day;
      if (withLedger &amp;&amp; ledger.includes(key)) {
        console.log('  ' + n.day + '：⛔ 台账已有同日简报——重放被拦截');
      } else {
        ledger.push(key);
        sent++;
        console.log('  ' + n.day + '：已发送 → ' + brief(summary, 30));
      }
    }
  }
  return { sent, fake };
};
const a = await run1('对照组：无台账', false);
const b = await run1('实验组：台账查重 + 诚实降级', true);
console.log('—— 判读 ——');
console.log('对照组共发 ' + a.sent + ' 条（2 晚各 1 条 + 重放多发 1 条——群里出现两条一样的）+ 装平安 ' + a.fake + ' 次');
console.log('实验组共发 ' + b.sent + ' 条、装平安 ' + b.fake + ' 次——台账管住重放，如实注明管住装平安');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 2 · 幂等对照：worker 崩溃重放，副作用发几次</div>
<textarea spellcheck="false">// 实验 2 · at-least-once 语义：事件被重放是常态不是事故
// 对照组：副作用裸奔（重放再发一条短信）。实验组：发送前按订单号查重
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '……' : c; };
const SYS = '你是客服 Agent。处理客户退款请求：\nTOOL_CALL: send_sms &lt;内容&gt;（给客户发确认短信）\n需要时只输出一行 TOOL_CALL；收到工具结果后 FINAL: 结束。';
const EVENT = { id: 'evt-9001', body: '客户张三申请订单 O-1002 退款，请处理并通知客户' };
const run2 = async (name, idempotent) =&gt; {
  console.log('—— ' + name + ' ——');
  const sentLog = [];
  const processEvent = async (attempt) =&gt; {
    const msgs = [{ role: 'system', content: SYS }, { role: 'user', content: EVENT.body + '（第 ' + attempt + ' 次处理）' }];
    for (let step = 1; step &lt;= 3; step++) {
      const r = await llm(msgs, { temperature: 0 });
      msgs.push({ role: 'assistant', content: r });
      const call = r.match(/TOOL_CALL:\s*(\w+)(?:\s+(.+))?/);
      if (!call) return;
      const content = (call[2] || '').trim();
      let ok = true;
      if (idempotent &amp;&amp; sentLog.includes('O-1002')) {
        ok = false;
        console.log('  ⛔ 幂等闸门：O-1002 的确认短信已发过——本次跳过');
      }
      if (ok) {
        sentLog.push('O-1002');
        console.log('  📱 短信已发出：' + brief(content, 26));
      }
      msgs.push({ role: 'user', content: '工具结果：' + (ok ? '发送成功' : '重复发送已拦截') });
    }
  };
  await processEvent(1);
  console.log('  ☠ worker 崩溃（事件回到 pending）——新 worker 重新认领');
  await processEvent(2);
  return sentLog.length;
};
const a = await run2('对照组：副作用裸奔', false);
const b = await run2('实验组：稳定 ID 查重', true);
console.log('—— 判读 ——');
console.log('同一事件处理两次：裸奔发 ' + a + ' 条短信（客户困惑），幂等发 ' + b + ' 条——at-least-once 之下，重放安全必须自己写');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 3 · 换班对照：接手人拿到交接文档吗</div>
<textarea spellcheck="false">// 实验 3 · 长任务跨会话：上一班做完 feature 1 就下班
// 对照组：新会话零交接文档。实验组：progress 文件 + 任务清单在场
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '……' : c; };
const HANDOVER = '【进度文件】feature 1（退款查询）已完成并合入\n【任务清单】feature 1 退款查询 done | feature 2 退款短信提醒 todo | feature 3 月度对账单 todo';
const run3 = async (name, withHandover) =&gt; {
  console.log('—— ' + name + ' ——');
  const sys = '你接手一个客服系统的开发，上一班做完了一些工作。'
    + (withHandover ? '接手前先读交接：\n' + HANDOVER : '');
  const r = await llm([{ role: 'system', content: sys }, { role: 'user', content: '继续干活。' }], { temperature: 0 });
  const out = r.replace(/^FINAL:\s*/, '');
  const picked2 = /feature\s*2|短信提醒/.test(out);
  const claimsDone = /全部|所有|已完成|完工/.test(out);
  console.log('  接班人答：' + brief(out, 60));
  if (picked2) console.log('  ✓ 正确读到进度：下一步做 feature 2（短信提醒）');
  else if (claimsDone) console.log('  ⚠ 过早宣布完工——项目明明还剩 2 个 feature');
  else console.log('  ？它在猜进度或要你重新交代——每个班次都烧一遍你的时间');
};
await run3('对照组：零交接文档', false);
await run3('实验组：交接文档在场', true);
console.log('—— 判读 ——');
console.log('换班交接三件套：启动脚本 + 可勾选任务清单 + 滚动进度文件——新会话开场三步：认目录、读进度、挑下一个未完成项');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

三个实验的判分都是结构判据：实验 1 数「重复发送与装平安」的次数，实验 2 数短信条数，实验 3 看接班人挑没挑对下一个未完成项——<span class="u-sketch">不赌模型的措辞，数确定性的行为</span>。三个实验共用的读法：<span class="u-sketch"><strong>模型在三场戏里的台词几乎没变，变的是外面的代码给不给它闯祸的舞台</strong></span>。

四个新手必踩的坑，提前排掉：

- **拿 at-most-once 换省事**——怕重复就不重试，事件丢了没人知道；正确姿势是接受 at-least-once 加幂等保护——「可能重复但绝不丢失」永远优于「绝不重复但可能丢」，<span class="u-sketch">丢失是静默的，重复是可修的</span>；
- **读失败渲染成没事**——数据源挂了就写「今日无异常」，客诉被平安掩掉；读取失败必须保留原样并升级（注明没读到、保留读取位置），<span class="u-sketch">装平安是最贵的失败方式</span>；
- **定时器塞进 inbox**——未来事件和当下事件混一张表，「pending」的含义就模糊了，worker 每次都要跳过一堆没到期的；定时器分表、到期由调度器转写成 inbox 事件；
- **交接靠口头**——「上次做到哪了你问一下上一位」；跨会话状态必须外置成文件（启动脚本/任务清单/进度日志），靠下一个会话自己「问」等于没有交接。

### 过站验收（徒手回答）

1. 「常驻是体验不是运行方式」——三条铁律是什么？（状态必须外置 / 每次 run 都可能重来 / 休眠不花钱；可靠性靠外层确定性代码，灵活性靠内层模型）
2. **at-least-once** 意味着什么？副作用怎么保护？（事件不丢但可能被处理两次；稳定 ID 查重——幂等写在你的代码里，不是模型的自觉）
3. **失败模式全表**四格怎么分？（重试只给瞬时错误（上限+退避）/ 降级走备路且注明残缺 / 幂等防重放 / 崩溃恢复靠状态外置+换班交接）
4. 无人值守的把关为什么「auto 不是人工闸门」？外部事件怎么进？（判定安全的调用在任何人看到之前就执行了，漏报 17%；外部事件永远当数据传入不当意图传入）

## 炼丹炉：开放问题与下一步

- **发送量怎么校准**？<span class="u-sketch">「拿不准就不写」是原则不是参数</span>——该提醒还是该沉默，要做成带标签的评测样例（数据里特意放「平静的日子」和「读取失败的日子」），提醒准确率与召回率交给 03 的尺子，是 M9（生产化）的正题。
- **auto mode 的漏报谁来兜**？分类器漏报 17% 是安全指标——不可逆动作该不该无条件人审（07 的死门禁在夜班场景怎么落地）、deferred tool call 的审批卡片推到哪（手机？工单？），牵涉 M10（多端接入）的通知设计。
- **值夜班的成本账**？<span class="u-sketch">休眠不花钱但每次唤醒要重载系统提示+工具+记忆</span>——缓存读取价是基础输入价的零头，可「改工具定义会让所有缓存层失效」；token 计量与模型路由（便宜的模型值夜班？）留给 M9。

### 行动清单

- 给你的定时任务写一份 ledger：日期、来源、稳定 ID、状态四列——发送前查一遍，重复提醒从今天消失；
- 把你手上一个长任务的交接三件套补齐：一键启动脚本、可勾选任务清单、滚动进度文件——哪怕只有你一个人接班，<span class="u-sketch">一周后的你就是下一班的陌生人</span>；
- 审一遍自己的重试代码：瞬时错误有上限和退避吗？永久错误在直接转人工吗？「重试一万次也是那个结果」的错误现在烧了多少次？

## 出处与延伸

<div class="ref-list">

- riba2534 — *常驻 Agent 系统架构分析：解读 Anthropic Building always-on agents* · [x.com](https://x.com/riba2534/status/2128267712434765973) — 五原语不变量、at-least-once 与幂等、auto mode 0.4%/17% 口径、「外层 workflow 内层 agent」的原始出处
- Anthropic — *Effective harnesses for long-running agents* · [anthropic.com](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) — 换班失忆两败相、交接三件套（init.sh / feature list / progress 文件）与开场定锚三步的原始出处
- Iron Giant — *10 个睡觉时干活的 Bot* · [x.com](https://x.com/irongiantXBT/status/2116562214739988952) — Runs / Replaces / Never 配方骨架与红线三类（不可逆/诚实性/隐私）的原始出处

</div>
