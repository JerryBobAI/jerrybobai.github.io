---
title: AI 工程师的炼丹之路（四）：先检索再回答
pubDate: 2026-12-10T09:04:00
figure: loupe
cover: /covers/blog-ai-road-04.jpg
tags: [炼丹之路, AI 工程, LLM, RAG, 检索]
summary: 炼丹第四课：把知识库从模型外面接进来。十行检索加一段拼接，让 Agent 先查资料再回答——每个答案带出处，每道题先拉对再答对。
seoDescription: RAG 只要十行检索加一段拼接？让 Agent 先查再答，每个答案带出处——先拉对再答对，知识库就该这么接。
---

<!-- 开篇：炼丹叙事 -->

上一篇你给手里的小 Agent 攒了一把尺子。这一篇先讲我拿这把尺子量出来的一场翻车：我曾把公司全部产品文档整理成上百条要点，一股脑塞进 system prompt，自我感觉在做「全能助手」。评测集一跑，数字很难看——问文档深处的细节，模型开始漏读、串读，答非所问；再往后直接撞上 <mark>context length exceeded</mark>。<span class="u-sketch">塞得越多，答得越差</span>。

后来我把文档拆成小段、每次只检索最相关的两三条拼进去，分数立刻回来了。这个动作就是本篇的主角：<strong><mark>检索增强生成</mark></strong>（RAG，Retrieval-Augmented Generation——先从你自己的资料里查出相关片段，再让模型基于片段回答）。它治的病很具体：<mark>模型没见过你的资料</mark>——01 讲过，知识缺口用检索补，微调灌知识已被实测证伪。

但先记住这一篇最贵的一课，它是生产环境里排第一的 RAG 事故：<strong><span class="u-sketch">坏 RAG 比没有 RAG 更糟</span></strong>。没有 RAG，用户知道模型不知道，会去自己查；检索拉错了片段，模型会基于错的资料一本正经地答错——几个这样的回答就把用户赶回手工检索，而且<strong><mark>信任不可逆</mark></strong>：用户不会回头验证你的系统后来变好了没。

## 理论地图：把「查资料」装进管线

先补一块地基。RAG 的标准管线五步：

- **切块**——把文档切成几百字以内的小段（<mark>chunk</mark>），检索的最小单位；
- **建索引**——给每块算一个「内容指纹」，等检索时快速比对；
- **检索**——用户问题来了，拿问题和每块的指纹算相关度，取最高的几条；
- **拼接**——把选中的片段包上标签（如 <code>&lt;资料&gt;</code>），拼进 prompt；
- **生成**——<span class="u-sketch">模型只依据资料回答，答案天然带出处</span>。

检索这步的「相关度」怎么算？本篇实验 2 用最直白的词面重合打分——能跑通，也是理解检索的起点，但生产的阶梯往上还有三级：<strong>BM25</strong>（关键词检索的老兵：按词频和词的稀有度打分，比逐字重合稳得多）、<strong>embedding 语义检索</strong>（把文本变成向量、用向量距离算相似度——问法与资料用词不同也能对上，实验 3 那种翻车它就不会摔）、<strong>rerank</strong>（重排：先用便宜的检索粗选几十条，再用更强的模型给候选精排，取最好的几条）。<span class="u-sketch">词面快但认死字面，语义活但贵且慢</span>——生产上常见<strong><mark>双路检索</mark></strong>：BM25 与向量检索各取一批候选，融合排序，两路互补盲区。进阶形态进 M5 再展开。

先回答一个绕不开的问题：窗口都百万 token 了，为什么不直接全塞？<strong>小知识库确实该直接塞</strong>——Anthropic 给过诚实边界：<span class="hl-data">资料总量在 20 万 token（约五百页）以内</span>，全文直塞配合缓存是首选，延迟更低、成本更低，根本不用上 RAG。RAG 是给「塞不下」的场景准备的。<span class="u-sketch">塞得下的场景硬上 RAG，是典型的过度工程</span>。塞不下时，全塞有三笔账付不起：

- **钱**——每次调用都重发全部资料，token 费随资料量线性涨；
- **注意力**——01 说过 <mark>context rot</mark>：<span class="u-sketch">token 越多，模型对其中某一条的「注意力」越稀</span>，漏读串读就是这么来的；
- **保鲜**——改一条政策要重新整理整个大 prompt，改不动就永远过时。

管线五步里最容易坏的是<strong>切块</strong>。切得不好，一块内容就「<mark>本地通顺、全局失义</mark>」：Anthropic 给过教科书例子—— chunk 只有一句「营收环比增长 3%」，不写哪家公司、哪个季度；<span class="u-sketch">检索时难以匹配到它，就算检索到，模型也不敢用</span>。拉不中、拉错块都是它的症状，本篇实验 3 会让你亲手撞一次，再亲手翻修。

切坏了怎么办？三层翻修，从便宜到贵：

- **切的时候就别乱切**——按语义边界（章节、段落）下刀，不按硬字数；把「文档标题 > 章节路径」当元数据写进每一块。这能让块不那么孤立，但块天然不知道没切进来的部分说了什么——治标；
- **给每块补上下文（根治）**——Anthropic 的 Contextual Retrieval：切块后让模型读整份文档，给每个 chunk 生成 50-100 token 的场景说明（「本段来自员工手册的年假章节，规定满一年 5 天」），拼在块前面再入库。<span class="hl-data">检索失败率 5.7%→3.7%，加上 BM25 双路检索到 2.9%，再加 rerank 到 1.9%——三级降压，成本只是一次性预处理</span>；
- **检索时带邻居（small-to-big）**——命中的是小块，拼给模型时把它所在的父块或前后邻居一起带上：<span class="u-sketch">小块管检索精度，大块管上下文完整</span>。

<span class="u-sketch">1+2 是标配，3 看场景</span>。

还有 03 的遗产要用：RAG 系统要回答<strong>两个不同的问题</strong>——<strong><mark>拉对了吗</mark></strong>（检索命中率：该找到的那条片段进没进前几名）和<strong><mark>答对了吗</mark></strong>（基于片段的回答质量）。两件事分开量：答错了，先看是没拉对（检索的锅）还是拉对了没答对（模型的锅）——混在一起评，坏了都不知道坏在哪层。

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 300" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="最小 RAG 管线：用户问题先经检索从知识库挑出最相关的两三块，拼接成资料段塞进 prompt，模型只依据资料回答并附出处；全塞方案对照——整个知识库直接进 prompt，token 账和注意力账都贵">
  <rect width="760" height="300" fill="#faf9f6" rx="10" shape-rendering="geometricPrecision"/>
  <defs>
    <marker id="arr4" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="380" y="42" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">最小 RAG：先查资料，再回答</text>
  <g font-family="sans-serif">
    <rect x="30.5" y="90.5" width="110" height="52" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="85" y="113" text-anchor="middle" font-size="14" fill="#44403c">用户问题</text>
    <text x="85" y="131" text-anchor="middle" font-size="10.5" fill="#a8a29e">年假有几天</text>
    <rect x="185.5" y="90.5" width="130" height="52" rx="8" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="250" y="113" text-anchor="middle" font-size="14" fill="#7e4630" font-weight="bold">检索</text>
    <text x="250" y="131" text-anchor="middle" font-size="10.5" fill="#a1705a">只取最相关的 2 条</text>
    <rect x="360.5" y="90.5" width="120" height="52" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="420" y="113" text-anchor="middle" font-size="14" fill="#44403c">拼接</text>
    <text x="420" y="131" text-anchor="middle" font-size="10.5" fill="#a8a29e">包上「资料」标签</text>
    <rect x="525.5" y="90.5" width="115" height="52" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="583" y="113" text-anchor="middle" font-size="14" fill="#44403c">模型回答</text>
    <text x="583" y="131" text-anchor="middle" font-size="10.5" fill="#a8a29e">只依据资料</text>
    <path d="M 141 116 L 184 116" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr4)"/>
    <path d="M 316 116 L 359 116" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr4)"/>
    <path d="M 481 116 L 524 116" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr4)"/>
    <rect x="60.5" y="185.5" width="180" height="52" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="150" y="208" text-anchor="middle" font-size="14" fill="#44403c">知识库</text>
    <text x="150" y="226" text-anchor="middle" font-size="10.5" fill="#a8a29e">切成小段的资料</text>
    <path d="M 150 184 L 215 155 L 240 144" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="3 3" marker-end="url(#arr4)"/>
    <text x="233" y="172" font-size="10.5" fill="#a8a29e">逐块比对</text>
    <rect x="300.5" y="185.5" width="220" height="52" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="410" y="208" text-anchor="middle" font-size="14" fill="#57534e">对照：全塞方案</text>
    <text x="410" y="226" text-anchor="middle" font-size="10.5" fill="#a8a29e">整个知识库每次重发——token 与注意力双贵</text>
    <text x="380" y="284" text-anchor="middle" font-size="12.5" fill="#78716c">答案带出处：模型只依据检索出的片段回答，说得出「依据哪条」</text>
  </g>
</svg>
</div>
</div>

<div class="takeaway">RAG = 切块 + 检索 + 拼接 + 生成——每次只带最相关的几条资料；小知识库全文直塞，塞不下才上检索；答案必须带出处，拉对了没答对要分开评。</div>

## 动手里程碑 M4：给一段真实资料装上检索

实验用一套虚构但贴近真实的「员工手册」——十条政策，每条一两句话，内置在实验代码里。跑完三个实验，你手里就有了一根可以回答手册问题的最小 RAG 管线；把它换成你自己的笔记、公司文档，就是你的第一版知识库问答。端点沿用前几篇的配置（⚙ 填过一次全站生效）。

<div class="lab">
<div class="lab-head">实验 1 · 知识缺口：不塞就编，全塞能对但要算账</div>
<textarea spellcheck="false">// 实验 1 · 同样三个问题：裸问（不塞资料）vs 全塞（十条全进 prompt）
// 观察点 a：裸问时模型是承认不知道，还是一本正经编造（对着输出核手册真值）
// 观察点 b：全塞答对了吗；末尾的 token 账——十条才这么点，一万条呢？
const KB = [
  '【年假】入职满一年享 5 天带薪年假，满三年 10 天，上限 15 天。',
  '【试用期】试用期三个月，考核通过即转正。',
  '【报销】月度报销在提交后 15 个工作日内到账。',
  '【病假】病假需附医院证明，全年带薪病假 10 天。',
  '【调休】工作日加班按 1:1 调休，周末加班按 1:1.5。',
  '【试用期年假】试用期员工不享受年假，转正后按司龄计算。',
  '【五险一金】按北京市标准缴纳，公积金比例 12%。',
  '【远程办公】每周最多申请 2 天远程办公，需提前一天审批。',
  '【体检】每年一次年度体检，司龄满两年增加口腔科项目。',
  '【离职】需提前 30 天提交申请，交接期最长 15 天。',
];
const QS = [
  { q: '试用期是几个月？', key: '三个月' },
  { q: '入职刚满两年的员工，年假有几天？', key: '5 天' },
  { q: '每周可以申请几天远程办公？', key: '2 天' },
];
const sysAll = '你是员工手册助手。只依据下方<手册>回答，手册里没有的就说不知道。\n<手册>\n' + KB.join('\n') + '\n</手册>';
// 打印前剥掉 ** 加粗符号——模型爱用 markdown 格式，而 lab 输出区不渲染 markdown，星号会原样露出
for (const item of QS) {
  const bare = await llm([{ role: 'user', content: '根据员工手册回答：' + item.q + '（不知道就说不知道，别编）' }], { temperature: 0 });
  const full = await llm([
    { role: 'system', content: sysAll },
    { role: 'user', content: item.q },
  ], { temperature: 0 });
  console.log('Q：' + item.q + '（真值应含「' + item.key + '」）');
  console.log('  裸问：' + bare.replace(/\*\*/g, '').trim().slice(0, 60) + '  ← 对着真值自己核：它真知道你司政策，还是蒙的？');
  console.log('  全塞：' + full.replace(/\*\*/g, '').trim().slice(0, 60) + (full.includes(item.key) ? '  ✓ 含真值词' : '  ✗ 不对'));
}
console.log('token 账：手册共 ' + KB.join('').length + ' 字——全塞时每个问题都重发一遍；一万条手册呢？');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 2 · 最小 RAG：十行检索，每次只带最相关的 2 条</div>
<textarea spellcheck="false">// 实验 2 · 检索：按「问题的二字组合在每条手册里出现几次」打分，取前 2 名拼接
// 观察点：每题命中了哪 2 条？拉对了吗？答案带出处吗？token 账比全塞省多少？
// 第二块偶有噪音（如「离职】需提」混进远程办公那题）是正常的——词面分不出谁真相关；
// K 取多大是权衡：取少了漏块，取多了噪音混进来还烧 token——拿评测集定 K，别拍脑袋
const KB = [
  '【年假】入职满一年享 5 天带薪年假，满三年 10 天，上限 15 天。',
  '【试用期】试用期三个月，考核通过即转正。',
  '【报销】月度报销在提交后 15 个工作日内到账。',
  '【病假】病假需附医院证明，全年带薪病假 10 天。',
  '【调休】工作日加班按 1:1 调休，周末加班按 1:1.5。',
  '【试用期年假】试用期员工不享受年假，转正后按司龄计算。',
  '【五险一金】按北京市标准缴纳，公积金比例 12%。',
  '【远程办公】每周最多申请 2 天远程办公，需提前一天审批。',
  '【体检】每年一次年度体检，司龄满两年增加口腔科项目。',
  '【离职】需提前 30 天提交申请，交接期最长 15 天。',
];
const QS = [
  { q: '试用期是几个月？', key: '三个月' },
  { q: '入职刚满两年的员工，年假有几天？', key: '5 天' },
  { q: '每周可以申请几天远程办公？', key: '2 天' },
];
const grams = (s) => { const c = s.replace(/[，。？、\s]/g, ''); const g = []; for (let i = 0; i < c.length - 1; i++) g.push(c.slice(i, i + 2)); return g; };
const score = (q, t) => grams(q).filter(x => t.includes(x)).length;
const retrieve = (q, k) => KB.map(t => ({ t, s: score(q, t) })).sort((a, b) => b.s - a.s).slice(0, k);
let hitChars = 0;
for (const item of QS) {
  const hits = retrieve(item.q, 2);
  hitChars += hits.reduce((n, h) => n + h.t.length, 0);
  console.log('Q：' + item.q);
  console.log('  检索命中：' + hits.map(h => h.t.slice(1, 6) + '(分' + h.s + ')').join('、'));
  const r = await llm([
    { role: 'system', content: '你是员工手册助手。只依据下方<资料>回答，并注明依据了哪一条；资料里没有的就说不知道。\n<资料>\n' + hits.map(h => h.t).join('\n') + '\n</资料>' },
    { role: 'user', content: item.q },
  ], { temperature: 0 });
  console.log('  回答：' + r.replace(/\*\*/g, '').trim().slice(0, 80) + (r.includes(item.key) ? '  ✓' : '  ✗'));
}
const allChars = KB.join('').length;
console.log('token 账：全塞每题约 ' + allChars + ' 字，检索每题约 ' + Math.round(hitChars / QS.length) + ' 字——十条就省八成，一万条省九成九');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 3 · 检索翻车与翻修：问题改写（Two-Step）</div>
<textarea spellcheck="false">// 实验 3 · 问法与手册用词不重合时，词面检索会拉错块——先改写问题再检索
// 观察点 a：朴素检索给「垫付的钱啥时候能回来」打分——手册里写的是「报销」「到账」，
//   一个二字组合都对不上，十块全是 0 分；看检索还是会硬选前 2 条（哪两条？），模型只能答不知道
// 观察点 b：先让模型把问题改写成手册的用词，再检索——命中【报销】了吗？答案变了吗？
// 若改写后仍 0 分：看改写结果里有没有手册用词（报销/到账），没有就在改写提示里补上领域词
const KB = [
  '【年假】入职满一年享 5 天带薪年假，满三年 10 天，上限 15 天。',
  '【试用期】试用期三个月，考核通过即转正。',
  '【报销】月度报销在提交后 15 个工作日内到账。',
  '【病假】病假需附医院证明，全年带薪病假 10 天。',
  '【调休】工作日加班按 1:1 调休，周末加班按 1:1.5。',
  '【试用期年假】试用期员工不享受年假，转正后按司龄计算。',
  '【五险一金】按北京市标准缴纳，公积金比例 12%。',
  '【远程办公】每周最多申请 2 天远程办公，需提前一天审批。',
  '【体检】每年一次年度体检，司龄满两年增加口腔科项目。',
  '【离职】需提前 30 天提交申请，交接期最长 15 天。',
];
const q = '垫付的钱啥时候能回来？';
const grams = (s) => { const c = s.replace(/[，。？、\s]/g, ''); const g = []; for (let i = 0; i < c.length - 1; i++) g.push(c.slice(i, i + 2)); return g; };
const score = (q, t) => grams(q).filter(x => t.includes(x)).length;
const retrieve = (q, k) => KB.map(t => ({ t, s: score(q, t) })).sort((a, b) => b.s - a.s).slice(0, k);
const answer = async (q) => {
  const hits = retrieve(q, 2);
  console.log('  检索命中：' + hits.map(h => h.t.slice(1, 6) + '(分' + h.s + ')').join('、'));
  const r = await llm([
    { role: 'system', content: '你是员工手册助手。只依据下方<资料>回答；资料里没有的就说不知道。\n<资料>\n' + hits.map(h => h.t).join('\n') + '\n</资料>' },
    { role: 'user', content: q },
  ], { temperature: 0 });
  console.log('  回答：' + r.replace(/\*\*/g, '').trim().slice(0, 70) + (r.includes('15 个工作日') ? '  ✓ 答对' : '  ✗'));
  return r;
};
console.log('a）朴素检索，直接答「' + q + '」');
await answer(q);
console.log('b）先改写成手册用词，再检索再答');
const rw = await llm([{ role: 'user', content: '员工手册里有「报销」「到账」「审批」这些章节。把下面这个用户问题改写成手册里最可能出现的说法，只输出改写后的问题本身：\n' + q }], { temperature: 0 });
console.log('  改写为：' + rw.trim());
await answer(rw.trim());</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

四个新手必踩的坑，提前排掉：

- **不分层评估**——答错了就骂模型。先查检索命中：该找到的那条进前几名没有？没进，<span class="u-sketch">是切块或检索的锅，换更强的模型也救不了</span>；
- **把 chunk 切碎**——按硬字数切，「本地通顺、全局失义」：一条块缺了「谁、什么时候」的上下文，检索和回答两头受损。切完自查：每块单独读，知道它在说什么吗？翻修三层见理论地图；
- **忘了直塞边界**——资料不足五百页就老老实实全文塞，硬上 RAG 多出检索层，多出的是新的出错点；
- **检索拉错还硬答**——实验 3 那种「问法与资料用词不重合」是常态，<span class="u-sketch">改写问题是最便宜的第一层翻修，再往上是换语义检索（向量库），不是换更强的模型</span>。

### 过站验收（徒手回答）

1. 知识库多小的时候**不用上 RAG**？为什么直塞反而更快更便宜？（约五百页以内；少一层检索出错点，缓存后延迟与成本都更低）
2. <strong>「本地通顺、全局失义」</strong>是什么？它会同时伤哪两步？（chunk 缺「谁、什么时候」的上下文；检索匹配不中 + 模型不敢用）
3. RAG 要**分开量的两个问题**是什么？（拉对了吗——检索命中率；答对了吗——回答质量）
4. 「坏 RAG 比没有 RAG 更糟」的机制是什么？为什么说**信任不可逆**？（检索拉错→模型自信答错；用户不会回头验证系统后来变好了）

## 炼丹炉：开放问题与下一步

- **词面检索的天花板在哪**？实验 2 的二字重合只认字面——「怎么把卡」查不到「故障排查」。语义检索（embedding，把文本变成可算相似度的向量）是正解，什么时候值得为它引入向量库，是 M5（工具）的引子；
- **chunk 的场景说明怎么维护**？给每块补上下文，等于每块多跑一次模型调用——资料更新时，哪些块的说明要重新生成？增量更新的账是 M6（记忆）的前菜；
- **资料会过时**——改一条政策，库里哪些块要重做？向量库的更新与版本化是 M6（记忆）的前菜；
- **<mark>上下文账本</mark>只增不减**（02 留的老问题）——本篇的检索只解决「知识从哪来」；账本本身的压缩与裁剪——哪些消息可以摘要掉、哪些必须原样保留——是 M6（记忆）的主线。

### 行动清单

- 把 KB 数组换成你自己的真实资料（笔记、文档、FAQ 都行），重跑三个实验——能答对、带出处，就是你的第一版知识库问答；
- 用 03 的方法给你的知识库问答攒一把尺子：三五个知识题 + 「含真值词」判分，改动前后各跑一遍；
- 数一次 token 账：全塞 vs 检索，每个问题的开销差多少——<span class="u-sketch">这个数字决定了你什么时候必须上检索</span>。

## 出处与延伸

<div class="ref-list">

- Anthropic — *Introducing Contextual Retrieval* · [anthropic.com](https://www.anthropic.com/research/contextual-retrieval) — 「本地通顺、全局失义」失效模式、20 万 token 直塞边界与 Contextual Retrieval 定量数据（失败率 5.7%→1.9%）的出处
- Sabrine Bendimerad — *Six Lessons Learned Building RAG Systems in Production* · [towardsdatascience.com](https://towardsdatascience.com/six-lessons-learned-building-rag-systems-in-production) — 「坏 RAG 比没有 RAG 更糟」与分层评估、从低配起步的六课复盘

</div>
