---
title: AI 工程师的炼丹之路（三）：改动前先跑
pubDate: 2026-12-10T09:03:00
figure: sieve
cover: /covers/blog-ai-road-03.jpg
tags: [炼丹之路, AI 工程, LLM, Agent, 评测]
summary: 炼丹第三课：把「感觉变好了」变成「数字变好了」。十题回归集加三档判分器，改动前先跑基线——这一步是 AI 工程和玄学的分界线。
seoDescription: 「感觉变好了」不算数——十题回归集加三档判分器，改动前先跑基线。这是 AI 工程和玄学的分界线，最便宜的保险。
---

<!-- 开篇：炼丹叙事 -->

上一篇结尾我让你把 FINAL 的对错记下来。如果你真记了，手里已经有几行对错记录——那就是评测集的种子。这一篇把它变成一把尺子。

先讲我盲改炸过的坑。有一次我改客服 prompt，加了一段「语气更礼貌」的要求，随手抽测两个 case 都变好了，上线。第二天退款场景的格式遵守率掉了三成——「更礼貌」的代价是话变多，话一多就不守格式。没有评测集的日子里，这种事我摊上过不止一次：每次改动的效果全靠「我觉得」，而<span class="u-sketch"><strong>「我觉得」在 LLM 面前是最不可靠的仪器</strong></span>——01 讲过 temperature=0 都不稳定，你抽测的那两个 case，抽样本身就是赌博。

## 理论地图：评测是把感觉变成数字

很多人被「评测」（evals）这个词吓住，以为那是实验室里几百道题的大工程。起步的评测集小得可怜：一个固定的输入数组，加一个判分函数，十道题就够开工。它的价值不在题多，在<strong>固定</strong>——今天跑是这十题，下个月改完 prompt 再跑还是这十题，两次的分数才可比。这就是软件工程里用了几十年的<mark>回归测试</mark>思维，原样平移到 LLM 上：改动前先跑一遍拿基线，改动后再跑一遍，对比通过率。<span class="u-sketch"><strong>改动前先跑——这是 AI 工程和玄学的分界线</strong></span>。

<mark>判分器</mark>（判「这题算不算过」的那段代码）分三档，各管各的场景：

| 判分器 | 判什么 | 代价与坑 |
|---|---|---|
| 精确匹配 | 输出 === 标准答案 | 零成本但脆：多个空格、多个字都算错 |
| 规则 / 包含 | 关键词、正则、长度 | 便宜且稳，分类类输出的主力 |
| LLM-as-judge | 再调一次模型判「对 / 错」 | 通用（开放回答也能判），但每题多一次调用，且判卷模型自己也有偏差 |

三档不是越贵越好——<span class="u-sketch">判分器一换，结论就跟着换</span>。模型输出干净时（每题只输出类别词）三档会同分，精确匹配无罚可扣；输出一变花，三档立刻拉开：<span class="hl-data">输出带个前缀，精确匹配先掉；输出换个说法（语义对字面不同），规则匹配掉、LLM 判卷稳住</span>。选判分器跟选模型一样，是产品决策。

还有 01 留的那个问题：「temp=0 输出都不完全确定，那评测怎么可复现？」答案是<strong>不看单次，看分布</strong>：同一套题跑三轮，分数在一个范围里晃——<span class="u-sketch">涨的幅度没超出这个范围，就当它是噪音</span>。<span class="u-sketch">单次跑分会骗你，分布不会</span>。

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 300" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="开发时循环：改动跑评测集判分对比基线，达标上线不达标回滚，02 的 loop 在线上跑这个 loop 在每次改动前跑">
  <rect width="760" height="300" fill="#faf9f6" rx="10" shape-rendering="geometricPrecision"/>
  <defs>
    <marker id="arr3" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="380" y="42" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">改动前先跑：开发时循环</text>
  <g font-family="sans-serif">
    <rect x="40.5" y="90.5" width="130" height="56" rx="8" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="105" y="114" text-anchor="middle" font-size="14" fill="#7e4630" font-weight="bold">改动</text>
    <text x="105" y="133" text-anchor="middle" font-size="10.5" fill="#a1705a">一次只改一处</text>
    <rect x="215.5" y="90.5" width="135" height="56" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="283" y="114" text-anchor="middle" font-size="14" fill="#44403c">跑评测集</text>
    <text x="283" y="133" text-anchor="middle" font-size="10.5" fill="#a8a29e">10 题固定输入</text>
    <rect x="395.5" y="90.5" width="130" height="56" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="460" y="114" text-anchor="middle" font-size="14" fill="#44403c">判分器打分</text>
    <text x="460" y="133" text-anchor="middle" font-size="10.5" fill="#a8a29e">三档选一档</text>
    <rect x="570.5" y="90.5" width="150" height="56" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="645" y="114" text-anchor="middle" font-size="14" fill="#44403c">对比基线</text>
    <text x="645" y="133" text-anchor="middle" font-size="10.5" fill="#a8a29e">涨跌一目了然</text>
    <path d="M 171 118 L 214 118" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr3)"/>
    <path d="M 351 118 L 394 118" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr3)"/>
    <path d="M 526 118 L 569 118" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr3)"/>
    <rect x="500.5" y="190.5" width="110" height="44" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="555" y="212" text-anchor="middle" font-size="13.5" fill="#57534e">涨 → 上线</text>
    <rect x="160.5" y="190.5" width="140" height="44" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="230" y="212" text-anchor="middle" font-size="13.5" fill="#57534e">跌 → 回滚再改</text>
    <path d="M 645 147 L 645 210 L 612 210" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr3)"/>
    <text x="654" y="180" font-size="10.5" fill="#a1705a">涨</text>
    <path d="M 600 147 L 600 168 L 230 168 L 230 190" fill="none" stroke="#a8a29e" stroke-width="1" marker-end="url(#arr3)"/>
    <text x="420" y="162" font-size="10.5" fill="#a8a29e">跌</text>
    <path d="M 230 234 L 230 262 L 105 262 L 105 150" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="3 3" marker-end="url(#arr3)"/>
    <text x="160" y="258" font-size="10.5" fill="#a8a29e">再改</text>
    <text x="380" y="284" text-anchor="middle" font-size="12.5" fill="#78716c">02 的 loop 在线上跑，这个 loop 在每次改动前跑——一个是运行时，一个是开发时</text>
  </g>
</svg>
</div>
</div>

<div class="takeaway">评测集 = 固定输入 + 判分函数，十题起步；改动前先跑基线，改动后再跑，涨了才上线——把「我觉得」换成「9/10 比 8/10 好」。</div>

## 动手里程碑 M3：给你的任务攒一把尺子

端点沿用前两篇的配置。三个实验用同一套题层层递进：先看判分器怎么选，再亲手跑一次「改动前先跑」，最后测出你自己的波动范围。任务是电商客服的意图分类（退款 / 换货 / 咨询 / 其他）——十道题里近一半是故意刁钻的：情绪干扰、规则咨询、表面词陷阱。全都能答对的评测集没有区分度，等于没有。

<div class="lab">
<div class="lab-head">实验 1 · 同一批输出，三个判分器</div>
<textarea spellcheck="false">// 实验 1 · 同一批模型输出，三个判分器打分——判分器本身是产品决策
// 观察点：三个分数一样吗？判分器一换，结论跟着变
// 三档同分 = 你的输出够干净（每题都只有类别词）；把 temperature 调到 1 或换个弱模型再跑，
// 输出一变花（带前缀 / 换说法）三档立刻拉开：精确先掉、判卷最稳
const RAW = '这东西用了三天就掉漆了，我要退了它|退款\n尺码拍小了一码，能换个大一号的吗|换货\n这个款还有库存吗，什么时候发货|咨询\n你们这是什么破店，东西烂成这样，我要退钱！|退款\n运费险怎么用啊，我退货要自己出运费吗|咨询\n发票抬头写错了，麻烦重开一下|其他\n上次买的用着不错，再买一件有优惠吗|咨询\n帮我查下物流，三天了一直没动|咨询\n当时客服说七天无理由，现在第六天还能退吗|咨询\n太棒了！再买两件送朋友|其他';
const CASES = RAW.split('\n').map(l => { const [q, want] = l.split('|'); return { q, want }; });
const outs = [];
for (const c of CASES) {
  const o = await llm([{ role: 'user', content: '用户消息：「' + c.q + '」\n只输出一个词：退款 / 换货 / 咨询 / 其他' }], { temperature: 0 });
  outs.push(o.trim());
}
const exact = outs.filter((o, i) => o === CASES[i].want).length;
const soft = outs.filter((o, i) => o.includes(CASES[i].want)).length;
let judged = 0;
for (let i = 0; i < CASES.length; i++) {
  const v = await llm([
    { role: 'system', content: '你是判卷员。模型输出与标准答案意思一致就回答「对」，否则回答「错」。只回答一个字。' },
    { role: 'user', content: '标准答案：' + CASES[i].want + '\n模型输出：' + outs[i] },
  ], { temperature: 0 });
  if (v.trim().startsWith('对')) judged++;
}
console.log('模型输出：' + outs.join('、'));
console.log('精确匹配：' + exact + '/10');
console.log('包含匹配：' + soft + '/10');
console.log('LLM 判卷：' + judged + '/10');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 2 · 盲改 vs 有数字的改</div>
<textarea spellcheck="false">// 实验 2 · 一次只改一处，改动前后各跑一遍——这就是「改动前先跑」
// 观察点：加一条规则后，通过率是涨是跌？改对了还是改坏了，数字说话
const RAW = '这东西用了三天就掉漆了，我要退了它|退款\n尺码拍小了一码，能换个大一号的吗|换货\n这个款还有库存吗，什么时候发货|咨询\n你们这是什么破店，东西烂成这样，我要退钱！|退款\n运费险怎么用啊，我退货要自己出运费吗|咨询\n发票抬头写错了，麻烦重开一下|其他\n上次买的用着不错，再买一件有优惠吗|咨询\n帮我查下物流，三天了一直没动|咨询\n当时客服说七天无理由，现在第六天还能退吗|咨询\n太棒了！再买两件送朋友|其他';
const CASES = RAW.split('\n').map(l => { const [q, want] = l.split('|'); return { q, want }; });
const run = async (extra) => {
  let pass = 0;
  for (const c of CASES) {
    const out = await llm([
      { role: 'system', content: '你是电商客服的意图分类器，只输出一个词：退款 / 换货 / 咨询 / 其他。' + extra },
      { role: 'user', content: '用户消息：「' + c.q + '」' },
    ], { temperature: 0 });
    if (out.trim().includes(c.want)) pass++;
  }
  return pass;
};
const base = await run('');
console.log('基线：' + base + '/10');
const improved = await run('注意：带情绪但表达退款诉求的算退款；问规则和流程的算咨询。');
console.log('加一条规则后：' + improved + '/10');
console.log(improved > base ? '✓ 涨了 ' + (improved - base) + ' 分，改对了' : improved < base ? '✗ 跌了，回滚这条改动' : '— 没变化，这条改动白做');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 3 · 单次跑分会骗你</div>
<textarea spellcheck="false">// 实验 3 · 同一套题跑 3 轮看波动——回答 01 留的问题「评测怎么可复现」
// 观察点：三轮分数在多大范围里晃？涨跌幅小于波动幅度的改动就是噪音
const RAW = '这东西用了三天就掉漆了，我要退了它|退款\n尺码拍小了一码，能换个大一号的吗|换货\n这个款还有库存吗，什么时候发货|咨询\n你们这是什么破店，东西烂成这样，我要退钱！|退款\n运费险怎么用啊，我退货要自己出运费吗|咨询\n发票抬头写错了，麻烦重开一下|其他\n上次买的用着不错，再买一件有优惠吗|咨询\n帮我查下物流，三天了一直没动|咨询\n当时客服说七天无理由，现在第六天还能退吗|咨询\n太棒了！再买两件送朋友|其他';
const CASES = RAW.split('\n').map(l => { const [q, want] = l.split('|'); return { q, want }; });
const scores = [];
for (let r = 1; r <= 3; r++) {
  let pass = 0;
  for (const c of CASES) {
    const out = await llm([{ role: 'user', content: '用户消息：「' + c.q + '」\n只输出一个词：退款 / 换货 / 咨询 / 其他' }], { temperature: 0 });
    if (out.trim().includes(c.want)) pass++;
  }
  scores.push(pass);
  console.log('第 ' + r + ' 轮：' + pass + '/10');
}
console.log('波动范围：' + Math.min(...scores) + '~' + Math.max(...scores) + '——涨跌幅小于波动幅度的改动，别急着高兴');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

四个新手必踩的坑，提前排掉：

- **题目全出得太简单**，人人 10/10——<mark>没有区分度的评测集等于没有</mark>，情绪干扰、规则咨询这类边界题才是尺子的刻度；
- **judge 的 prompt 写得太松**（「基本对就算对」）——分数虚高，判卷 prompt 本身也要被评测管着；
- **拿评测题当 few-shot 例子塞进 system**——评测题泄漏进 prompt，分数漂亮、上线翻车；
- **一次改三处**——涨了不知道归功谁，跌了不知道怪谁，<span class="u-sketch">实验 2 注释里那句「一次只改一处」是纪律不是建议</span>。

### 过站验收（徒手回答）

1. **判分器三档**各自的代价？（零成本但脆 / 便宜平衡 / 通用但有成本与自身偏差）
2. 为什么**单次跑分不可信**？两招缓解？（模型本身不稳定；温度锁 0 + 多轮看分布）
3. **评测泄漏**是什么，后果是什么？（评测题混进 prompt → 分数虚高、上线翻车）
4. 改动后**涨了 1 分**，能直接下结论吗？（先看实验 3 的波动范围，涨幅小于波动就是噪音）

## 炼丹炉：开放问题与下一步

- **10 题覆盖不了长尾怎么办**（长尾 = 真实用户里那些少数但千奇百怪的 case）？线上真实用坏的 case 应该回流进评测集——<span class="u-sketch">评测集是活的</span>，这条线在 M6（记忆）与 M9（生产化）展开。
- **judge 该用更强的模型吗**？判得更准但每题更贵——判卷成本与偏差的权衡是 M9（模型路由）的引子。
- **评测集会<mark>腐化</mark>吗**？产品改版、话术更新，老题会失效——多久复审一次，是 M9 的议题。

### 行动清单

- 把实验 1 的十道题换成你工作里的真实任务，攒你自己的第一把尺子；
- 跑一次基线，把分数记在评测集同一个文件里——<span class="u-sketch">分数离开题目就没意义</span>；
- 下次想改 prompt 时，<span class="u-sketch">逼自己先跑基线再动手</span>——「改动前先跑」从这一篇起成为肌肉记忆。

## 出处与延伸

<div class="ref-list">

- Anthropic — *Define success criteria and build evaluations* · [platform.claude.com](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests) — 判分类型（代码判分/人工/LLM 判卷）与评测集设计的官方实践源

</div>
