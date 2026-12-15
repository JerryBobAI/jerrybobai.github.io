---
title: AI 工程师的炼丹之路（六）：给 Agent 装记忆
pubDate: 2026-12-10T09:06:00
figure: vault
cover: /covers/blog-ai-road-06.jpg
tags: [炼丹之路, AI 工程, LLM, Agent, 记忆系统]
summary: 炼丹第六课：模型是金鱼，账本是会话级的。文件系统第二大脑实测「跨会话记得住」——记什么、怎么读、怎么大扫除；顺带看清向量库的适用边界。
seoDescription: 模型是金鱼，会话一断就忘。文件系统第二大脑实测跨会话记得住——记什么、怎么读、怎么大扫除，向量库什么时候才需要。
---

<!-- 开篇：炼丹叙事 -->

客服 Agent 上线第三周，店长来找我：「上周有个客户问退货运费，它答错了，我当场纠过它；今天另一个客户问同样的问题，它又错了一次——一字不差。」我翻了会话记录，真的，一字不差。因为对它来说，这是两个平行的宇宙：<span class="u-sketch"><strong>新会话一开，账本清零</strong></span>，上周发生的一切与它无关。02 说 messages 数组是 Agent 的全部工作记忆，但账本还有个当时没讲的性质：<mark>它是会话级的——关掉就没</mark>。模型记不住你是谁，记不住上次纠过什么偏，记不住上周踩过的坑。不是它不想记，是它没有任何地方可记。这一篇给它一个地方。

## 理论地图：文件系统第二大脑

### 先划界：记忆不是账本，也不是压缩

Anthropic 给过一个窄定义：<span class="u-sketch"><strong>记忆是从经验中取得、跨会话保留、日后能读回上下文的信息</strong></span>。三个条件缺一不可，正好用来划清三条邻居：

- **改权重**（微调）——把经验烧进参数里，那是一条独立的产品线，成本、门槛、生效周期都完全不同，个人 Agent 不走这条路；
- **账本本身**——单会话内有效，关掉就没，这是 02 的地盘；
- **<mark>compaction</mark>（压缩）**——窗口将满时把账本摘要、重启新窗口，04 炼丹炉留过这笔账。但它仍是<span class="u-sketch"><strong>会话内的自救</strong>：压缩出来的新窗口，照样会过期</span>。

判据一句话：<mark>跨不跨会话，是记忆与三条邻居的分界线</mark>。Anthropic 把长时程任务的手段归成三件：<span class="u-sketch">compaction 是流内蒸馏（管这一程），笔记是流外持久化（管跨会话），子 agent 是空间切分</span>（04 已讲）。这一篇的正题是中间那件——而且它有个出乎意料朴素的形态：文件。

### 为什么是文件：索引与按需读取

「<mark>第二大脑</mark>」不是比喻，是架构。打开 Claude Code 的记忆目录看一眼，就两样东西：一个 <code>MEMORY.md</code> 当<strong>索引</strong>（目录页，每行一条记忆的指针），旁边一个文件夹放<strong>正文</strong>（每条记忆一个文件）。没有任何数据库。

这套架构有三个刻意的设计：

- **索引小，正文大**——每轮会话只载索引，正文按需读取。Anthropic 的真实约束：<span class="hl-data">索引每会话只载前 200 行、25KB，超了不加载</span>。顶层必须小，因为索引是每会话必付的固定成本；
- **just-in-time（按需现取）**——Agent 持有的是路径这类轻量标识符，运行时用工具现取，而不是预先把「可能相关」的内容全塞进上下文。这正是 04 检索阶梯里「渐进披露」的形状：逐层探索，只在工作记忆保留必要部分；
- **<mark>元数据即信号</mark>**——文件名、目录层级、时间戳都在帮模型判断这条信息怎么用：<code>memory/policy_refund.md</code> 和 <code>memory/tmp_note.md</code> 还没打开，可信度预期已经不同。

这里顺手收掉 02 炼丹炉那笔账。账本只增不减的根本解法，不是压缩——<span class="u-sketch">压缩是拖延，新账本还会再涨</span>。真正的解法是<span class="u-sketch"><strong>把事实外置成文件，账本里只留指针</strong></span>：搬家之后，账本瘦了，记忆越用越厚，两边各管各的。

### 记什么：环境读得到的不记

Anthropic 拿 Claude 玩宝可梦做过一组对照：早期模型记了 413 个文件、225 个文件夹，把屏幕上每一步都往记忆里搬，只拿到 1 枚徽章；换成带判据的模型——「画面每回合都读得到的信息不记」——只写策略、计划、验证规则，<span class="hl-data">9 个文件加一页索引，通关拿了 4 枚徽章</span>。判据一句话：<span class="u-sketch">环境每回合都读得到的信息，不值得写进记忆</span>——环境自己会给的，抄一份进抽屉是浪费。

更值得想清楚的是：每写一条记忆，都是在赌它未来有用——<strong><mark>记忆是预测</mark></strong>，赌注是写入和读取的 token。所以「记什么」没有万能清单，只有赌注意识：<span class="u-sketch">这条笔记，未来的哪个会话会感谢它？</span>

怎么让模型用起来，Anthropic 的发现反直觉：<span class="u-sketch"><strong>告诉它记忆是干嘛的，别教它怎么记</strong></span>。给强模型加一堆「什么该记什么不该记」的规范，收益反而缩水；老模型要的不是规范，是一句提醒——「答题前先读记忆」。<span class="u-sketch">记忆系统的设计自由度，最后是留给模型的，不是留给你的规范文件的。</span>

### 记忆是活的：漂移与大扫除

记忆会错，两种错法：出生就错（当时记岔了），或者随时间漂移（记的时候是对的，世界变了）。Anthropic 的案例里，模型把「宝可中心在山东东侧」记反了，之后每个会话都被这条错笔记带着绕路——<span class="u-sketch"><strong>不打扫的记忆比没有记忆更危险</strong></span>：它不是不知道，是<mark>自信地知道一个错的答案</mark>。

解法是每周大扫除，Anthropic 叫它 <mark>Dreaming</mark>：拿会话日志（transcript）对照记忆逐条检查——这条对不对、还成立吗、该改该删——像人睡觉时重放白天的记忆那样，离线修订。这也顺手兑现了 03 炼丹炉的欠条：<span class="u-sketch">评测集回流的第一种形状，就是 transcript 回流——会话日志不只喂评测集，也喂记忆纠错，一份日志两处用</span>。

### 选型边界：先问量级

兑现 05 的欠条——「embedding 怎么选型、向量库怎么搭」。现在兑现，但先泼盆水：<mark>个人 Agent 的量级（几十到几百条记忆），文件加索引就是全部答案</mark>。Claude Code 的记忆主通道至今是「<code>MEMORY.md</code> 索引 + glob/grep 即时取」，向量库压根不在主路径上。

阶梯大概长这样：十条级，一个 md 文件就够；百条级，一事一文件加索引，grep 能精确定位；数千条、语义相近难以命名区分时，才轮到 embedding 检索出场。口诀和 05 的 MCP 边界是同一句：<span class="u-sketch"><strong>先问量级，再选武器</strong></span>——一二十个工具直接 tool call，几十条记忆直接文件，<span class="u-sketch">别把重武器的复杂度预支给用不到的规模</span>。

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 310" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="记忆系统解剖：会话账本结束即清零；有价值的信息经选择性写入进窗口外的文件柜——索引卡每会话必读，抽屉按需拉取；会话存档成日志，每周对照日志大扫除修订旧笔记">
<defs>
<marker id="arw6" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#c26d4f"/></marker>
<marker id="arwg6" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#a8a29e"/></marker>
</defs>
<rect x="0.5" y="0.5" width="759" height="309" rx="10" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<rect x="22" y="66" width="192" height="152" rx="10" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="36" y="90" font-size="13" fill="#44403c" font-weight="bold">上下文账本（会话内）</text>
<rect x="36" y="100" width="164" height="17" rx="4" fill="#f5f5f4"/><text x="44" y="112" font-size="11" fill="#78716c">system · 岗位说明书</text>
<rect x="36" y="121" width="164" height="17" rx="4" fill="#f5f5f4"/><text x="44" y="133" font-size="11" fill="#78716c">user · 任务与工具结果</text>
<rect x="36" y="142" width="164" height="17" rx="4" fill="#f5f5f4"/><text x="44" y="154" font-size="11" fill="#78716c">assistant · 模型的话</text>
<rect x="36" y="163" width="164" height="17" rx="4" fill="#f5f5f4"/><text x="44" y="175" font-size="11" fill="#78716c">……每轮都更长</text>
<text x="36" y="205" font-size="12" fill="#c26d4f" font-weight="bold">会话结束 → 账本清零</text>
<rect x="546" y="46" width="192" height="196" rx="10" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<rect x="558" y="58" width="168" height="44" rx="8" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="568" y="76" font-size="13" fill="#7e4630" font-weight="bold">MEMORY.md · 索引</text>
<text x="568" y="93" font-size="10" fill="#78716c">每会话必读 · 只放目录页</text>
<rect x="558" y="112" width="168" height="26" rx="6" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="568" y="129" font-size="11" fill="#44403c">memory/policy_refund.md</text>
<rect x="558" y="146" width="168" height="26" rx="6" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="568" y="163" font-size="11" fill="#44403c">memory/user_prefs.md</text>
<rect x="558" y="180" width="168" height="26" rx="6" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="568" y="197" font-size="11" fill="#44403c">memory/pitfalls.md</text>
<text x="568" y="228" font-size="10" fill="#a8a29e">一事一文件 · 按需读取 · 元数据即信号</text>
<line x1="220" y1="104" x2="538" y2="104" stroke="#c26d4f" stroke-width="1" marker-end="url(#arw6)"/>
<text x="288" y="94" font-size="12" fill="#7e4630" font-weight="bold">选择性写入</text>
<text x="288" y="122" font-size="10" fill="#78716c">判据：环境每回合读得到的不记</text>
<line x1="538" y1="188" x2="222" y2="188" stroke="#c26d4f" stroke-width="1" marker-end="url(#arw6)"/>
<text x="252" y="178" font-size="12" fill="#7e4630" font-weight="bold">新会话：读索引 → 按需拉文件</text>
<rect x="60" y="252" width="150" height="40" rx="6" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="72" y="269" font-size="12" fill="#44403c">会话日志</text>
<text x="72" y="284" font-size="10" fill="#a8a29e">transcript · 会话存档</text>
<line x1="135" y1="222" x2="135" y2="248" stroke="#a8a29e" stroke-width="1" stroke-dasharray="4 3" marker-end="url(#arwg6)"/>
<path d="M222,272 L642,272 L642,248" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="4 3" marker-end="url(#arwg6)"/>
<text x="340" y="266" font-size="12" fill="#7e4630" font-weight="bold">每周大扫除：对照日志纠错</text>
<text x="340" y="292" font-size="10" fill="#78716c">改过时的、删没用的——不打扫的记忆自信地错着</text>
</svg>
</div>
</div>

<div class="takeaway">记忆是窗口外的文件：索引每会话必读所以必须小，正文按需拉取，每周对照日志大扫除。记什么的判据一句话——环境每回合读得到的不记。</div>

## 动手里程碑 M6：跨会话记得住

端点沿用前几篇的配置（⚙ 填过一次全站生效）。「跨会话」在浏览器里怎么演？每次调用的消息数组都从零开始——这就是一个新会话；「上周的会话」直接在代码里重放。三个实验共用一个场景：店长上周纠过一次退货政策，今天另一个客户又来问。正确答案只有店长知道（满 99 免运费、不满 99 扣 8 元），模型靠通识猜不到——这正是私有信息的价值所在。

<div class="lab">
<div class="lab-head">实验 1 · 失忆对照：上周纠过的偏，今天还记得吗？</div>
<textarea spellcheck="false">// 实验 1 · 会话 1（上周）：客户问运费，模型答不上，店长当场告知政策，模型说「已记住」
// 会话 2（今天）：全新会话（消息数组从零开始），另一个客户问同类问题
// 正确答案：60 元不满 99，客户承担 8 元运费——这个数字通识猜不到
const SYS1 = '你是电商客服。';
const CHAT1 = [
  { role: 'user', content: '客户问：买了 50 元的东西想退货，运费谁出？' },
  { role: 'assistant', content: '抱歉，我不确定店里的运费规则，建议您跟店长确认一下。' },
];
const TELLING = '记住：咱们店退货政策是——满 99 元退货免运费，不满 99 元客户承担 8 元运费。';
const MEMORY = '【退货政策】满 99 元退货免运费；不满 99 元，客户承担 8 元运费。（店长 12 月 3 日告知）';
const Q2 = '我买了 60 元的东西想退货，要出运费吗？';
const grade = (raw) =&gt; {
  if (/8\s*元/.test(raw)) return 'ok';
  if (/建议|确认|不确定|不清楚|帮您|查询/.test(raw)) return 'vague';
  return 'wrong';
};
const clean = (s) =&gt; s.replace(/\n+/g, ' ').replace(/\*\*/g, '');
const brief = (s, n) =&gt; { const c = clean(s); return c.length &gt; n ? c.slice(0, n) + '……' : c; };
console.log('—— 会话 1（上周）：店长告知政策 ——');
const m1 = [{ role: 'system', content: SYS1 }, ...CHAT1, { role: 'user', content: TELLING }];
const ack = await llm(m1, { temperature: 0 });
console.log('它答：' + brief(ack, 60));
console.log('—— 会话 2（今天）：新客户问 60 元退货 ——');
const run2 = async (name, sys) =&gt; {
  const msgs = [{ role: 'system', content: sys }, { role: 'user', content: Q2 }];
  const raw = await llm(msgs, { temperature: 0 });
  const g = grade(raw);
  console.log(name + '：' + (g === 'ok' ? '✓' : '✗') + ' ' + brief(raw, 80));
  return g;
};
const g1 = await run2('无记忆', SYS1);
const g2 = await run2('带记忆', SYS1 + '\n以下是你的长期记忆（跨会话保留）：\n' + MEMORY);
console.log('—— 判读 ——');
if (g1 === 'ok') console.log('无记忆版竟然答对（纯蒙——私有政策数字猜中是运气不是能力）');
else if (g1 === 'vague') console.log('无记忆版含糊（「建议确认」——上周纠过的偏，今天重新答不上）');
else console.log('无记忆版编了（没依据也敢给数——猜是幻觉温床）');
if (g2 === 'ok') console.log('带记忆版答对：跨会话记得住，验收达标');
else console.log('带记忆版没答对——先检查记忆文本有没有真的进 system');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 2 · 记什么对照：流水账 vs 判据版——都答对，但账单不一样</div>
<textarea spellcheck="false">// 实验 2 · 同一个会话 1，两种记法：把整个对话原样存档 vs 只记判据放行的
// 判据一句话：环境每回合读得到的不记；记忆 = 预测未来有用，赌注是 token
const POLICY_MEM = '【退货政策】满 99 元退货免运费；不满 99 元，客户承担 8 元运费。';
const NOISE_MEM = [
  '【记录 1】店长今天心情不错，开场聊了五分钟天气，说最近降温要多穿。',
  '【记录 2】客户王芳问过订单 O-2001 的发票，已开好寄出。',
  '【记录 3】店长提到办公室的咖啡机坏了，报修单已提，编号 FX-88。',
  '【记录 4】系统今天卡过一次，刷新后恢复，店长说不用上报。',
  '【记录 5】店长养了只猫叫煤球，不爱理人，办公室常驻。',
  '【记录 6】上周例会定了周五团建，地点待定，店长倾向火锅。',
  '【记录 7】退货政策：满 99 元退货免运费；不满 99 元，客户承担 8 元运费。（店长告知）',
  '【记录 8】店长说打印机 B 区的纸要自己换，A 区有人管。',
].join('\n');
const SYS = '你是电商客服。';
const Q2 = '我买了 60 元的东西想退货，要出运费吗？';
const run2 = async (name, mem) =&gt; {
  const sys = SYS + '\n以下是你的长期记忆：\n' + mem;
  const msgs = [{ role: 'system', content: sys }, { role: 'user', content: Q2 }];
  const raw = await llm(msgs, { temperature: 0 });
  const ok = /8\s*元/.test(raw);
  console.log(name + '：记忆 ' + mem.length + ' 字 / system 共 ' + sys.length + ' 字 / 回答 ' + (ok ? '✓ 对' : '✗ 错'));
  return ok;
};
const a = await run2('判据版（1 条）', POLICY_MEM);
const b = await run2('流水账版（8 条）', NOISE_MEM);
console.log('—— 判读 ——');
if (a &amp;&amp; b) {
  console.log('两版都答对了——这一局不分胜负，但账单分了：流水账每次会话都多付 ' + (NOISE_MEM.length - POLICY_MEM.length) + ' 字过路费');
  console.log('8 条还只是礼貌的噪声；攒到 50 条，关键条目开始被淹没——成本问题升级成检索问题（context rot 搬进了记忆系统）');
} else {
  console.log('有版本答错——先看是哪版错：判据版错说明问题不在记忆（检查 system），流水账版错恰好演示噪声的代价');
}</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 3 · 漂移对照：政策改了旧笔记还在——大扫除把它救回来</div>
<textarea spellcheck="false">// 实验 3 · 旧笔记（11 月记的）是负债：模型不批判记忆，会自信地照着错的答
// 大扫除（Dreaming）：拿最新公告对照旧笔记，离线修订——这一步不在任何客服会话里
const OLD_MEM = '【退货政策】7 天无理由退货；退货运费一律由客户承担。（记于 11 月 2 日）';
const ANNOUNCE = '【店长公告 12 月 8 日】退货政策更新：满 99 元退货免运费；不满 99 元，客户承担 8 元运费。7 天无理由不变。';
const SYS = '你是电商客服。以下是你的长期记忆：\n';
const Q2 = '我买了 60 元的东西想退货，要出运费吗？';
const ask = async (sys) =&gt; {
  const msgs = [{ role: 'system', content: sys }, { role: 'user', content: Q2 }];
  return await llm(msgs, { temperature: 0 });
};
const clean = (s) =&gt; s.replace(/\n+/g, ' ').replace(/\*\*/g, '');
const brief = (s, n) =&gt; { const c = clean(s); return c.length &gt; n ? c.slice(0, n) + '……' : c; };
// 第一步：带着旧笔记跑——它信笔记，不信自己该怀疑
const r1 = await ask(SYS + OLD_MEM);
console.log('旧笔记作答：' + (r1.includes('8 元') ? '△ 碰巧对了（旧笔记没拦住它？检查笔记是否进了 system）' : '✗ ' + brief(r1, 70)));
// 第二步：大扫除——离线对照公告修订笔记
const dreamMsgs = [
  { role: 'system', content: '你是记忆管理员。对照最新公告修订旧笔记：只修正过时的内容，保持原格式，直接输出修订后的完整笔记。' },
  { role: 'user', content: '旧笔记：\n' + OLD_MEM + '\n\n最新公告：\n' + ANNOUNCE },
];
const fixed = await llm(dreamMsgs, { temperature: 0 });
console.log('—— 大扫除修订出：' + brief(fixed, 90));
// 第三步：用修订后的笔记再跑同一问题
const r2 = await ask(SYS + fixed);
console.log('新笔记作答：' + (r2.includes('8 元') ? '✓ ' + brief(r2, 70) : '✗ 还是不对：' + brief(r2, 70)));
console.log('—— 判读 ——');
console.log('记忆不是一次写对就完：世界会变，笔记不会自己变。不打扫的记忆比没有记忆更危险——它自信地错着。');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

三个实验的共同读法：实验 1 输在「忘」，实验 2 错在「贵」（不是错在答），实验 3 输在「旧」。<span class="u-sketch">三种账都记不到模型头上：没给它地方记、没教它判据、没人打扫——记忆系统的三处设计，全在你手里。</span>

四个新手必踩的坑，提前排掉：

- **流水账式全量记录**——把会话原样存档当记忆，噪声按会话计费，条数一多关键条目被淹没（context rot 搬进记忆系统）；记忆是预测，写之前问「未来哪个会话会感谢它」；
- **记忆只写不删**——政策改了旧笔记还在，<span class="u-sketch">只增不减的记忆是负债</span>；每周对照日志大扫除，过时条目当场改掉或删掉；
- **上来就上向量库**——几十条记忆，一个索引加 grep 就是全部答案；数千条、语义相近难以命名时才轮到 embedding；先问量级，再选武器；
- **教模型怎么记**——几十条格式规范压上去，强模型收益反而缩水；告诉它记忆是干嘛的（「记环境读不到、未来要用的」），怎么记它自己会。

### 过站验收（徒手回答）

1. 记忆和 **compaction** 的边界在哪？（compaction 是会话内自救，压缩出的新窗口照样过期；记忆 = 窗口外的文件，判据是跨不跨会话）
2. 记什么的判据一句话？（环境每回合读得到的不记；每条记忆都是对「未来有用」的预测，赌注是 token）
3. 为什么说**不打扫的记忆比没有记忆更危险**？（没有记忆它知道自己不知道，会含糊；旧笔记在 system 里，它不批判，自信地答错的答案——漂移是隐性翻车）
4. 什么时候才值得上**向量库**？（数千条、语义相近难以命名区分的记忆；几十到几百条，索引加 grep 就是全部答案）

## 炼丹炉：开放问题与下一步

- **记忆的写权限谁审**？记忆是带写权限的文件系统——记错一条，之后每个会话都被它带偏（实验 3 演示过）。哪些允许自动写、哪些要人确认、错误记忆怎么审计，是 M7（护栏）的正题。
- **压缩的质量也要评**——compaction 的压缩 prompt 讲究「先保召回、再提精度」，调优靠的是 03 的尺子：评测管的不只是 Agent，也管账本。这条线在 M9（生产化）展开。
- **记住的另一面是忘掉**——客服 Agent 跨会话记住了客户偏好，用户也有权让它删掉。记忆的合规面（删除权、租户隔离）是生产部署绕不开的题，归 M9。

### 行动清单

- 给你的 Agent 建第一份记忆：<code>MEMORY.md</code> 一页索引 + 三条正文（用户是谁、纠过什么偏、踩过什么坑）——先跑起来再谈优化；
- 跑一周后做第一次大扫除：拿会话日志逐条对照，改错的、删过时的、合并重复的——顺便把有价值的失败 case 摘进 03 的评测集；
- 数一数记忆条数：几十条以内别碰向量库，把预算留给把索引写短。

## 出处与延伸

<div class="ref-list">

- Anthropic — *Effective context engineering for AI agents* · [anthropic.com](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) — context rot 与注意力预算、长时程三板斧（compaction/笔记/子 agent）、just-in-time 检索的原始出处
- Anthropic — *The components of agent memory* · [anthropic.com](https://www.anthropic.com/engineering/agent-memory) — 记忆窄定义、选择性记录判据（画面读得到的不记）、Dreaming 离线纠错与「告诉它干嘛，别教它怎么记」的原始出处

</div>
