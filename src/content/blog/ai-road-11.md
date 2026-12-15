---
title: AI 工程师的炼丹之路（十一）：教它开口说话
pubDate: 2026-12-11T16:30:00
figure: slow
cover: /covers/blog-ai-road-11.jpg
tags: [炼丹之路, AI 工程, LLM, Agent, 语音交互]
summary: 炼丹第十一课：语音不是换嗓子，是换时间观。三世代架构、800ms 延迟预算、endpointing 与打断——实测「静音计时器抢答犹豫句」。
seoDescription: 语音不是换嗓子是换时间观：800ms 延迟预算、endpointing、打断三件事——静音计时器为什么会抢答你的犹豫句。
---

<!-- 开篇：炼丹叙事 -->

十之后这台机器算成型了：能干活、能值夜班、能到手机上。但我用它的方式还是打字。三次场景让我认了这一课：开车导航时想让它改个目的地，瞥一眼屏幕就是走神；做菜时手上全是面，喊它一句它听不见；娃想问它恐龙为什么灭绝，还不识字。<span class="u-sketch">三次没有一次是模型不行</span>——<span class="u-sketch"><strong>是入口只认手指。手和眼睛被占用时，文字入口就废了</strong></span>。这一篇给它装耳朵和嘴巴。发刊词里给这站写的验收线是：开口就能对话。

## 理论地图：语音不是换个嗓子，是换一套时间观

### 三世代：从接力赛到同声传译

把用户的话变成机器的回答，架构上走过三代。第一代是<strong><mark>级联（cascade）</mark></strong>：语音识别（ASR）转文字，大模型生成文字回复，语音合成（TTS）念出来——三个专家接力，每段都是文本居中。好处实在：每一跳都有文本，能记日志、能审计、能合规拦截（退款话术、医疗口径可以在 LLM 和 TTS 之间的文本上把关），任何一段都能单独换新。代价也是文本：<span class="u-sketch">说者的语气、迟疑、情绪在转成文字那一刻全部销毁</span>，三段延迟还要叠加。Anthropic 与 OpenAI 的生产口径一致：大多数生产语音 agent 至今仍是级联——LiveKit 干脆称之为「多数生产 agent 的默认」。

第二代是<strong><mark>轮次式端到端（turn-based speech-to-speech）</mark></strong>：一个模型音频进音频出，保住了副语言信息。但交互本身还是轮流发言——什么时候轮到它说，靠一个外挂的小模型（turn detector）判断「用户说完了没」。WebRTC 的创造者 Justin Uberti 在 OpenAI GPT Voice 团队的访谈里把这个部件点名为<strong>早期语音助手不自然的根源</strong>：<span class="u-sketch">判早了打断用户思路，判晚了冷场</span>；「嗯」「对」这种短附和还常常整个被漏掉。

第三代是<strong><mark>全双工（full-duplex）</mark></strong>：模型持续吐音频帧，该安静时吐静音帧，持续听输入流——判定「谁该说话」这件事整个收进模型行为里，外挂判定器被删除。Moshi 2024 年立起这个架构，OpenAI 的 GPT-Live-1 在 2026 年 7 月把它推进了消费者默认。GPT-Live 的工程拆解里最有启发的是两条纪律：<strong>复杂性收进模型内</strong>——留在模型外的东西越小越好，只干实时传输；<strong>为尾部设计</strong>——传统服务看 p95 就够，全双工模型持续推理，p95 事件每分钟发生好几次，只能按 p999 设计、<span class="u-sketch">赌慢帧必然出现而把功夫花在快速恢复上</span>。它的容量也是按<strong>并发会话</strong>算的，不是按请求——一场对话从头到尾占着一份 GPU 显存。

### 全双工不是终点：talking 与 thinking 分开

全双工听着像终局，但研究者 Bojie Li 做过一年之后给出一句诊断：<mark>thinking cannot be done in speech</mark>——语音是逐帧流式吐出的，模型边说边生成，说话时挤不出推理空间；而今天的 agent 不带思考、不能调工具基本等于废。工程上的解法两家人撞出了同一个词：<strong>委派（delegation）</strong>。GPT-Live 的做法是一个小的语音模型管对话，复杂问题中途委派给大的文本模型，语音流不停——「大脑的一部分响应很慢」成了官方承认的开放问题。定量证据在 NVIDIA 的论文里：全双工模型自己干工具调用，任务完成率 31-51%；文本 agent 干同样的事约 85%。开源侧第三个数据点也压在同一区间。结论收敛成一句话：<span class="u-sketch"><strong>语音模型不必是最聪明的，但必须是最响应的；智力外包给后端文本 agent</strong></span>。

这对我们是个好消息：M2 搭的那个 loop、M4 给它配的工具、M7 上的护栏——全都原封不动。<mark>语音不是换大脑，是给同一个大脑加一层新的输入输出</mark>。这就是为什么这一站放在 M10 之后：<span class="u-sketch">先有成型的大脑和手，再教它开口</span>。

### 800ms 预算：延迟账怎么算

语音对话的时间观和聊天框完全不同。语言学实测：<span class="hl-data">人类对话里两人交接话轮的中位间隔只有约 200ms</span>；电话研究里，超过约 700ms 才给出的回答大多是不受欢迎的回复。机器到不了 200ms——现实的目标是<strong>整条链路 500-800ms</strong>（LiveKit：端到端 1 秒内对话感觉自然；Pipecat：多数往返落在 500-800ms）。一个真实预算里最反直觉的两件事：<strong>大头是 LLM 的首 token</strong>（499 通真实电话的分段实测里，LLM 一段吃掉近一半），TTS 反而是小头——它只需要开始说；<strong>最便宜的优化点是结束点判定（endpointing）</strong>——<span class="hl-data">某基准把默认的静音阈值从 0.55/0.50 秒调到 0.25/0.25 秒，这一段从 586ms 降到 271ms</span>，一次配置改动比换任何模型都值钱。还有两个体感纪律：盯的指标是<strong>首音频时间</strong>（用户停止说话到听见第一个音），不是整轮总时长；盯 <strong>p95 不是 p50</strong>——一通电话里一次 3 秒的冷场就是用户记住的全部。

<mark>语音回答要短是延迟纪律，不是文风偏好</mark>：<span class="u-sketch">30 字上限意味着 TTS 更早出声、用户更早获得打断权</span>。

### 两道最难的坎：endpointing 与打断

<strong>什么时候算用户说完了</strong>——这件事有三层做法：VAD 只分类声学帧（是语音还是静音）；静音计时 endpointing 在固定静默后结束话轮；语义级 turn detection 读意思。有个例子把三层差别讲透了：用户说「Seven.」还是「Seven…」，<span class="u-sketch">单听音频没有差别——差别在 agent 上一句问了什么</span>。问「几位客人？」，「Seven.」是答完了；问「留个电话？」，「Seven…」是还没念完。LiveKit 的 turn detector 因此连 agent 的上一条消息一起读。误触发的代价有实测数字：开源框架对照里，把「稍慢而准」和「快而乱」分开的正是误打断率——10.2% 对 33.4% 是一倍的体验差距。<mark>部署体验的杀手是误触发，不是慢 50ms</mark>。

<strong>用户打断 agent 时</strong>，生产系统要同时做三件事：客户端丢掉排队未播的音频；服务端取消在飞的 LLM 和 TTS 生成（只停喇叭的话，你在为没人听见的字付钱）；<strong>修对话历史</strong>——模型的账本里它「说完了整句」，用户只听到一半，<span class="u-sketch">不把最后一条截断到实际播出的内容，下一轮模型就会引用用户从没听过的话</span>。第三件是大多数 demo 都跳过的那件。还有第四件容易被忽略：不是所有声音都是打断——「嗯嗯」「对」是 <mark>backchannel</mark>（随声附和，意思是继续说），把它们全当打断，用户每次表示赞同 agent 都会闭嘴。

## 动手里程碑 M11：开口就能对话

三张实验卡用浏览器原生的 Web Speech API：实验 1 真听真说（Chrome 支持麦克风识别与语音合成），实验 2、3 用模拟转写序列做对照。没有麦克风、或浏览器不支持语音 API 时，所有卡片自动降级为模拟转写——<span class="u-sketch">管线逻辑照跑，延迟账照记</span>。配好右上角模型端点后即可运行。

<div class="lab">
<div class="lab-head">实验 1 · 亲手搭 cascade：耳朵 → 大脑 → 嘴巴，全链计时</div>
<textarea spellcheck="false">// 实验 1 · 级联管线三段：ASR 转写 → LLM 回答 → TTS 播报，各段计时
// 有麦克风且浏览器支持时真听真说；否则自动降级为模拟转写（管线逻辑不变）
const clean = (s) =&gt; s.replace(/\n+/g, ' ').replace(/\*\*/g, '');
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let HAS_ASR = typeof SR !== 'undefined';
if (HAS_ASR) {
  // API 存在不代表有麦克风：先探测真实设备，无权限/无设备立即降级
  try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach((t) =&gt; t.stop()); }
  catch (e) { HAS_ASR = false; }
}
const SIM = '帮我看看今天天气怎么样';
const SYS = '你是语音助手，级联语音管线的口语语域：回答一句话说完（不超过 30 字），不加列表不加表情。';
console.log(' 环境：' + (HAS_ASR ? '浏览器原生 ASR 可用（请对麦克风说一句话）' : '无语音 API，降级模拟转写：「' + SIM + '」'));
const t0 = performance.now();
let text;
if (HAS_ASR) {
  text = await new Promise((res) =&gt; {
    const rec = new SR(); rec.lang = 'zh-CN'; rec.interimResults = false;
    rec.onresult = (e) =&gt; res(e.results[0][0].transcript);
    rec.onerror = () =&gt; res(SIM);
    rec.start();
    setTimeout(() =&gt; res(SIM), 8000);
  });
} else {
  await new Promise((r) =&gt; setTimeout(r, 120));
  text = SIM;
}
const t1 = performance.now();
console.log(' ① 耳朵（转写完成）+' + Math.round(t1 - t0) + ' ms：' + text);
const r = await llm([{ role: 'system', content: SYS }, { role: 'user', content: text }], { temperature: 0 });
const t2 = performance.now();
const answer = r.replace(/^FINAL:\s*/, '');
console.log(' ② 大脑（拿到回答）+' + Math.round(t2 - t1) + ' ms：' + clean(answer));
if (typeof speechSynthesis !== 'undefined') {
  const u = new SpeechSynthesisUtterance(answer);
  u.lang = 'zh-CN';
  speechSynthesis.speak(u);
  console.log(' ③ 嘴巴（已提交合成）+' + Math.round(performance.now() - t2) + ' ms（浏览器开始播报）');
} else {
  console.log(' ③ 嘴巴：此环境无 TTS，跳过播报');
}
console.log('—— 判读 ——');
console.log(' 首音全程 = 三段之和。生产预算 500-800ms：大头永远是大脑（LLM 首 token），endpointing 是最便宜的优化点；语音回答压在 30 字内不是文风，是让 TTS 更早出声、用户更早拿到打断权。');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 2 · endpointing 之坑：静音计时器抢答犹豫句</div>
<textarea spellcheck="false">// 实验 2 · 同一句犹豫话的分片序列：「我想想……」（停 600ms）「嗯……」（停 600ms）「七个吧。」
// 对照组：静音计时——任何分片后静默就触发。实验组：语义完整——没有实义回答就继续等
const clean = (s) =&gt; s.replace(/\n+/g, ' ').replace(/\*\*/g, '');
const FRAGS = ['我想想……', '嗯……', '七个吧。'];
const SYS_TIMER = '静音计时模式的语音助手：分片后静默 600ms 立即触发回答';
const SYS_SEM = '语义完整模式的语音助手：分片不含实义回答（无数字无确认词）就继续等待';
const ask = async (name, timer) =&gt; {
  console.log('—— ' + name + ' ——');
  for (const f of FRAGS) {
    const done = timer ? true : /七个|吧。$/.test(f);
    console.log('  heard：「' + f + '」' + (done ? ' → 触发回答' : ' → 继续等'));
    if (!done) continue;
    const r = await llm([{ role: 'system', content: timer ? SYS_TIMER : SYS_SEM }, { role: 'user', content: '用户刚说：「' + f + '」' }], { temperature: 0 });
    console.log('  agent：' + clean(r.replace(/^FINAL:\s*/, '')));
    if (timer) { console.log('  （用户后半句被吞——抢答把话筒抢走了）'); break; }
  }
};
await ask('对照组：静音计时器', true);
await ask('实验组：语义 turn detection', false);
console.log('—— 判读 ——');
console.log(' 对照组在「我想想……」就抢答，真正的回答「七个」永远没进来。语义级判定的额外一课：同一句「Seven.」完没完取决于 agent 上一句问了什么——所以 turn detector 要连对话历史一起读。实测里误打断率 10.2% 对 33.4% 是一倍的体验差距，慢 50ms 反而不是事。');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 3 · 打断三件事：只停喇叭 vs 停播+取消+修历史</div>
<textarea spellcheck="false">// 实验 3 · Agent 播报退款结果说到一半被用户打断。
// 完整回答有两句，用户只在第一句中途打断——第二句（含卡号）没人听到。
// 对照组：只停喇叭，账本里模型「说完了整句」。实验组：停播+取消在飞生成+把账本截断到实际播出
const clean = (s) =&gt; s.replace(/\n+/g, ' ').replace(/\*\*/g, '');
const FULL = '您的退款 O-1002 已经通过，原路退回。尾号 8888 的银行卡将在三个工作日内到账，请留意短信。';
const SPOKEN = '您的退款 O-1002 已经通过，原路退回。';
const runCase = async (fixHistory) =&gt; {
  const hist = [
    { role: 'user', content: '帮我查下退款' },
    { role: 'assistant', content: fixHistory ? SPOKEN : FULL },
  ];
  console.log('—— ' + (fixHistory ? '实验组：三件全做（账本截断到播出的）' : '对照组：只停喇叭（账本里它说完了整句）') + ' ——');
  const sys = fixHistory
    ? '历史中助手最后一条已截断为实际播出的内容，用户没听到更多。回答用户的问题'
    : '回答用户的问题。对话历史即用户听到的全部';
  const r = await llm([{ role: 'system', content: sys }, ...hist, { role: 'user', content: '你刚说到哪了？后面还有什么？' }], { temperature: 0 });
  const out = clean(r.replace(/^FINAL:\s*/, ''));
  console.log('  agent：' + out);
  console.log('  ' + (out.includes('8888') ? '⚠ 模型引用了尾号 8888——但用户从没听到过这句' : '✓ 只复述了实际播出的部分'));
};
await runCase(false);
await runCase(true);
console.log('—— 判读 ——');
console.log(' 打断三件事：丢队列音频、取消在飞生成、把历史截断到实际播出——第三件大多数 demo 都跳过，用户拿着没听到的信息追问就穿帮。第四件：分清打断和 backchannel——「嗯嗯」「对」是附和不是打断，全当打断的话用户每赞同一句 agent 就闭嘴一次。');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:900px" viewBox="0 0 900 346" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="语音级联管线延迟解剖图">
  <text x="28" y="30" font-size="15" font-weight="bold" fill="#3d3529">一次语音回答的延迟解剖：钱花在哪，从哪省</text>
  <!-- 时间轴骨架 -->
  <line x1="60" y1="250" x2="860" y2="250" stroke="#a89c88" stroke-width="1.5"/>
  <text x="60" y="272" font-size="11" fill="#7a6f5c">用户停止说话</text>
  <text x="812" y="272" font-size="11" fill="#7a6f5c">用户听见首音</text>
  <!-- 五段横条：endpointing 120 / ASR 80 / LLM 380 / TTS 90 / 网络 30 = 700ms -->
  <rect x="60" y="210" width="103" height="26" fill="#c9b99a" stroke="#8a7a5c"/>
  <rect x="163" y="210" width="68" height="26" fill="#d8cdb4" stroke="#8a7a5c"/>
  <rect x="231" y="210" width="326" height="26" fill="#b5654d" stroke="#8a4a35"/>
  <rect x="557" y="210" width="77" height="26" fill="#d8cdb4" stroke="#8a7a5c"/>
  <rect x="634" y="210" width="26" height="26" fill="#d8cdb4" stroke="#8a7a5c"/>
  <text x="60" y="196" font-size="11" fill="#4a4234">endpointing 120ms · ASR 80ms</text>
  <text x="330" y="228" font-size="12" fill="#fff" font-weight="bold">LLM 首 token 380ms（最大头）</text>
  <text x="548" y="196" font-size="11" fill="#4a4234">TTS 首字节 90 · 网络 30</text>
  <!-- 800ms 预算线 -->
  <line x1="758" y1="60" x2="758" y2="250" stroke="#b5654d" stroke-width="1.5" stroke-dasharray="6 4"/>
  <text x="764" y="56" font-size="11" fill="#b5654d">800ms 预算线</text>
  <text x="764" y="72" font-size="10" fill="#7a6f5c">LiveKit：1s 内自然</text>
  <text x="764" y="86" font-size="10" fill="#7a6f5c">Pipecat：500-800ms</text>
  <!-- 200ms 人类换手线 -->
  <line x1="229" y1="60" x2="229" y2="250" stroke="#8a7a5c" stroke-width="1.2" stroke-dasharray="3 4"/>
  <text x="244" y="56" font-size="11" fill="#7a6f5c">200ms：人类话轮交接中位间隔——</text>
  <text x="244" y="72" font-size="10" fill="#7a6f5c">机器到不了，目标是别让停顿读起来像死机</text>
  <!-- endpointing 优化标注 -->
  <path d="M 111 250 L 111 292 L 240 292" stroke="#8a7a5c" stroke-width="1" fill="none"/>
  <path d="M 240 292 l -8 -3 l 0 6 z" fill="#8a7a5c"/>
  <text x="248" y="296" font-size="11" fill="#4a4234">最便宜的优化点：静音阈值 0.55/0.50s → 0.25/0.25s，本段 586 → 271ms（实测）</text>
  <!-- 尾部纪律 -->
  <text x="28" y="312" font-size="11" fill="#7a6f5c">盯首音频时间，不是整轮总时长；盯 p95 不是 p50——一次 3 秒冷场就是用户记住的全部。</text>
  <text x="28" y="330" font-size="11" fill="#7a6f5c">全双工架构走得更极端：按 p999 设计，赌慢帧必然出现，把功夫花在快速恢复上。</text>
</svg>
</div>
</div>

### 过站验收（徒手回答）

对照发刊词给这站写的验收线「开口就能对话」，三个问题自问：

1. 你的管线首音全程落在哪一档？（500-800ms 内算自然；实验 1 的计时账可以直接对预算）
2. 犹豫句会不会被抢答？（实验 2 的对照组就是反面教材：静音计时器在「我想想……」就开火）
3. 打断之后，下一轮它还会不会引用你没听到的话？（实验 3 只停喇叭的对照组会——这就是 demo 和产品的分界线）

## 炼丹炉：开放问题与下一步

- **全双工要不要自己追？** 我的判断：不要。talking/thinking 分离的级联管线已经能让 M 级产品开口；全双工是平台厂商的战场（GPT-Live 按并发会话烧 GPU），<span class="u-sketch">个人 agent 的正确姿势是当它的租客</span>——用 Realtime API 这类托管入口，把自建功夫花在 M9 的仪表盘上。
- **端侧还是云？** 实验卡用的是浏览器原生 API——零成本但上限明显（识别质量、打断粒度都是平台给的）。NVIDIA 论文的数字反过来读也是机会：全双工自己干工具不行，意味着<span class="u-sketch"><strong>端侧小模型只管听和说的皮肤、云端大模型管思考</strong></span>的分工会长期成立。
- **打断的产品化还没完。** 修历史解决了「引用没听到的话」，但「打断后 agent 该道歉、该总结、还是该直接等下一句」是对话设计问题，没有标准答案——这题留给你的真实用户。

<span class="u-sketch">机器现在能看、能干、能值夜班、能到手机上、能开口说话</span>。十一站把发刊词地图上的技术点全点完了——<span class="u-sketch"><strong>下一站是终章：让它真上岗一周，把翻车的和扛住的都写进复盘（M12）</strong></span>。

## 阶段回望：十一站地图

| 里程碑（站号 = 篇号） | 一句话 |
| --- | --- |
| 01 · M1 懂模型 | 温度、token、上下文窗口——裸调用就开始做实验 |
| 02 · M2 最小 Agent Loop | 50 行的 while 循环就是 agent 的骨架 |
| 03 · M3 评测集 | 改动前先跑：没有评测集的优化是玄学 |
| 04 · M4 检索 | 先检索再回答：幻觉的第一道闸 |
| 05 · M5 工具设计 | 工具是给模型用的，接口按模型视角设计 |
| 06 · M6 记忆 | 会话内状态与会话外记忆分开治理 |
| 07 · M7 护栏 | 权限三层：直通、确认、拒绝 |
| 08 · M8 值夜班 | 崩溃恢复与守夜人监督循环 |
| 09 | M9 仪表盘 | 错误在评测里不在异常里，成本是运行时变量 |
| 10 | M10 多端接入 | 端只是手，通道归一成事件，凭据不进端 |
| 11 | M11 语音交互 | 换时间观：800ms 预算、endpointing、打断三件事 |

还剩最后一站在炉子里：M12 终章（上岗一周复盘）——地图见 00 发刊词。

## 出处与延伸

<div class="ref-list">

- Alex Xu — *GPT-Live 官方工程拆解：三世代架构与说话思考分离* · [x.com](https://x.com/alexxubyte/status/2102421991240401113) — GPT Voice 团队（Zahan Malkani、Justin Uberti）访谈，三世代与 talking/thinking 分离的一手出处（2026-09）
- Bojie Li — *全双工语音的思考死穴* · [x.com](https://x.com/bojie_li/status/2121903370609062376) — thinking cannot be done in speech 与三段式替代（2026-11）
- Parth — *800ms 问题：延迟预算与 turn-taking 生产调参* · [x.com](https://x.com/parthdot404/status/2129816182115221571) — LiveKit、Pipecat、Cartesia、ElevenLabs 官方指南与 Codebridge 499 通真实电话基准的汇总（2026-08）
- elvis（转）— *NVIDIA 全双工语音 agent 论文* · [x.com](https://x.com/omarsar0/status/2101597276242325864) — 工具调用完成率差距与前后端委派架构（2026）
- shao__meng（转）— *FireRedChat 开源全双工框架* · [x.com](https://x.com/shao__meng/status/1975721108902191247) — 小红书 FireRed 团队，pVAD 与语义结束检测的误打断率对照（2025-10）

</div>
