---
title: 上手 MLE（五）：六层之下的深水区
pubDate: 2026-12-02
cover: /covers/blog-hands-on-mle-05.jpg
figure: stack
tags: [MLE, 生产化, 系统设计, 评测, 实战]
summary: 六层地图背熟只是入场券：judge 凭什么可信、模拟用户为什么失真、编造政策的锅谁背。四道深水区问题，每道带真实公司的生产接法。
seoDescription: judge 凭什么可信？模拟用户为什么失真？政策半夜更新怎么办？四道深水区问题，每道带真实公司的生产数据与成熟接法。
---


篇 4 的结尾我说「四篇正传加一篇番外，至此全部交卷」。交卷之后我干的事，是拿那张六层表当图纸继续施工：去对照那些真的把客服 LLM 跑在生产上的公司，看每一层「还差的」在生产里到底长什么样、是怎么补的。

对照的结果让我有点意外：**六层每一层再往深走一步，难度就换了一个量级**。评测层的 judge 怎么让人信、知识层怎么追上半夜的政策更新、安全层怎么回答「锅是谁的」——这些问题在我的小实验里根本遇不到（流量和规模都够不着），但在 DoorDash、Lyft、Vodafone、LATAM 四家的工程博客里，每一道都有血泪实录和成熟解法。<span class="u-sketch">深水区和浅水区隔的不是深度，是「没踩过就想不到」</span>。

而这份清单越攒越长的时候，我发现一个巧合：<span class="u-sketch"><strong>深挖时遇到的每个问题，恰好都是 System Design 面试里面试官最爱往下追的刀口</strong></span>。这不奇怪——面试官拿着你的简历往下追，追的就是你没踩过的深水区；而生产化的深水区，就是那批「被追问时答不上来会露馅」的问题。

所以这篇把这批深水区里最典型的四道，拉出来逐一巡检：每道问题用行业专家的口吻问出来，先看大多数团队的第一反应怎么漏风，再看真实公司用什么接法接住，最后用数字砸实。项目还是篇 4 那个客服 bot——巡检的每一站，都从它「还差的」那格出发。

先交代写作方式：专家的问题是模拟推演，但每个刀口都有出处——数字和案例来自上述四家公司的工程博客，链接都在文末。我不是被这些刀砍过的人，但这篇能保证：每一刀砍下来，你手里有一套经过验证的接法。至于这份清单还能用在哪，文末有一张桌子等着它。

## 四道深水区，按巡检顺序排

先把路线图画出来。四站从评测出发——它是其他五层的地基，刻度不准，上面盖什么都歪：

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 232" role="img" aria-label="四道深水区问题的巡检路线：评测可信吗、线下全绿线上崩、政策半夜更新、编造政策谁负责，每站标注对应的真实公司与核心数据，底部标出统一的解剖路径">
  <rect width="720" height="232" rx="10" fill="#faf9f6"/>
  <text x="60" y="26" font-size="12" font-weight="600" fill="#44403c">四站巡检，每站的解剖路径一致</text>
  <rect x="40" y="44" width="155" height="120" rx="6" fill="#ffffff" stroke="#d97706"/>
  <text x="117" y="70" font-size="12" font-weight="600" fill="#92400e" text-anchor="middle">① 评测可信吗</text>
  <text x="117" y="104" font-size="11" fill="#78716c" text-anchor="middle">DoorDash</text>
  <text x="117" y="126" font-size="11" fill="#92400e" text-anchor="middle">校准到 P/R 过阈值</text>
  <text x="117" y="148" font-size="11" fill="#92400e" text-anchor="middle">exit 定 99.9%</text>
  <rect x="205" y="44" width="155" height="120" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="282" y="70" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">② 线下全绿线上崩</text>
  <text x="282" y="104" font-size="11" fill="#78716c" text-anchor="middle">Lyft · LATAM</text>
  <text x="282" y="126" font-size="11" fill="#92400e" text-anchor="middle">线下 90%+ 虚高</text>
  <text x="282" y="148" font-size="11" fill="#92400e" text-anchor="middle">13%→1% 补覆盖</text>
  <rect x="370" y="44" width="155" height="120" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="447" y="70" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">③ 政策半夜更新</text>
  <text x="447" y="104" font-size="11" fill="#78716c" text-anchor="middle">Vodafone · Atlan</text>
  <text x="447" y="126" font-size="11" fill="#92400e" text-anchor="middle">新鲜度三指标</text>
  <text x="447" y="148" font-size="11" fill="#92400e" text-anchor="middle">知识小时级上线</text>
  <rect x="535" y="44" width="155" height="120" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="612" y="70" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">④ 编造政策谁负责</text>
  <text x="612" y="104" font-size="11" fill="#78716c" text-anchor="middle">DoorDash · Lyft</text>
  <text x="612" y="126" font-size="11" fill="#92400e" text-anchor="middle">幻觉压掉 90%</text>
  <text x="612" y="148" font-size="11" fill="#92400e" text-anchor="middle">转人工写成规格</text>
  <text x="360" y="196" font-size="11" fill="#78716c" text-anchor="middle">每站四步：尖锐问题 → 大多数团队的第一反应 → 真实公司的接法 → 数字砸实</text>
  <text x="360" y="216" font-size="11" fill="#a8a29e" text-anchor="middle">顺序按依赖排：评测的刻度不准，后面三站的「好」都无从谈起</text>
</svg>
</div>

<p class="fig-note">图：巡检路线。①是其他三站的地基——judge 的刻度不准，②里「线下全绿」就是假象，③④的改进也测不出来。四站全部落在篇 4 六层图的深处。</p>

注意一个分布规律：**这四站不均匀地覆盖六层**。评测占了两站（①②），因为生产系统里最贵的学费都交在「以为自己是对的」上；知识、安全各一站；路由、成本、飞轮的深水区放进文末的骨架表。下面逐站过。

## 深水区一：judge 的分数，你信吗

巡检从评测层开始。把六层表摊给一位在生产上跑过客服 LLM 的行业专家，他扫到「评测双轨」那一格，第一个问题就是：

> **专家**：你说评测分数不错。这些分数怎么来的？

> **我**：30 题考卷，LLM-as-judge 按参考答案打分，可复现——同一份考卷重考两次，分数 0.60 对 0.60，judge 稳定。

这个回答的隐患藏在「LLM 打分」三个字里。专家立刻追问：

> **专家**：等一下。你的评测分数是**另一个 LLM** 打的？LLM 自己都会幻觉、都会飘，你拿一个不可靠的东西当质量标准——这不是循环论证吗？

看看这个问题有多刁：它攻击的不是你的 bot，是你的**<mark>质量度量体系</mark>本身**。度量不可信，后面所有「95 分」「涨了 0.2 分」全部作废。大多数团队的第一反应是「我们有人工复核」——专家跟着一句「全都复核了？那要 LLM judge 干嘛？」就把路堵死了；更多的团队干脆语塞。

成熟的做法分三步：

**第一步，承认他说的对了一半**。未经校准的 LLM judge 确实不可靠，拿它直接当闸门就是<mark>循环论证</mark>。这半句让专家知道你看得到刀口。

**第二步，抛出生成-验证鸿沟**：judge 不干「生成」的活，只干「验证」的活——而且把验证切到最窄。我的 judge 不问「这条回复好不好」（开放式生成评价，不可靠），只问「这条回复是否传达了退款流程的全部三个步骤」这种二元窄问题。<span class="u-sketch"><strong>当客服做复杂决策是难任务，验证一个窄行为是简单任务</strong></span>，LLM 在简单验证任务上的可靠性和它在生成任务上的不可靠性并不矛盾——难度不同的两个任务，表现本来就该分开谈。

**第三步，校准闭环**：让 judge 可信的不是提示词写得多好，是校准——拿人工标注好的 ground truth 跑 judge，算 precision 和 recall，把不一致的样本逐条读 reasoning 找系统性偏差，改 judge 提示词，再跑，循环到指标超过阈值。<span class="u-sketch"><strong>校准过的 judge 是测量仪器，没校准的 judge 只是装饰</strong></span>。这也是为什么篇 4 的 judge 重考两次——可复现是校准的前置条件，不是充分条件。

这不是我的发明。DoorDash 的客服 bot 团队把这套逻辑写得很直白：他们的幻觉评测校准到精度召回超阈值才上岗，exit criteria 定在<span class="hl-data">模拟会话通过率 99.9%</span>，每次改动全量回归——因为「如果我们不能信任评测，就不能信任迭代过程」。

<div class="term-card">

**术语白话：生成-验证鸿沟（generator-verifier gap）**

让模型**出**一道题的完整答案很难，让模型**批改**一道答案是非题很容易——同一个模型，验证任务远比生成任务可靠。评测系统专门利用这个不对称：被测的模型负责生成回复，judge 只负责验证「某个具体行为发生了没有」，而且把问题切成最小的是非颗粒。模型在生成上的不可靠，不影响它在验证上的可用。

</div>

专家的反应大概率是点头，然后往深处钻：「那你们 judge 的 precision 具体多少？」——<span class="u-sketch">能当场报出这个数字的团队不多；报出来了，这场质询就从挑战变成了讨论</span>。

<div class="takeaway">

judge 可信 = 窄验证（生成-验证鸿沟）× 校准闭环（对齐人工）× 超阈值才上岗（exit criteria），三者缺一不可。

</div>

## 深水区二：线下九十五分，上线第一周还是出事了

第二站还在评测层，也是最像陷阱的一个问题：

> **专家**：假设你的评测 95% 通过，上线第一周还是出事了。为什么？

陷阱在哪：问题预设「你的评测没问题」，诱导你去解释「线上流量分布不同」。这个方向对，但它有个致命的后手——

> 大多数团队：线上用户问的问题比较怪，评测集没覆盖到。
> **专家**：所以你的评测测不出来真实问题？那你花力气做评测是为了什么？

到这一步，前面建起来的「评测很严谨」人设直接塌掉。正确的接法是把「评测失灵」拆成三层，一层比一层深：

**第一层，考卷不像真人问的**。评测集的题目太干净——完整句、单一意图、配合语境。Lyft 给过血泪数据：他们第一版用 LLM 模拟客户做线下测试，模拟出来的用户太有礼貌、太会表达、太配合，线下通过率冲到 <span class="hl-data">90% 以上</span>，跟线上表现完全对不上。真人是什么样？写残句、漏上下文、重复自己、带着明确目的进门（我就要退款 / 别跟我说这些，转人工）。Lyft 的修法：拿真实客户原话微调模拟器，再注入人格——退款寻求者、AI 怀疑者、铁了心要人工的。<span class="u-sketch"><strong>让考卷变难，分数的预测力才回来</strong></span>。

**第二层，线下线上没对过表**。<span class="u-sketch">「线下改善能否预示线上改善」这件事本身需要验证，不能默认成立。</span>DoorDash 在一次大的上下文改造后专门做了这件事：模拟环境里幻觉降了 90%，他们盯着线上指标确认这个降幅在真实流量里复现了——从此才敢信任这套线下飞轮。你的评测第一次「线下涨、线上也涨」的完整证据链建立之前，它都只是个假设。

**第三层（亮分点），有些「上线出事」根本不是评测的锅，是需求覆盖缺口**。LATAM 航空的客服 Agent 上线后发现 13% 的消息被判「超出服务范围」，团队起初以为是用户在瞎试——人工复查发现这 13% 里 95% 是完全合法的乘客需求：值机、行李、常旅客计划。加一个 customer-care specialist，超范围率<span class="hl-data">从 13% 降到 1%</span>，用户回访率还涨了 6 个点。<span class="u-sketch"><strong>评测再准，也测不出你没建的能力</strong></span>——「为什么出事」的答案有时候是「那个场景压根不在地图上」，能主动给出这层归因的候选人，和只会说「流量分布不同」的候选人，差着一个级别。

<div class="term-card">

**术语白话：模拟用户校准（simulated user calibration）**

评测里的「假客户」本身要像真客户，否则线下通过率虚高、上线必翻车。校准判据不是模拟器多像人，是一条硬指标：**<mark>线下指标与线上指标的相关性</mark>**。让模拟用户「不礼貌、不配合、会跑题」看似在给评测使绊子，实际是在给分数的预测力充电。

</div>

<div class="takeaway">

线下全绿 ≠ 线上不崩——考卷像真人、线下线上对过表、覆盖无缺口，三关都过，评测才有预测力。

</div>

## 深水区三：政策半夜更新了，第二天你的 bot 知道吗

第三站离开评测层，到知识层。这个问题狠在具体——它不问「你怎么管理知识库」这种能背书的宽题，问的是一个**时间点**：

> **专家**：你们的退改政策半夜更新了一版。第二天早上九点，客户来问退改，你的 bot 按哪版政策回答？

大多数团队：「我们有知识库更新流程。」专家追：「流程是几小时还是几天？中间那段时间的回答呢？」——哑火。因为多数团队只建了索引，从没想过<strong><mark>索引和真相之间的时间差</mark></strong>。

接法四步：

**第一步，先说出默认答案的可怕之处**：如果索引不跟着源文档动，第二天早上 bot 的回答就是旧政策——而且注意，它不是「不确定地猜测」，是**<mark>自信地说错</mark>**。检索层把过期的政策原文喂给它，它有理有据、语气笃定。错误的旧答案比「我不知道」危险一个数量级，因为前者会被客户当成承诺。

**第二步，把时间差变成可测量的指标**。工程上，<span class="u-sketch">没有被指标定义的问题等于不存在的问题</span>。行业里这套指标已经成型：**embedding lag**（源文档变更到向量库对应条目更新的延迟）、**stale retrieval rate**（检索命中过期内容的比例）、**coverage drift**（新增内容还没进索引的缺口）。报出这三个词，专家会意识到你把这个问题当工程问题对待过。

**第三步，两档方案对着说**：全量重建——干净、慢、贵，适合容忍度按周算的知识；增量索引——文档带版本号、源系统变更触发增量更新、运行时挂过期护栏拦截已失效的分块，适合按小时算的政策类知识。<span class="u-sketch"><strong>没有通用答案，只有跟业务容忍度的匹配</strong></span>——这句话本身就是 System Design 的加分句式。

**第四步，真实系统的参照**：Vodafone 的客服体系把故障排查类知识做成知识图挂在 CI/CD 上，业务专家改完结构化模板，自动流水线做一致性校验再部署，<strong><span class="hl-data">知识更新几小时内无停机上线</span></strong>——证明「小时级知识时效」不是理论值，是已经在生产上跑着的事实。

<div class="term-card">

**术语白话：embedding lag（嵌入滞后）**

源文档改了，向量库里那条向量要等重新嵌入才会更新，中间的时间差就是 embedding lag——跟缓存的失效延迟同构，只是失效的不是缓存，是答案的正确性。客服场景里它直接换算成「错误承诺的暴露时长」，所以要按小时管，不能按周管。

</div>

这一问还有个隐藏考点：<span class="u-sketch"><strong>你的 bot 引用了已废除的政策，这件事你能不能测出来</strong></span>。可以——把「已知过期内容」做成测试用例放进考卷，专门检测模型会不会咬钩引用旧版。新鲜度和评测在这里拉通，闭环就好看多了。

<div class="takeaway">

知识时效的工程答案 = 把索引和真相的时间差变成三个指标，再用增量索引把延迟压进业务容忍度。

</div>

## 深水区四：它编了个不存在的退款政策，锅是谁的

最后一站到安全层，考的不是技术是归因：

> **专家**：你的 bot 编造了一条不存在的退款政策，客户信了，现在来要求兑现。这个锅是谁的？

说「模型的锅」等于举手投降（换模型治标不治本），说「安全审核的锅」会被反问「审核拦得住自信地说错吗」。这题想要的是**<mark>归因链</mark>**：幻觉从哪来，决定了防线建在哪。

**归因：最常见的幻觉根因不在模型，在上下文**。DoorDash 给过教科书级的案例：他们的客服 Agent 早期被人工评审发现「陷在上下文窗口的海量数据里」——原始事件、日志、工具返回全塞给模型，噪声淹没了信号，模型开始曲解字段、引用不存在的政策。注意这个归因的精度：不是「模型爱编造」，<span class="u-sketch"><strong>是喂料方式让它在信息过载下做出错误判断</strong></span>。

**防线一：上下文工程**。DoorDash 的对策是加一层「<mark>case state</mark>」——把工具调用历史提炼成结构化的中间状态，生成回复时只看提炼后的结果，不看原始噪声。他们用这套改造在模拟环境里把<span class="hl-data">幻觉压掉 90%</span>，并且验证了线上同样成立（呼应深水区二的第二层：线下线上对过表）。关键认知：**这层改造动的不是模型，是模型的「工作记忆」**——成本几乎为零，收益却比换大一个量级的模型更确定。

**防线二：分层检测**。确定性检查打头阵——PII、越权操作、敏感词，规则和正则，零成本、零误报；统计打分殿后——faithfulness 类指标验证「回答是否被检索内容支撑」， Datadog、NVIDIA NeMo Guardrails 这些平台方案都已产品化。两个不同的东西别混：<span class="u-sketch"><strong>groundedness 说的是回答有没有出处，faithfulness 说的是回答有没有忠于出处</strong></span>。

<span class="u-sketch"><strong>防线三：转人工是规格，不是开关</strong></span>。「拦不住的都转人工」不是设计，是逃跑。生产级的做法是把升级行为写成可测的规格（Lyft 的 rubric）：客户第一次要求人工，推回一次；第二次要求，必须升级；没收集必要信息就升级、明确帮不了还拖着聊，都判 fail。转人工率本身也不是越低越好——有生产部署把它<span class="hl-data">从 8.56% 优化到 8.20%</span>，提升只有 0.36 个点，关键语义是「该转的时候转得顺不顺」，而不是「转得少不少」。

至于「锅是谁的」这个字面问题，生产上的诚实答案是：<span class="u-sketch"><strong>锅在系统，不在某个组件</strong></span>——检索给了旧料、上下文塞了噪声、评测没覆盖这个失败模式、转人工规格没接住，每一层都可能漏，所以每一层都要有对应的测量。把责任摊给「模型幻觉」是最省事也最不合格的答案。

<div class="term-card">

**术语白话：上下文工程（context engineering）**

提示词工程管的是「怎么说」，上下文工程管的是「给模型看什么」。同一个模型，把塞满日志的原始窗口换成提炼过的结构化状态，幻觉率可以差出一个数量级——多数「模型不行」的案子，翻到最后是<span class="u-sketch">「菜单不行」</span>。

</div>

<div class="takeaway">

先归因再设防——根因常在上下文而非模型，防线按序三层：上下文工程治根、检测分确定性与 faithfulness 两档、转人工写成可测规格。

</div>

四站过完，回头看它们长什么样——四个问题的接法其实是同一副骨架：

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 236" role="img" aria-label="答法解剖：四个深水区问题共用三步骨架——承认边界、给出框架、砸出数据，每问在三步上的具体落点，数据行以琥珀色强调">
  <rect width="720" height="236" rx="10" fill="#faf9f6"/>
  <text x="183" y="52" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">① 评测可信吗</text>
  <text x="328" y="52" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">② 线下全绿线上崩</text>
  <text x="473" y="52" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">③ 政策半夜更新</text>
  <text x="618" y="52" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">④ 编造政策谁负责</text>
  <text x="83" y="82" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">承认边界</text>
  <text x="83" y="98" font-size="10" fill="#a8a29e" text-anchor="middle">先认盲区</text>
  <rect x="115" y="64" width="137" height="44" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="183" y="83" font-size="10.5" fill="#44403c" text-anchor="middle">未经校准的 judge</text>
  <text x="183" y="98" font-size="10.5" fill="#44403c" text-anchor="middle">确实不可靠</text>
  <rect x="260" y="64" width="137" height="44" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="328" y="83" font-size="10.5" fill="#44403c" text-anchor="middle">考卷失真</text>
  <text x="328" y="98" font-size="10.5" fill="#44403c" text-anchor="middle">确实存在</text>
  <rect x="405" y="64" width="137" height="44" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="473" y="83" font-size="10.5" fill="#44403c" text-anchor="middle">索引和真相</text>
  <text x="473" y="98" font-size="10.5" fill="#44403c" text-anchor="middle">确实有时间差</text>
  <rect x="550" y="64" width="137" height="44" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="618" y="83" font-size="10.5" fill="#44403c" text-anchor="middle">锅在系统，</text>
  <text x="618" y="98" font-size="10.5" fill="#44403c" text-anchor="middle">不在单个组件</text>
  <text x="83" y="134" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">给出框架</text>
  <text x="83" y="150" font-size="10" fill="#a8a29e" text-anchor="middle">结构化拆解</text>
  <rect x="115" y="116" width="137" height="44" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="183" y="135" font-size="10.5" fill="#44403c" text-anchor="middle">验证窄任务</text>
  <text x="183" y="150" font-size="10.5" fill="#44403c" text-anchor="middle">＋校准闭环</text>
  <rect x="260" y="116" width="137" height="44" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="328" y="135" font-size="10.5" fill="#44403c" text-anchor="middle">失真拆三层：</text>
  <text x="328" y="150" font-size="10.5" fill="#44403c" text-anchor="middle">考卷 / 对表 / 覆盖</text>
  <rect x="405" y="116" width="137" height="44" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="473" y="135" font-size="10.5" fill="#44403c" text-anchor="middle">三个指标</text>
  <text x="473" y="150" font-size="10.5" fill="#44403c" text-anchor="middle">＋两档方案</text>
  <rect x="550" y="116" width="137" height="44" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="618" y="135" font-size="10.5" fill="#44403c" text-anchor="middle">防线三层：</text>
  <text x="618" y="150" font-size="10.5" fill="#44403c" text-anchor="middle">上下文 / 检测 / 升级</text>
  <text x="83" y="186" font-size="12" font-weight="600" fill="#92400e" text-anchor="middle">砸出数据</text>
  <text x="83" y="202" font-size="10" fill="#a8a29e" text-anchor="middle">数字收尾</text>
  <rect x="115" y="168" width="137" height="44" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="183" y="187" font-size="10.5" fill="#92400e" text-anchor="middle">P/R 过阈值才上岗</text>
  <text x="183" y="202" font-size="10.5" fill="#92400e" text-anchor="middle">exit 定 99.9%</text>
  <rect x="260" y="168" width="137" height="44" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="328" y="187" font-size="10.5" fill="#92400e" text-anchor="middle">线下 −90%</text>
  <text x="328" y="202" font-size="10.5" fill="#92400e" text-anchor="middle">线上复现；13%→1%</text>
  <rect x="405" y="168" width="137" height="44" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="473" y="187" font-size="10.5" fill="#92400e" text-anchor="middle">知识更新</text>
  <text x="473" y="202" font-size="10.5" fill="#92400e" text-anchor="middle">小时级上线</text>
  <rect x="550" y="168" width="137" height="44" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="618" y="187" font-size="10.5" fill="#92400e" text-anchor="middle">幻觉 −90% 实证；</text>
  <text x="618" y="202" font-size="10.5" fill="#92400e" text-anchor="middle">转人工 8.56%→8.20%</text>
  <text x="60" y="228" font-size="11" fill="#a8a29e">承认不是认输，是告诉提问的人「刀口在哪我看得到」；数据行是最容易被记住的部分，全部带出处。</text>
</svg>
</div>

<p class="fig-note">图：四问共用一副答法骨架。承认边界争取信任，给出框架展示结构化能力，砸出数据把答案钉住——三步各自可拆练，每一问都能单独预演。</p>

为什么「承认边界」敢放在第一步？因为提问的人最警惕的就是背书型选手——把刀口先认下来，后面的框架才像思考，不像朗诵。

## 优先级：如果只够做三层

巡检到尾声，换一道资源题——这道题没有标准答案，但有标准答法：

> **问题**：六层里砍掉三层，只留三层，你留哪三个？

它比「怎么把六层都做好」难一个量级：全做可以背书，砍层必须**排序**，而排序必须给出<mark>判断依据</mark>。没有依据的砍（「我觉得飞轮不重要」）和有依据的砍，一听就分出来。

> **我**：按客服场景的风险结构排。留三层：**评测**——没有评测，剩下任何层都是盲改，它是其他五层的地基；**安全兜底**——客服是一次信任博弈，一次编造政策的严重事故能烧掉一百次正确回答攒下的信任；**知识运营**——答错政策是客服场景的一票否决项，客户不原谅。
>
> 砍的三层：**数据飞轮**——它是加速器不是生存项，前期退化为每周人工翻一遍转人工日志，成本几小时；**延迟优化**——先到 5 秒红线以下就能发版，优化放在有真实流量之后；**多意图路由**——上线初期只开一个意图链，等流量涨出第二类问题再引入路由器。
>
> 补一句：<span class="u-sketch">「砍」不是「不做」，是降级到最小版本</span>——三层保留的是系统活下来的底线，三层砍掉的是系统变好的速度。

这段答法里有三个可迁移的句式：

<span class="u-sketch"><strong>第一，判断依据先行</strong></span>。「按客服场景的风险结构排」——先声明排序的坐标系，再给结论。坐标系一变结论可以变（电商营销 bot 会优先砍安全留飞轮），这说明你在思考而不是背诵。

<span class="u-sketch"><strong>第二，砍层给出最小版本</strong></span>。读的人真正想看的是「你知道砍掉的层会漏什么、漏了怎么兜」——飞轮退化成人工周查、延迟先达标后优化，每刀都配了接盘方案。

**第三，主动留反方**。「客户不原谅」「一次事故烧掉一百次正确」——用代价说话而不是用偏好说话，同时给反方留了余地（坐标系变了结论就变）。System Design 的满分从来不是「答案对」，是**<mark>权衡过程可辩护</mark>**。

## 这张清单的另一张桌子：面试

巡检到此为止。回头看，这份清单其实有两重身份：工程上，它是上线前的巡检 checklist，四个深水区各配一道验证；面试桌上，它是一副带出处的答题骨架——面试官拿着你的简历往下追，追的正是这些「没踩过就想不到」的刀口。<span class="u-sketch">同一张表，两种读法</span>。

把四站巡检的结论压缩成一张可以截图的表：

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 380" role="img" aria-label="六层答题骨架速查表：开场加六层各一句话答法，评测层以琥珀色标为高频刀口">
  <rect width="720" height="380" rx="10" fill="#faf9f6"/>
  <text x="60" y="26" font-size="12" font-weight="600" fill="#44403c">六层答题骨架：每层一句话，面试前扫一眼</text>
  <rect x="40" y="40" width="118" height="36" rx="6" fill="#f5f5f4" stroke="#a8a29e"/>
  <text x="99" y="63" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">开场</text>
  <rect x="166" y="40" width="512" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="182" y="63" font-size="11" fill="#44403c">30 秒交出六层图，主动请面试官挑层追——抢结构权</text>
  <rect x="40" y="86" width="118" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="99" y="109" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">① 会话路由</text>
  <rect x="166" y="86" width="512" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="182" y="109" font-size="11" fill="#44403c">supervisor 挂 subgraph，中途改道能交回路由器重排</text>
  <rect x="40" y="132" width="118" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="99" y="155" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">② 知识运营</text>
  <rect x="166" y="132" width="512" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="182" y="155" font-size="11" fill="#44403c">hybrid 检索＋rerank 必选；新鲜度三指标（lag / 命中过期率 / 覆盖缺口）</text>
  <rect x="40" y="178" width="118" height="36" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="99" y="201" font-size="12" font-weight="600" fill="#92400e" text-anchor="middle">③ 评测双轨</text>
  <rect x="166" y="178" width="512" height="36" rx="6" fill="#ffffff" stroke="#d97706"/>
  <text x="182" y="201" font-size="11" fill="#92400e">二元窄 judge＋校准到 P/R 超阈值；模拟用户同样要校准（高频刀口）</text>
  <rect x="40" y="224" width="118" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="99" y="247" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">④ 安全兜底</text>
  <rect x="166" y="224" width="512" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="182" y="247" font-size="11" fill="#44403c">上下文工程治根因；确定性检查＋faithfulness 分层；转人工写成 rubric</text>
  <rect x="40" y="270" width="118" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="99" y="293" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">⑤ 延迟成本</text>
  <rect x="166" y="270" width="512" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="182" y="293" font-size="11" fill="#44403c">语义缓存省三到七成；浪费藏在单条 trace 里，聚合看板看不出来</text>
  <rect x="40" y="316" width="118" height="36" rx="6" fill="#ffffff" stroke="#d97706" stroke-dasharray="4,3"/>
  <text x="99" y="339" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">⑥ 数据飞轮</text>
  <rect x="166" y="316" width="512" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="182" y="339" font-size="11" fill="#44403c">失败 trace 进标注队列变数据集；成功轨迹回流成训练数据</text>
  <text x="60" y="372" font-size="11" fill="#a8a29e">砍层题预设答案：留评测 / 安全 / 知识，砍飞轮 / 延迟 / 路由——并给出每刀的最小版本。</text>
</svg>
</div>

<p class="fig-note">图：六层答题骨架。每句话背后都挂着至少一个真实公司的生产数据——出处见下。面试官记住的从来不是形容词，是数字。</p>

这些一句话不是面经里抄的段子，每条都有出处：路由架构来自 Lyft、Vodafone、LATAM 三家生产系统的公开复盘（LangChain 工程博客）；评测校准和 99.9% exit criteria 来自 DoorDash 工程博客；模拟用户校准的教训来自 Lyft；13% 到 1% 的覆盖缺口案例来自 LATAM；幻觉归因和 −90% 来自 DoorDash；新鲜度指标体系见 Atlan 的知识库新鲜度框架；语义缓存三到七成是 GPTCache 与 Redis 向量缓存的公开基准；转人工率 8.56% 到 8.20% 出自一篇生产环境的 arXiv 论文。链接汇总：

## 出处与延伸

<div class="ref-list">

- DoorDash — [*A Simulation and Evaluation Flywheel to Develop LLM Chatbots at Scale*](https://careersatdoordash.com/blog/doordash-simulation-evaluation-flywheel-to-develop-llm-chatbots-at-scale/)（2026-01）
- LangChain — [*CX Agents in Production: Lessons from Lyft, Vodafone, and LATAM Airlines*](https://www.langchain.com/blog/customer-experience-cx-agents-in-production-lessons-from-lyft-vodafone-and-latam-airlines)
- Atlan — [*LLM Knowledge Base Freshness Scoring*](https://atlan.com/know/llm-knowledge-base-freshness-scoring)
- [arXiv 2609.05758](https://arxiv.org/abs/2609.05758) — 生产环境 human-handoff rate 实证

</div>

如果是面试桌，别浪费反向提问环节：问「你们评测平台怎么建的」「线上事故怎么复盘」，问的正好是你这张表上最熟的两层——<span class="u-sketch"><strong>反向提问也是面试的一部分，问什么暴露你关心什么</strong></span>。

## 系列至此

篇 4 给了地图，这篇给了走法。系列五篇的完整坐标：

<div class="series-list">

| 篇 | 主题 | 一句话 |
|---|---|---|
| 一 | [30M 概念层](/blog/hands-on-mle-01/) | 预训练、SFT、DPO 是什么，撞墙实录 |
| 二 | [0.6B 流程层](/blog/hands-on-mle-02/) | 三 LoRA + 编排器，客服能力训齐 |
| 三 | [4B 判断层](/blog/hands-on-mle-03/) | 微调 vs 检索算总账：是乘积，不是二选一 |
| 番外 | [术语路标](/blog/hands-on-mle-glossary/) | 14 个词条一次说透，当手册用 |
| 四 | [生产层](/blog/hands-on-mle-04/) | 上线还差六层，每层一张体检单 |
| 五 | [深水区层](/blog/hands-on-mle-05/) | 四道深水区的巡检，一副带出处的骨架 |

</div>

最后说破这篇的底层假设：深水区之所以是深水区，不是因为答案难，是因为**没踩过就想不到**——你报了评测分数，追问就在评测；你提了知识库，追问就在时效；你说了「上线」，追问就在事故。巡检桌和面试桌，考的是同一批问题。所以最好的准备从来不是背二十道题的标准答案，是像这四家公司在生产上做的那样：把每个数字亲手测出来，把每个失败模式亲手踩一遍。<span class="u-sketch"><strong>数字是测出来的，底气就是攒出来的</strong></span>——巡检时它是工程的护栏，面试时它是接刀的底气。

