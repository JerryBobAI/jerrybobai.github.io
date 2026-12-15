---
title: 陶哲轩说的去技能化，为什么先废的反而是老手
pubDate: 2026-12-14T22:45
tags: [AI, 去技能化, 工程能力, 方法论, 认知]
summary: 陶哲轩警告用 AI 最危险的副作用是去技能化，崩塌最隐蔽的恰恰是老手。五项手感体检表当场测自己——徒手写只拿 3 分——收进一条公式：能力 = 认知 × 摩擦。
seoDescription: 陶哲轩警告去技能化：崩塌最隐蔽的恰恰是老手——存量手感给「我还在行」错觉。五项手感体检表当场自测，徒手写 3 分难看项自曝，解法是四条带摩擦的习惯：先预测再对照、bug 先立假设、定期徒手、输出倒逼。
origin: 原创
figure: sieve
cover: /covers/blog-tao-deskilling.jpg
---

<div class="fig-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 262" font-family="PingFang SC, sans-serif">
  <rect x="0.5" y="0.5" width="679" height="261" rx="10" fill="#faf9f6" stroke="#d6d3cd" shape-rendering="geometricPrecision"/>
  <text x="26" y="34" font-size="13" fill="#44403c" font-weight="bold">手感体检表（满分 10）</text>
  <text x="616" y="34" font-size="10" fill="#a8a29e" text-anchor="end">AI 时代工程能力五项</text>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="48" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="68">徒手写</text>
    <text x="118" y="68" font-size="10" fill="#78716c">不开 AI，从零写一段能跑的代码</text>
    <rect x="596" y="54" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="68" font-size="11" fill="#c26d4f" text-anchor="middle" font-weight="bold">?</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="88" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="108">先预测再对照</text>
    <text x="118" y="108" font-size="10" fill="#78716c">AI 给方案前，先想自己会怎么写、哪里会错</text>
    <rect x="596" y="94" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="108" font-size="11" fill="#c26d4f" text-anchor="middle" font-weight="bold">?</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="128" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="148">独立调试</text>
    <text x="118" y="148" font-size="10" fill="#78716c">bug 先自己立假设，再动用 AI</text>
    <rect x="596" y="134" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="148" font-size="11" fill="#c26d4f" text-anchor="middle" font-weight="bold">?</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="168" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="188">架构判断</text>
    <text x="118" y="188" font-size="10" fill="#78716c">能识破 AI 的过度工程与错误方案</text>
    <rect x="596" y="174" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="188" font-size="11" fill="#c26d4f" text-anchor="middle" font-weight="bold">?</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="208" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="228">输出倒逼</text>
    <text x="118" y="228" font-size="10" fill="#78716c">读完必写，用输出检验理解</text>
    <rect x="596" y="214" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="228" font-size="11" fill="#c26d4f" text-anchor="middle" font-weight="bold">?</text>
  </g>
  <text x="340" y="256" font-size="10" fill="#a8a29e" text-anchor="middle">分数空着——文末揭晓作者自己的成绩，有一项很难看</text>
</svg>
</div>

写了十几年代码的人，比新手废得更快——陶哲轩给这件事起了名字：<mark>去技能化</mark>。

先钉口径：我这儿的素材是 World Science Festival 一段 44 秒访谈的中文转述切片，原访谈没看全。下面凡是陶哲轩的话，都按转述对待，不当原文引用。转述的大意是：用 AI 最危险的副作用就是技能退化，哪怕手写代码干了十来年，习惯了让 AI 替你生成，手动编程能力也会很快丧失——他把这叫去技能化。

但陶哲轩自己不反 AI。他是数学界把 AI 用得最重的人之一——用 Lean 做形式化证明，用 AI 辅助推导。警告恰恰从最深度的使用者嘴里说出来，这比旁观者的焦虑有分量得多。

同一晚我还刷到另一条帖子，讲《认知觉醒》里的道理：光有输入不够，关键在行动，读书和实践要螺旋上升。两条内容八竿子打不着，我却觉得它们在说同一件事——这个暂且按下，文末收。

这篇文章干三件事：把「废掉」的机制讲清楚（为什么老手反而更危险）；给一份别人已经采集到的证据；然后把我自己放进一张五项手感体检表当场测——文末揭晓分数，<mark>有一项很难看</mark>。这张表你也可以拿去测自己。

## 一、「废掉」的机制：一条肌肉管两件事

所谓手感，是脑子里长出来的一个<mark>内部模型</mark>：写多了才知道哪里容易错，调多了才有「这 bug 大概出在哪」的直觉。而这个模型的生长方式只有一种——<mark>预测、犯错、修正</mark>的循环。自己敲代码，错在自己手上，修正也发生在自己脑子里，模型于是越磨越准。

AI 把这个循环外包了。代码由 AI 生成，错误发生在 AI 那边，修正也由 AI 完成——整个过程你只做一件事：看结果，说「行」或「不行」。结果又快又漂亮，但那个费劲的循环你一次都没经历。<span class="u-sketch">摩擦没了，模型就不再生长</span>。

<div class="fig-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 310" font-family="PingFang SC, sans-serif">
  <rect x="0.5" y="0.5" width="679" height="309" rx="10" fill="#faf9f6" stroke="#d6d3cd" shape-rendering="geometricPrecision"/>
  <text x="26" y="32" font-size="12" fill="#44403c" font-weight="bold">徒手写：循环长在你身上</text>
  <g>
    <rect x="36" y="46" width="128" height="36" rx="6" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="100" y="69" font-size="12" fill="#7e4630" text-anchor="middle" font-weight="bold">预测</text>
    <rect x="196" y="46" width="128" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="260" y="69" font-size="12" fill="#44403c" text-anchor="middle">动手写</text>
    <rect x="356" y="46" width="128" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="420" y="69" font-size="12" fill="#44403c" text-anchor="middle">犯错</text>
    <rect x="516" y="46" width="128" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="580" y="69" font-size="12" fill="#44403c" text-anchor="middle">修正</text>
    <g stroke="#c26d4f" stroke-width="1" fill="none">
      <line x1="164" y1="64" x2="192" y2="64"/><path d="M192 64 l-3.5 -2.5 M192 64 l-3.5 2.5"/>
      <line x1="324" y1="64" x2="352" y2="64"/><path d="M352 64 l-3.5 -2.5 M352 64 l-3.5 2.5"/>
      <line x1="484" y1="64" x2="512" y2="64"/><path d="M512 64 l-3.5 -2.5 M512 64 l-3.5 2.5"/>
      <path d="M580 82 L580 102 L100 102 L100 88" stroke-dasharray="4 3"/>
      <path d="M100 88 l-2.5 4 M100 88 l2.5 4"/>
    </g>
    <text x="340" y="122" font-size="10" fill="#7e4630" text-anchor="middle" font-weight="bold">每一圈，内部模型 +1</text>
  </g>
  <line x1="26" y1="140" x2="654" y2="140" stroke="#d6d3cd" stroke-width="1"/>
  <text x="26" y="166" font-size="12" fill="#44403c" font-weight="bold">AI 代替写：循环长在它身上</text>
  <g>
    <rect x="36" y="182" width="136" height="64" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="104" y="210" font-size="13" fill="#44403c" text-anchor="middle" font-weight="bold">你</text>
    <text x="104" y="232" font-size="10" fill="#78716c" text-anchor="middle">说「行」或「不行」</text>
    <g stroke="#a8a29e" stroke-width="1" fill="none">
      <line x1="172" y1="204" x2="206" y2="204"/><path d="M206 204 l-3.5 -2.5 M206 204 l-3.5 2.5"/>
      <text x="190" y="196" font-size="9" fill="#a8a29e" text-anchor="middle" stroke="none">需求</text>
      <line x1="206" y1="232" x2="172" y2="232" stroke-dasharray="3 2"/><path d="M172 232 l3.5 -2.5 M172 232 l3.5 2.5"/>
      <text x="190" y="246" font-size="9" fill="#a8a29e" text-anchor="middle" stroke="none">结果</text>
    </g>
    <rect x="216" y="182" width="428" height="64" rx="6" fill="#f2e7d2" stroke="#c26d4f"/>
    <rect x="406" y="172" width="40" height="20" rx="10" fill="#7e4630"/>
    <text x="426" y="186" font-size="11" fill="#ffffff" text-anchor="middle" font-weight="bold">AI</text>
    <g font-size="11">
      <rect x="244" y="204" width="92" height="28" rx="14" fill="#ffffff" stroke="#c26d4f"/>
      <text x="290" y="222" fill="#7e4630" text-anchor="middle">预测</text>
      <rect x="356" y="204" width="92" height="28" rx="14" fill="#ffffff" stroke="#c26d4f"/>
      <text x="402" y="222" fill="#7e4630" text-anchor="middle">犯错</text>
      <rect x="468" y="204" width="116" height="28" rx="14" fill="#ffffff" stroke="#c26d4f"/>
      <text x="526" y="222" fill="#7e4630" text-anchor="middle">自己修正</text>
    </g>
    <g stroke="#c26d4f" stroke-width="1" fill="none">
      <line x1="336" y1="218" x2="352" y2="218"/><path d="M352 218 l-3.5 -2.5 M352 218 l-3.5 2.5"/>
      <line x1="448" y1="218" x2="464" y2="218"/><path d="M464 218 l-3.5 -2.5 M464 218 l-3.5 2.5"/>
      <path d="M526 232 L526 240 L290 240 L290 234" stroke-dasharray="3 2"/>
      <path d="M290 234 l-2.5 3.5 M290 234 l2.5 3.5"/>
    </g>
  </g>
  <text x="430" y="270" font-size="10" fill="#a8a29e" text-anchor="middle">整个循环在黑盒里跑完，你只收到结果</text>
  <text x="340" y="296" font-size="11" fill="#44403c" text-anchor="middle" font-weight="bold">错误发生在谁手上，手感就长在谁的脑子里</text>
</svg>
</div>

用 AI 的过程还会让你以为自己还在成长。你保留了<mark>评价力</mark>——看得懂代码好坏、能判断方案对错；萎缩的是<mark>生成力</mark>——徒手做出来的能力。多数人感觉不到这个替换，因为评价力一直在工作，它每天都在给你「我还行」的信号。

但评价力和生成力不是两条独立肌肉——<span class="u-sketch">没亲手做过，就评不准</span>。一个从没自己写过密码校验逻辑的人，看到 AI 生成的校验代码，很难凭空知道边界条件漏了哪个；一个徒手调过一百个 bug 的人，扫一眼就知道 AI 的日志分析哪里不对劲。生成力是评价力的地基——地基萎缩了，评价力也跟着失准，只是慢半拍，不容易察觉。失准之后会发生什么？你只能全信 AI 的输出。到这一步，人就真的从工程师滑成了操作员：按按钮，收结果，不再能判断。

所以「老手废得更快」并不是说老手的肌肉萎缩速度超过新手——新手本来就没长出来，无所谓萎缩。老手的崩塌更隐蔽在另一处：**存量手感制造「我还在行」的错觉，让他跳过验证的动作比新手更随便**。新手用 AI 时还战战兢兢逐行看，老手扫一眼就说「这结构没问题」——判断的依据是十几年前的手感，检查的动作却是糊弄的。HN 上讨论这个话题最活跃的，恰恰全是资深工程师，不是学生。

## 二、这恐慌是老剧本，但这次要盯住「萎缩的是哪层」

先泼一盆冷水：技术代际里，「人会变笨」的警告从来不缺。计算器出现时，人说心算会退化；编译器出现时，人说汇编手艺会失传；IDE 自动补全、Stack Overflow，每一代都被说过「让人变笨」。每一代都真萎缩了一批技能，从业者也真整体上移了一层——没人再手写汇编，软件却比任何时候都多。所以真正的问题从来不是「会不会萎缩」（会），而是**萎缩掉的是你押注的底层，还是你主动放弃的中间层**。

AI 的胃口要分三层看：

| 层 | 内容 | AI 的作用 |
|---|---|---|
| 中间层 | 样板代码、标准套路、常见配置 | 最先被吃掉，放弃不可惜 |
| 顶层 | 品味、系统判断、知道该问什么 | AI 吃不掉，但需要判断力喂养 |
| 底层 | 原理理解、徒手实现、独立调试 | AI 吃不掉，但会因为不用而自己烂掉 |

顶层和底层才是要盯住的部分。顶层 AI 替代不了，但它需要你判断力在线才能发挥——这依赖底层撑着；底层 AI 永远不碰（它替你写代码，不替你长手感），于是在「没人吃掉、也没人练习」的双重作用下悄悄风化。最脆的人是只剩 <mark>prompt 一层</mark>的：中间层早交出去了，顶层没长出来，底层已经风化——模型一升级，或者遇到 AI 搞不定的盲区，瞬间露底。

## 三、证据：工程师社区已经急了，连医生都中招

这不是陶哲轩一个人的直觉。写这篇时我在 Hacker News 上跑了三组检索，真实数据摆出来：

最响的一枪是 <span class="hl-data">2026 年 10 月</span>：一篇《AI 不是在取代 SRE，是在去技能化》冲上热榜第一，<span class="hl-data">689 分、511 条评论</span>——运维圈公开承认，AI 让一线的排障手感在流失。

两个月前还有个更扎心的提问帖：《用 coding agent 导致的技能萎缩，你们怎么办》，<span class="hl-data">42 条讨论</span>里主体全是十几年经验的工程师——新手反而不慌，他们还没长出来过。

更直接的是两个产品：一个叫 Atrophy 的工具，专门「测量 AI 是否在侵蚀你的徒手编码能力」；另一个叫 Dev atrophy test，直译过来就是「离开 AI 你还会写代码吗」。当「测一测自己废没废」成为有人做的产品，说明想知道答案的人已经足够多。

医疗圈有一份更硬的研究。2025 年发表的一项多中心研究发现：肠镜医生在习惯了 AI 辅助检测之后，**独立检测息肉的准确率明显下降**——<span class="u-sketch">手艺真的会因为外包而退化，而且退化发生在本人毫无察觉的情况下</span>（同一批医生，AI 暴露前后对照）。连靠手术手感吃饭的医生都躲不过，敲键盘的工程师没有理由更乐观。

那要不要因此少用 AI？陶哲轩本人的用法就是答案。他是 Lean 形式化证明的重度推动者，AI 用得比谁都狠——但核心猜想的推理和判断始终自己来。Karpathy 说要学会「把自己踢出循环」去放大杠杆，两句话合起来并不矛盾：**AI 是乘法，你的能力是被乘数——被乘数还在，杠杆放大的是它；被乘数趋零，乘得再快也是零**。<span class="u-sketch">该踢出去的是执行，不是判断；该保留的摩擦，是判断力的生产线</span>。

## 四、当场体检：我自己先躺上手术台

光说不练假把式。这张表我先测自己——写这篇文章的我，就是写了十几年代码、现在全天候用 AI 干活的人。分数是按最近一个月的真实行为证据自评的，不是感觉，每项附依据：

| 体检项 | 分数 | 行为证据 |
|---|---|---|
| 徒手写 | **3** | 近一个月几乎所有代码经 AI 产出，徒手写过的只有几行一次性命令——这项最难看 |
| 先预测再对照 | **6** | 详读 AI 代码时有这个习惯，但赶进度时会退化成扫一眼就收 |
| 独立调试 | **7** | 调试纪律已经成文：先写自检脚本复现、画面不动先打时间探针、五轮查不出来就止损 |
| 架构判断 | **8** | 有明确的「避过度工程」口味，AI 给的方案偏重会要求砍掉重来 |
| 输出倒逼 | **9** | 读过的东西必写笔记，几十篇精读攒成了一张融合总纲——这项是保底 |

<div class="fig-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 262" font-family="PingFang SC, sans-serif">
  <rect x="0.5" y="0.5" width="679" height="261" rx="10" fill="#faf9f6" stroke="#d6d3cd" shape-rendering="geometricPrecision"/>
  <text x="26" y="34" font-size="13" fill="#44403c" font-weight="bold">手感体检表——作者成绩单</text>
  <text x="616" y="34" font-size="10" fill="#a8a29e" text-anchor="end">按最近一个月行为证据自评</text>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="48" width="628" height="32" rx="6" fill="#fdece4" stroke="#c26d4f"/>
    <text x="42" y="68" font-weight="bold" fill="#7e4630">徒手写</text>
    <text x="118" y="68" font-size="10" fill="#78716c">近月几乎全部代码经 AI，徒手只有几行一次性命令</text>
    <rect x="596" y="54" width="42" height="20" rx="10" fill="#c26d4f"/>
    <text x="617" y="68" font-size="11" fill="#ffffff" text-anchor="middle" font-weight="bold">3</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="88" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="108">先预测再对照</text>
    <text x="118" y="108" font-size="10" fill="#78716c">有习惯，但赶进度时退化成扫一眼就收</text>
    <rect x="596" y="94" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="108" font-size="11" fill="#7e4630" text-anchor="middle" font-weight="bold">6</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="128" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="148">独立调试</text>
    <text x="118" y="148" font-size="10" fill="#78716c">自检脚本、时间探针、五轮止损已成文</text>
    <rect x="596" y="134" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="148" font-size="11" fill="#7e4630" text-anchor="middle" font-weight="bold">7</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="168" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="188">架构判断</text>
    <text x="118" y="188" font-size="10" fill="#78716c">避过度工程口味明确，偏重方案会砍掉重来</text>
    <rect x="596" y="174" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="188" font-size="11" fill="#7e4630" text-anchor="middle" font-weight="bold">8</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="208" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="228">输出倒逼</text>
    <text x="118" y="228" font-size="10" fill="#78716c">读过的必写笔记，几十篇精读攒成一张总纲</text>
    <rect x="596" y="214" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="228" font-size="11" fill="#7e4630" text-anchor="middle" font-weight="bold">9</text>
  </g>
  <text x="340" y="256" font-size="10" fill="#a8a29e" text-anchor="middle">难看的是 3 分——救命的是，徒手一测就摸得到</text>
</svg>
</div>

揭晓那个难看项：徒手写，<span class="hl-data">3 分</span>。十几年代码写下来，现在让我不开 AI 从零写一段稍有逻辑的代码，我大概率要停下来想 API 名字、想语法细节——手感还在，但已经钝了，这个钝只有真徒手写一次才摸得到。

但体检的意义不在分数高低，在「摸得到」。刚才那张空表你扫过时，心里大概率也冒出过「我那项大概也不行」的念头——这个念头本身就是检测仪。去技能化最阴的地方是它没有痛感：评价力每天都在替你发「我还行」的信号，只有刻意停下来徒手测一次，钝掉的地方才会显形。那些从不测的人不是分数高，是<span class="u-sketch">不知道自己有分</span>。HN 上那两个测量工具的意义就在这：付费的不是分数，是「知道自己该练了」。

## 五、解法：不用少用 AI，用得带摩擦

结论不是「少用 AI」——那是在跟时代掰手腕。结论是**用得带摩擦**：执行照样全外包，但把几处判断相关的摩擦刻意留在自己手里。四条就够：

**1. 先预测再对照。** AI 给方案前，先花一分钟想「我会怎么写、哪里可能错」，再看它的。这一分钟本身就是一次手感训练——预测对不对，反馈马上到。判据：如果你发现自己拿到方案直接往下读，没停过，这条已经断了。

**2. bug 先立假设。** 遇到报错，先自己立一个「我猜是哪里的问题」，再让 AI 查。假设被证伪也是收获——那是你的内部模型在被修正。判据：如果把报错直接粘给 AI 等答案成了习惯，这条断了。

**3. 定期徒手一小块。** 每周留一小段代码徒手写：小脚本、小算法，不开任何辅助。不是为了产出，是为了「摸一下自己钝到哪了」。判据：想不起来上一次徒手写是什么时候，就该 alarm 了。

**4. 输出倒逼理解。** 读完必写——笔记、总结、讲给别人。<span class="u-sketch">输出是唯一骗不过自己的评价</span>：写不出来，就是没懂。判据：收藏夹在变长而输出清单不动，这条断了。

四条的共同点：都不要求你停用 AI，只要求你在 AI 的循环里**重新插回自己的一步**。摩擦恢复，预测→犯错→修正的循环就还在转——哪怕转得比以前慢。

<div class="fig-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 224" font-family="PingFang SC, sans-serif">
  <rect x="0.5" y="0.5" width="679" height="223" rx="10" fill="#faf9f6" stroke="#d6d3cd" shape-rendering="geometricPrecision"/>
  <g>
    <rect x="14" y="18" width="318" height="82" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <rect x="26" y="30" width="30" height="16" rx="8" fill="#7e4630"/>
    <text x="41" y="41.5" font-size="10" fill="#ffffff" text-anchor="middle" font-weight="bold">壹</text>
    <text x="66" y="41.5" font-size="13" fill="#44403c" font-weight="bold">先预测再对照</text>
    <text x="26" y="66" font-size="10" fill="#78716c">AI 给方案前，先想自己会怎么写</text>
    <text x="26" y="86" font-size="10" fill="#c26d4f">断点信号：拿到方案直接往下读</text>
  </g>
  <g>
    <rect x="348" y="18" width="318" height="82" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <rect x="360" y="30" width="30" height="16" rx="8" fill="#7e4630"/>
    <text x="375" y="41.5" font-size="10" fill="#ffffff" text-anchor="middle" font-weight="bold">贰</text>
    <text x="400" y="41.5" font-size="13" fill="#44403c" font-weight="bold">bug 先立假设</text>
    <text x="360" y="66" font-size="10" fill="#78716c">先猜「是哪里的问题」，再让 AI 查</text>
    <text x="360" y="86" font-size="10" fill="#c26d4f">断点信号：报错直接粘出去等答案</text>
  </g>
  <g>
    <rect x="14" y="114" width="318" height="82" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <rect x="26" y="126" width="30" height="16" rx="8" fill="#7e4630"/>
    <text x="41" y="137.5" font-size="10" fill="#ffffff" text-anchor="middle" font-weight="bold">叁</text>
    <text x="66" y="137.5" font-size="13" fill="#44403c" font-weight="bold">定期徒手一小块</text>
    <text x="26" y="162" font-size="10" fill="#78716c">每周一小段不开辅助，摸自己钝到哪</text>
    <text x="26" y="182" font-size="10" fill="#c26d4f">断点信号：想不起上次徒手是什么时候</text>
  </g>
  <g>
    <rect x="348" y="114" width="318" height="82" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <rect x="360" y="126" width="30" height="16" rx="8" fill="#7e4630"/>
    <text x="375" y="137.5" font-size="10" fill="#ffffff" text-anchor="middle" font-weight="bold">肆</text>
    <text x="400" y="137.5" font-size="13" fill="#44403c" font-weight="bold">输出倒逼理解</text>
    <text x="360" y="162" font-size="10" fill="#78716c">读完必写——输出是骗不过自己的评价</text>
    <text x="360" y="182" font-size="10" fill="#c26d4f">断点信号：收藏夹变长，输出清单不动</text>
  </g>
  <text x="340" y="216" font-size="11" fill="#44403c" text-anchor="middle" font-weight="bold">四条都是同一件事：在 AI 的循环里，插回自己的一步</text>
</svg>
</div>

## 六、两条帖子，一个公式

文首按下的话头，现在收。陶哲轩谈去技能化，《认知觉醒》谈读书和实践要螺旋上升——一个讲能力会怎么消失，一个讲能力会怎么长出来，机制其实是同一条：

读的书是**认知**，下场实践是**摩擦**。「懂了一堆道理，却依然过不好这一生」，翻译过来就是认知有、摩擦为零——乘起来还是零。反过来，光实践不看书，摩擦有了，认知没跟上，错也犯了但不知道为什么错，修正无从谈起。两条腿的螺旋，缺一条就趴下。

<div class="fig-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 172" font-family="PingFang SC, sans-serif">
  <rect x="0.5" y="0.5" width="679" height="171" rx="10" fill="#faf9f6" stroke="#d6d3cd" shape-rendering="geometricPrecision"/>
  <g>
    <rect x="46" y="52" width="150" height="52" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="121" y="76" font-size="13" fill="#44403c" text-anchor="middle" font-weight="bold">认知</text>
    <text x="121" y="96" font-size="10" fill="#78716c" text-anchor="middle">读书 · 输入 · 别人的教训</text>
  </g>
  <text x="216" y="84" font-size="20" fill="#7e4630" text-anchor="middle" font-weight="bold">×</text>
  <g>
    <rect x="238" y="52" width="150" height="52" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="313" y="76" font-size="13" fill="#44403c" text-anchor="middle" font-weight="bold">摩擦</text>
    <text x="313" y="96" font-size="10" fill="#78716c" text-anchor="middle">实践 · 犯错 · 亲手修正</text>
  </g>
  <text x="408" y="84" font-size="20" fill="#7e4630" text-anchor="middle" font-weight="bold">=</text>
  <g>
    <rect x="430" y="44" width="204" height="68" rx="6" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="532" y="74" font-size="15" fill="#7e4630" text-anchor="middle" font-weight="bold">能力</text>
    <text x="532" y="94" font-size="10" fill="#78716c" text-anchor="middle">手感 · 判断 · 随时接管系统</text>
  </g>
  <text x="340" y="136" font-size="11" fill="#44403c" text-anchor="middle" font-weight="bold">乘法的一个性质：任何一项为零，乘积为零</text>
  <text x="340" y="156" font-size="10" fill="#a8a29e" text-anchor="middle">AI 把乘法变得飞快——被乘数是你的，它替你乘不了</text>
</svg>
</div>

所以以后拉开差距的，不会是把所有事都甩给 AI 的人——也不是拒绝 AI 的人。是最清楚哪些手感必须自己留着、并且**刻意给自己保留摩擦**的人。AI 是乘法，你的能力是被乘数：它替你跑得再快，也替不了你长被乘数。

<div class="takeaway">去技能化没有痛感：用 AI 时评价力一直在替你发「我还行」的信号，生成力却在悄悄萎缩——而评价力以生成力为地基，地基塌了评价跟着失准，人就滑向操作员。解法不是少用 AI，是四条带摩擦的习惯：先预测再对照、bug 先立假设、定期徒手一小块、输出倒逼理解。检验只看一句话：AI 是乘法，你的能力是被乘数——被乘数归零，乘得再快也是零。</div>

## 出处

<div class="ref-list">

- AYi_AInotes — [*陶哲轩谈用 AI 的技能退化*](https://x.com/AYi_AInotes/status/2132042590702936390)（World Science Festival 访谈 44 秒中文转述切片，X，2026-12）
- liangzhu_AI — [*读书与实践的螺旋*](https://x.com/liangzhu_AI/status/2132110037292363917)（引《认知觉醒》，X，2026-12）
- HN 检索数据 — SRE 去技能化帖 689 分/511 评论（2026-10-30）、coding agent 技能萎缩 AskHN 42 条讨论（2026-06-16）、Atrophy 与 Dev atrophy test 两个测量工具（2026-12-14 经 HN Algolia API 检索）
- [Endoscopist deskilling risk after exposure to AI in colonoscopy](https://www.thelancet.com/journals/langas/article/PIIS2468-1253(25)00133-5/abstract) — *Lancet Gastroenterology & Hepatology*（2025）

</div>
