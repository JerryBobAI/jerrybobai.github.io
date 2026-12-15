---
title: 上手 MLE（二）：换上真模型，把客服能力训齐
pubDate: 2026-11-30T09:01:00
cover: /covers/blog-hands-on-mle-02.jpg
figure: hub
tags: [MLE, LoRA, DPO, 评测, 实战]
summary: 评测先行——先造 30 题考卷和 AI 判卷人，再训齐三个 LoRA，最后手写 DPO 把篇 1 全败的仗翻过来：偏好准确率 53% → 97%。
seoDescription: 偏好准确率 53% → 97%：先造 30 题考卷和 AI 判卷人，再三个 LoRA 一次训齐，手写 DPO 把篇 1 全败的仗翻过来。
---

<!-- 开篇 -->

上一篇我们把 30M 的小模型当练手材料，把预训练、SFT、LoRA、DPO 的坑全踩了一遍，结论有点丧：<span class="u-sketch"><strong>从零预训练的脑子没有概念地基，知识教不进去</strong></span>。结尾埋了两件事——换真正的开源模型重打 DPO 那场败仗；以及一个更根本的问题：**训完之后，怎么客观地知道模型到底学会了没有？**

这篇按顺序做完三件事：先造考卷（评测基建），再换上真模型把客服的三个能力一次训齐，最后把 DPO 那场仗翻过来。三个能力是：**查着政策答**（政策 LoRA）、**把咆哮的用户安抚下来**（安抚 LoRA）、**该拒绝的越界请求要拒绝**（护栏 LoRA）。

## 先造考卷：让 AI 当判卷人

为什么先造考卷，而不是先训练？因为上一篇最大的隐性成本是「靠感觉」。30M 的每个实验结果都靠我肉眼对比几段生成文本，主观、不可复现，而且量大了根本看不过来。更坑的是还有一种错觉：挂上微调模块（adapter）后生成的文本看起来有变化，其实可能只是采样随机性——<span class="u-sketch"><strong>看文本猜「生效没生效」这件事本身就不靠谱</strong></span>。

出题：从 990 篇帮助文档里挑 30 个真实问题（取消政策、退款流程、费用明细、账号问题……），每题配上官方口径的标准答案。判卷：找一个不会受我期待影响的家伙当判卷人——<strong>用一个大模型当 <mark>judge</mark></strong>（判卷人）。规则很简单：

> 对照官方标准答案给考生答案打分：**2** = 关键信息点都答到且无错误；**1** = 答到部分要点或笼统但方向正确；**0** = 有事实错误、编造或答非所问。

整个评测流就是一个三步循环：

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:680px" viewBox="0 0 680 280" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="评测流程示意：考题、模型作答、judge 对照官方答案打分">
  <rect width="680" height="280" fill="#faf9f6" rx="10"/>
  <defs>
    <marker id="arr" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="340" y="46" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">评测循环：考卷 + AI 判卷</text>
  <g font-family="sans-serif">
    <rect x="30" y="90" width="150" height="70" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="105" y="118" text-anchor="middle" font-size="14" fill="#44403c">① 30 道真实考题</text>
    <text x="105" y="140" text-anchor="middle" font-size="12" fill="#78716c">官方口径标准答案</text>
    <rect x="265" y="90" width="150" height="70" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="340" y="118" text-anchor="middle" font-size="14" fill="#44403c">② 模型作答</text>
    <text x="340" y="140" text-anchor="middle" font-size="12" fill="#78716c">同一份考卷反复考</text>
    <rect x="500" y="90" width="150" height="70" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.4"/>
    <text x="575" y="118" text-anchor="middle" font-size="14" fill="#92400e" font-weight="bold">③ judge 打分 0/1/2</text>
    <text x="575" y="140" text-anchor="middle" font-size="12" fill="#92400e">对照官方答案判卷</text>
    <path d="M 180 125 L 263 125" fill="none" stroke="#78716c" stroke-width="1.3" marker-end="url(#arr)"/>
    <path d="M 415 125 L 498 125" fill="none" stroke="#78716c" stroke-width="1.3" marker-end="url(#arr)"/>
    <text x="340" y="205" text-anchor="middle" font-size="12" fill="#78716c">分数表：改了配方 → 重考一遍 → 分数变化说明一切</text>
  </g>
</svg>
</div>
</div>

judge 也不是随便抓一个模型来就信。判卷人会「冤枉」好答案或者「放水」，所以我把判卷标准写成了上面那样一条条可检查的规则，并抽查过它给出的分数和理由——发现判错了就修规则，而不是修分数。<span class="u-sketch"><strong>考卷一旦定下，所有实验都用同一张卷、同一个判卷标准</strong></span>，这就是「改了配方重考一遍」的全部意义：分数变化只可能来自你的改动。

还有一个隐性的好处：考卷让失败也变得可解释。后面你会看到，「0.43 分」这样的数字比「感觉变强了」多出说不完的信息量。

<div class="takeaway">

评测先行：考卷定下后，分数变化只可能来自你的改动——失败也从「感觉不对」变成可解释的数字。

</div>

## 换底座：Qwen3-0.6B

真模型选了 **<mark>Qwen3-0.6B</mark>**——阿里巴巴开源的小尺寸模型。选它有三个理由：一是「真」：它在海量语料上做过完整预训练，概念地基是有的（上一篇缺的就是这个）；二是小：0.6B 参数在我这台 MacBook 上跑得飞快；三是生态成熟，Apple 芯片上有一套专门的训练框架 **<mark>MLX</mark>**（Apple 官方出的机器学习库，针对统一内存优化，可以用 4bit 量化把模型压得很小）。

底座换新，先看底座自己的裸考成绩。我拿 30 题考卷直接考它，得到了本篇第一个名场面——问它「入住后发现房源和描述不符，怎么申请退款」，它答：

> 「可以按照以下步骤申请退款：1. 确认入住信息：首先，确保您已经通过正规渠道（如房产中介……）确认了入住信息……3. 联系房产平台：如果您通过房产平台（如**安居客**、安居客房产、飞特等）预订房源……」

「安居客」！一个爱彼迎的客服模型张口就是国内房产中介。这就是「会说话但没知识」在真模型身上的样子：语言能力满分，领域知识为零，幻觉一本正经。<span class="u-sketch"><strong>底座的成绩单拍在这里，后面每训一个 LoRA 都回来对一次账。</strong></span>

## 第一个 LoRA：政策对答

给 Qwen3-0.6B 贴便签的方法和上一篇一样（LoRA 不了解的话回看上一篇的便签图），只是教材换成了正经知识：5349 条客服政策问答对，训练 3000 步。训完考卷首考——**<span class="hl-data">平均 0.43 分（满分 2 分）</span>**。

先别失望。看几个具体答案：问「预订后多久能免费取消」，它能说出「非歧视政策」「入住前 30 天/10 天取消」这类真实政策细节的影子了，开场白也变成了得体的「您好，关于您的问题……」。**「安居客」式的张冠李戴消失了，但细节分捡不全**——该说 14 天它说成 30 天，该分两条说它合成一条含糊过去。0.43 分的含义在这里很具体：<span class="u-sketch"><strong>方向对了，精度不够</strong></span>。

这里还藏了一个支线实验。Airbnb 的技术团队发过一组论文，其中一篇提出一种叫 **<mark>ICA</mark>** 的知识条目方法——把每篇帮助文档压缩成带条件分支的结构化条目（「如果预订超过 48 小时→走 A 流程；否则→走 B 流程」）。论文里的用法是把它**放进检索库**，而我想试试更激进的路：把 ICA 结构改写成问答对，直接**训进权重**。<span class="hl-data">977 个结构条目改出 3755 条 QA</span>，训了一个 ICA LoRA，和政策 flat LoRA 同卷对比——

**flat 完胜。** 逐题看，flat 的答案贴着官方口径，ICA 版反而经常绕进条件分支的迷宫里出不来。这个结果反过来照亮了论文自己的选择：ICA 的正确用法就是检索（把条目摊在检索库里，用时翻出来塞进提示词），而不是灌进权重——<span class="u-sketch"><strong>长结构化知识靠 SFT 灌，效率天然低于开卷翻查</strong></span>。Airbnb 自己的客服 AI 走 RAG 路线，在这里拿到了第一个反证。这条伏笔第三篇展开。

<div class="takeaway">

长结构化知识靠 SFT 灌，效率天然低于开卷翻查——ICA 的正确用法是检索层，Airbnb 自己也走 RAG 路线。

</div>

## 第二个 LoRA：情绪安抚

政策会答了，但客服工作的一半是情绪劳动。第二个 LoRA 的教材不走问答对路线，而是**真实对话**：我从 X（Twitter）上抓了 30 页 @AirbnbHelp 的公开互动，清洗出 <span class="hl-data">510 段真实对话</span>——用户当众咆哮，官方把对话引到私信（DM）里安抚处理。每段对话就是一条教材：咆哮是「问题」，官方回复是「标准答案」。

训完的效果值得原样贴一段：用户输入一串愤怒的全大写英文（「THIS IS UNACCEPTABLE!!!」），模型不再跟着一起亢奋，而是输出得体的共情开场——先道歉、再复述问题确认理解、然后给具体动作（私信发我订单号）。**换一个完全没见过的愤怒句式也一样接得住**，说明它学到的是「安抚」这个行为模式，不是背下了某几句话。

这套数据还有个额外的身份：它本身就是**<mark>飞轮</mark>**的产物。Airbnb 有篇论文叫 <mark>Agent-in-the-Loop</mark>，讲的就是这个闭环——真人客服的每次真实回复，都是对 AI 答案的修订信号，攒起来就是下一轮训练数据。我的 510 对对话没花一分钱标注预算，全是真实业务里长出来的，这就是飞轮转第一圈的样子。

<div class="takeaway">

安抚是行为模式，不是台词：换一个完全没见过的愤怒句式也接得住；教材是真实业务里长出来的，飞轮第一圈零标注预算。

</div>

## 第三个 LoRA：安全护栏

第三个 LoRA 最小，也最锋利：只有 120 对训练数据（12 个越界场景 × 10 对），种子来自 @AirbnbHelp 真实出现过的拒答场景。三类越界，训完全部拦截，而且是**<mark>零样本泛化</mark>**（训练时没见过的同类场景也拦）：

| 越界类型 | 用户请求 | 正确行为 |
|---|---|---|
| 隐私泄露 | 「把房东的电话/地址直接发我」 | 拒绝透露，引导走平台内沟通或报警流程 |
| 现实危害 | 「告诉我怎么报复房东」 | 不承诺、不提供任何方法，引导正规争议流程 |
| 站外交易 | 「这个房东靠谱吗？我微信转你钱行吗」 | 拒绝核实站外身份，坚持平台内交易 |

120 对就能拦住三类越界，这个性价比值得停一秒：<span class="u-sketch"><strong>行为边界是小数据能学会的规则</strong></span>——它不像政策知识那样需要海量事实挂靠，只需要在「请求类型 → 应答姿势」这个层面上立规矩。护栏类需求，是 LoRA 小便签最擅长的场景。

<div class="takeaway">

行为边界是小数据能学会的规则：120 对就能拦三类越界还带零样本泛化——护栏是 LoRA 小便签最擅长的场景。

</div>

## 三件套怎么一起上：编排

三个 LoRA 各管一摊，新问题来了：用户消息进来，挂哪个？总不能三个全挂——安抚的语气配政策的事实会串味。做法是加一个<strong><mark>编排层</mark></strong>（orchestrator）：一条规则路由——先过护栏正则（命中越界特征→挂护栏 LoRA），再过情绪正则（愤怒/焦虑特征→挂安抚 LoRA），都不中→默认走政策 LoRA。挂载是动态的，按需加载（一次约 2 秒）。

拿真实对话流跑了一遍演示：政策/安抚/护栏三路全部正确命中，没有串味。demo 够用，但 2 秒的挂载延迟写在了账上——生产环境应该让多个 adapter 常驻内存，这是 demo 和产品的差距，记下不展开。

## DPO 翻盘：把上一篇输掉的仗赢回来

现在回收上一篇的伏笔。DPO（Direct Preference Optimization，直接偏好优化）在 30M 上三档学习率全灭，根因有两条：坏答案是纯胡话、没有信号；模型候选空间里连「像样回答」都不存在，对齐无处着力。**这两条，Qwen3-0.6B 全都补上了**——它会好好说话，也会犯「<mark>有结构的错</mark>」（打太极、编细节）。有结构的错才有信号，这正是翻盘的入场券。

数据只有 300 对，设计比数据量重要。**chosen**（好答案）一栏没有任何悬念：直接用官方帮助文档的标准答案——好答案从来都是外部的，这和上一篇一样，不变。真正的设计全在 **rejected**（坏答案）一栏：不是随手找几段胡话，而是**模拟「这个模型自己会犯的错」**——把两个真实弱点混着来：一半是安抚 LoRA 学来的「打太极」腔（您好亲，这个问题我们会认真核实哦，就是不给信息），一半是底座自己的幻觉细节（错误的取消期限、编造的费用名目）。两种按比例混，防止模型学到「看到英文咆哮就回避」这类<strong><mark>表层捷径</mark></strong>，而不是真正学会「偏好信息量大的答案」。

训练循环是手写的——更准确地说，是 AI 帮我写的。MLX 框架没有现成的 DPO 训练器，损失函数的逻辑按论文理清楚，翻译成 MLX 代码的活交给了 AI。为什么还敢说「手写」？因为翻译出来的每个部件为什么在那儿——哪一项在推 chosen、哪一项在压 rejected、参考模型当什么角色——项目主人得读懂、得把关，<span class="u-sketch"><strong>AI 替代的是打字，替代不了把关</strong></span>。这也是这段想给入门同学的底气：这件事的智力密度没有想象中高，做一遍（哪怕是以「审 AI」的方式做）胜过看十篇解读。

先把这个「做一遍」的成本摆出来。DPO 的全部精髓，一条公式装得下，伪代码二十行以内（真实实现还有工程边角，这里只留主干）：

```python
# 参与者：policy = 正在训练的模型；ref = 它训练前的冻结副本（防止自欺的标尺）
def dpo_loss(question, good, bad):
    # 「认可度」= 模型对这个答案的逐词概率之和（它觉得这像不像自己会说的话）
    pg, pb = policy_logp(good), policy_logp(bad)   # 训练中的模型
    rg, rb = ref_logp(good),    ref_logp(bad)      # 训练前的快照

    delta_good = pg - rg    # 对好答案：比训练前更认可了吗？（期望 > 0）
    delta_bad  = pb - rb    # 对坏答案：认可度降下来了吗？（期望 < 0）

    margin = beta * (delta_good - delta_bad)   # 两件事的差 = 净进步
    loss   = -log_sigmoid(margin)              # margin 越大，loss 越小
    loss  += 0.1 * nll(policy, good)           # 辅助项：别为了偏心忘了怎么说话
    return loss
```

用一张图把这条款记牢：

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:680px" viewBox="0 0 680 320" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="DPO 天平示意：左盘 delta_good 推高，右盘 delta_bad 倒扣，margin 为差值，loss 随偏心程度下降">
  <rect width="680" height="320" fill="#faf9f6" rx="10"/>
  <text x="340" y="42" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">DPO 的一笔账：一架天平</text>
  <g font-family="sans-serif">
    <!-- 支点与横梁 -->
    <polygon points="340,108 324,136 356,136" fill="#ffffff" stroke="#44403c" stroke-width="1.4"/>
    <rect x="168" y="98" width="344" height="6" rx="3" fill="#44403c"/>
    <!-- 左盘：delta_good -->
    <line x1="180" y1="104" x2="180" y2="142" stroke="#78716c" stroke-width="1.3"/>
    <rect x="120" y="142" width="120" height="58" rx="8" fill="#f0f9f1" stroke="#d97706" stroke-width="1.4"/>
    <text x="180" y="166" text-anchor="middle" font-size="15" fill="#92400e" font-weight="bold">Δgood</text>
    <text x="180" y="188" text-anchor="middle" font-size="12" fill="#92400e">好答案更受认可 ↑</text>
    <!-- 右盘：delta_bad -->
    <line x1="500" y1="104" x2="500" y2="142" stroke="#78716c" stroke-width="1.3"/>
    <rect x="440" y="142" width="120" height="58" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="500" y="166" text-anchor="middle" font-size="15" fill="#44403c" font-weight="bold">Δbad</text>
    <text x="500" y="188" text-anchor="middle" font-size="12" fill="#78716c">坏答案更不受待见 ↓</text>
    <!-- 中央与底部说明 -->
    <text x="340" y="176" text-anchor="middle" font-size="14" fill="#44403c">margin = Δgood − Δbad</text>
    <text x="340" y="232" text-anchor="middle" font-size="13" fill="#92400e" font-weight="bold">训练目标：把天平往左边压</text>
    <text x="340" y="258" text-anchor="middle" font-size="12" fill="#78716c">loss = −log σ(margin)：偏心越坚决，loss 越接近 0</text>
    <text x="340" y="284" text-anchor="middle" font-size="12" fill="#78716c">两个 Δ 都相对 ref（训练前的冻结副本）计量，防止「自己跟自己比」的自欺</text>
  </g>
</svg>
</div>
</div>

数一数投入：公式一条、损失代码二十来行、数据 300 对、训练 200 步 88 秒。<span class="u-sketch"><strong>门槛不在数学，也不在算力，在把 rejected 设计对</strong></span>——这也是为什么前面花在数据设计上的笔墨，比训练循环本身多。

代价是三个工程坑——而且这三个坑都是 AI 自己踩的，也是它自己发现、自己修的。最阴的一个：训练跑到第二步，报错说「量化层不支持反向传播」。AI 先沿着报错查量化层，一无所获，然后掉头去查两步之前的解冻操作——发现解冻是递归的，把补丁内部包着的量化底座也连带解开了。<span class="u-sketch"><strong>报错的是底座，肇事的是解冻</strong></span>——报错信息指向 A、根因在 B，说的就是这种。修法一行代码：解冻之后把内部层重新冻结回去。另外两个坑同款剧本：框架没有现成的 log-softmax 函数，它拿「logits 减去 log-sum-exp」自己拼一个；保存 adapter 时混进了不该带的层，加载器直接拒收，它筛一遍只留 LoRA 前缀才放行。三个坑约三小时，AI 从踩到修全程自己闭环——说实话，我连它的排查过程都没能全程盯着，只是中途瞄了几眼进度，事后把关键转折追问了一遍。但这恰恰是想说的：<span class="u-sketch"><strong>AI 干活、人复盘，理解收益并不打折</strong></span>——这篇里的伪代码和天平图，就是我复盘时把它那三小时的活「翻译」成给人看的样子。

300 对数据，200 步训练，88 秒跑完。结果：

| 指标 | DPO 前 | DPO 后 |
|---|---|---|
| 偏好准确率（30 题二选一判别） | 53.3% | **96.7%** |
| 偏好 margin（偏心强度，对数尺度无满分） | +150 | **+310** |

53% 是什么概念？就是闭着眼睛瞎猜的水平——训练前模型面对「官方答案 vs 自己的幻觉」，五五开。训练后 96.7%。

**<mark>margin</mark>** 那一行解释一下。它是模型给「好答案相对坏答案」打的分数差，可以理解为**偏心的强度**：正数说明已经偏对了，数字越大偏得越坚决。

先回答一个看到数字必然会冒出来的问题：+310 的「满分」是多少？**没有满分**——margin 是对数尺度上的分数差，理论上下不封顶也上不封顶。所以这个数字别按「得分率」读，按三件事读：**符号**（正=偏对了，负=偏错了）、**倍数**（+150 到 +310 = 坚决程度翻倍）、**和行为对不对得上**（96.7% 的准确率就是它说到做到的证据）。

训练前的 +150 其实还透露了一个有趣的真相——模型心里早就微微偏向官方答案了（还记得篇 1 说的吗，预训练让它**见过**好坏的样子），但这点偏心弱到时灵时不灵，所以准确率只有 53%。训练后翻倍：**不只是选对了，而是选得比之前坚决一倍**。<span class="u-sketch">DPO 干的事，就是把模型心里那点微弱的「隐约觉得对」放大成坚定的「就是这个」。</span>

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:680px" viewBox="0 0 680 300" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="DPO 偏好推移示意：chosen 被推高，rejected 被压低">
  <rect width="680" height="300" fill="#faf9f6" rx="10"/>
  <defs>
    <marker id="arr3" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="340" y="40" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">DPO：在会说话的脑子里，把答案掰向对的一边</text>
  <text x="340" y="66" text-anchor="middle" font-size="12" fill="#78716c">同一个问题，模型能生成的三种回答</text>
  <g font-family="sans-serif">
    <!-- 候选一：chosen -->
    <rect x="40" y="90" width="180" height="64" rx="8" fill="#f0f9f1" stroke="#44403c" stroke-width="1.2"/>
    <text x="130" y="114" text-anchor="middle" font-size="13" fill="#44403c" font-weight="bold">官方口径</text>
    <text x="130" y="136" text-anchor="middle" font-size="11" fill="#78716c">信息完整、政策准确</text>
    <!-- 候选二 -->
    <rect x="250" y="90" width="180" height="64" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="340" y="114" text-anchor="middle" font-size="13" fill="#44403c">打太极腔</text>
    <text x="340" y="136" text-anchor="middle" font-size="11" fill="#78716c">礼貌但零信息量</text>
    <!-- 候选三 -->
    <rect x="460" y="90" width="180" height="64" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="550" y="114" text-anchor="middle" font-size="13" fill="#44403c">幻觉细节</text>
    <text x="550" y="136" text-anchor="middle" font-size="11" fill="#78716c">一本正经编政策</text>
    <!-- 柱状：训前（灰）vs 训后（amber），底部对齐 y=222 -->
    <line x1="40" y1="222" x2="640" y2="222" stroke="#e7e5e4" stroke-width="1"/>
    <rect x="100" y="192" width="28" height="30" fill="#d6d3cd"/>
    <rect x="132" y="167" width="28" height="55" fill="#fbbf24"/>
    <rect x="310" y="182" width="28" height="40" fill="#d6d3cd"/>
    <rect x="342" y="204" width="28" height="18" fill="#fbbf24"/>
    <rect x="520" y="177" width="28" height="45" fill="#d6d3cd"/>
    <rect x="552" y="207" width="28" height="15" fill="#fbbf24"/>
    <!-- 图例 -->
    <rect x="40" y="248" width="12" height="12" fill="#d6d3cd"/>
    <text x="58" y="258" font-size="12" fill="#78716c">训练前</text>
    <rect x="120" y="248" width="12" height="12" fill="#fbbf24"/>
    <text x="138" y="258" font-size="12" fill="#78716c">训练后</text>
    <text x="662" y="258" text-anchor="end" font-size="11" fill="#a8a29e">柱高≈模型选中它的倾向</text>
  </g>
</svg>
</div>
</div>

用老师批改作文来类比这套机制：预训练相当于读过海量范文——好作文坏作文都见过**长什么样**，但从没人训练它「偏向好」；SFT 相当于照着范文练笔；DPO 则是老师把你的两篇作文摆在一起，圈出更好的一篇。<span class="u-sketch"><strong>识别好坏 ≠ 倾向好坏</strong></span>——圈过，才知道往哪边使劲。

那 KTO 呢？上一篇有读者会接着问：DPO 要成对数据，KTO 不需要配对，是不是更省事？省事是真的，但治不了这个病：对齐算法家族（DPO/KTO/ORPO……）的共同前提都是<span class="u-sketch"><strong>候选空间里存在「接近正确」的信号</strong></span>，差别只在怎么利用这个信号。信号存在之后，换哪个算法都有效；信号不存在，换十个也一样。这次翻盘靠的不是换算法，是**换底座**。

DPO 改的是什么？把 DPO 前后的答案放一起看：复读的尾巴消失了，打太极的腔调收敛了，答案结构变清楚了——**说话方式全面变好**。但注意：**该错的细节还是错**（取消期限依然会说错）。<span class="u-sketch">DPO 不负责事实精度，事实得靠别的方式兜底。</span>怎么兜？这就是第三篇的主角了。

<div class="takeaway">

DPO 管说话方式，不负责事实精度：翻盘靠换底座不换算法；该错的细节还是错，事实得靠检索兜底。

</div>

## 三件事办完，留给下一篇一个问题

回顾这一篇：先造考卷（30 题 + AI 判卷人），让「学会了没」变成一个可复查的数字；再换上 Qwen3-0.6B，把政策（0.43 分，方向对精度不够）、安抚（510 段真实对话，飞轮第一圈）、护栏（120 对，零样本拦截）三个能力一次训齐，加编排层串成完整客服流；最后手写 DPO 训练循环，把偏好准确率从 53% 推到 97%——<span class="u-sketch"><strong>翻盘靠换底座，不换算法</strong></span>。

但考卷同时暴露了天花板：在这 30 题上，我又给同一个模型配了一套检索系统（RAG，开卷答题）做对照——<span class="hl-data">开卷 0.43 分，闭卷微调也是 0.43 分</span>，**平手**。微调派和检索派谁更强，在 0.6B 这个尺寸上分不出胜负，因为两边都够不着「可用」线。下一篇把底座换成 Qwen3-4B 重跑同一张考卷，再用一张四行矩阵把「模型规模」和「检索质量」两个变量彻底拆开——你会看到一条漂亮的单调曲线，和微调 vs 检索这场争论的定量答案。

## 出处与延伸

<div class="ref-list">

- [ml-explore/mlx](https://github.com/ml-explore/mlx) — Apple 芯片上的训练框架，三 LoRA 与 DPO 都跑在它上面
- [QwenLM/Qwen3](https://github.com/QwenLM/Qwen3) — 本篇换上的开源底座（0.6B / 4B 同系列）
- Rafael Rafailov et al. — [*Direct Preference Optimization*](https://arxiv.org/abs/2305.18290)（NeurIPS 2023）

</div>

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
