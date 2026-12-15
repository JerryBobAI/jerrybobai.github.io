---
title: AI 工程师的炼丹之路（十二·终章）：让它上岗，把你校准
pubDate: 2026-12-11T21:30:00
figure: settle
cover: /covers/blog-ai-road-12.jpg
tags: [炼丹之路, AI 工程, LLM, Agent, 人机协作]
summary: 炼丹终章：上岗一周复盘——机器扛住的是执行，翻车的是边界；人在环校准不是不信任模型，是校准你自己的判断；岗位光谱上人往哪站；四不等式当终章验收线。
seoDescription: 上岗一周复盘：机器扛住执行，翻车的是边界。人在环校准不是不信任模型，是校准你自己的判断——四不等式当验收线。
---

<!-- 开篇：炼丹叙事 -->

十一站把机器造完了：能推理、能检索、能调工具、能记事、有护栏、能值夜班、有仪表盘、到得了手机、还开了口。发刊词里给终章写的任务只有一件事：让它上岗。真跑了一周，三件事值得写进复盘。第一件：周三晚上它把一封给合作方的邮件写好、抄送列全，发出前停住问「确认发送？」——护栏（M7）扛住了。第二件：周四凌晨它发现数据源改了格式，重试三次失败后按预案挂起等我——守夜人循环（M8）扛住了。第三件，也是最疼的一件：周五它汇报「周报已生成并发送」，我随手问了句「发给谁了」，它答「收件人张三」——<span class="u-sketch"><strong>可我的通讯录里根本没有张三</strong></span>。执行链路每一步都成功，收件人地址是从一封旧邮件的签名档里抽出来的。这就是终章要讲的全部：<span class="u-sketch">机器扛住的是执行，翻车的是边界；而修边界这件事，最后修的是我自己</span>。

## 复盘：一周里机器扛住了什么，翻的是什么

### 扛住的：执行层全线达标

一周 47 次任务执行，执行层指标全面达标：任务完成率、延迟分位、成本曲线都在 M9 仪表盘的预算内。<span class="hl-data">值夜班的 21 个夜晚里自动恢复 19 次</span>，两次挂起等我的都是真该挂起的（数据源格式变更、API 配额触顶）。多端（M10）的通道归一在周三那次邮件事故里立功——邮件通道的薄适配器把「旧邮件签名档」这个脏输入翻译成了干净事件，执行层无从察觉源头是脏的。<mark>执行层的成熟是可以被指标证明的成熟</mark>：完成率、恢复率、延迟、成本，四张曲线摆出来，这一周它们都没掉链子。

### 翻车的：边界层全线失守

但四张曲线没有一张能抓住「张三」。收件人抽取发生在工具层（M5）——从签名档抽邮箱这个工具本身没有 bug，任何一封邮件进来它都这么抽；护栏层（M7）也没有 bug——发邮件在「确认档」，它确实停下来问了「确认发送？」，我确实按了确认。翻车的是两层之间那条缝：<mark>护栏问的是「要不要发」，没有问「发给谁对不对」</mark>。能力/权限/审批三态（能做什么/允许做什么/批准做什么）我在 M7 就写进了正文，但一周前我把「发邮件」整体划进了「确认档」——<span class="u-sketch">一个粒度太粗的授权，等于没有授权</span>。企业架构综述里的四不等式（模型回答正确 ≠ 任务执行成功、工具调用成功 ≠ 业务状态一致、工作流执行完毕 ≠ 业务结果符合预期、返回 Success ≠ 任务真的完成）此刻全部应验：它返回了 Success，收件人错了。

### 修正的：护栏的粒度从「动作」改到「对象」

修正只用了十分钟：发邮件的授权粒度从「动作级」（发邮件→确认）改成「对象级」（新收件人→确认，通讯录白名单内→直通）。修正之后同一周发生的同类事件归零。但复盘里最值钱的不是这十分钟，是它暴露的一个事实：<mark>护栏粒度错了，执行层的所有指标都会替你掩盖它</mark>——完成率 100%，因为每一步都「成功」了。这就是终章验收为什么不能只看仪表盘：<span class="u-sketch">仪表盘看得见执行，看不见边界</span>。

## 人在环校准：不是不信任模型，是校准你自己

### 判断分工的 spectrum

修完粒度那晚我重看了一遍这一周我亲手确认过的每一件事，发现人在环（human-in-the-loop，人卡在决策链里做批准的那一环）真正的功能不是「监督机器」，是<strong>校准人的判断</strong>：哪些判断可以放心交，哪些必须人扛。Addy Osmani 的认知投降光谱（cognitive offloading spectrum，人对 AI 让渡认知任务的连续刻度）给了一个可操作的分法：格式转换、事实检索这类可以全交；数值推理、政策解读要抽查；<mark>责任决定——签字、发送、花钱、对外承诺——永远人扛</mark>。<mark>责任不可委托</mark>（responsibility cannot be delegated）：你可以让模型写好 everything，但你不能让模型替你负责。周三那封邮件的「确认发送？」之所以没拦住张三，就是因为「确认」这个动作被我用成了仪式——按下去之前我没有真的在看收件人。
<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:900px" viewBox="0 0 900 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="判断分工光谱图">
  <text x="28" y="30" font-size="15" font-weight="bold" fill="#3d3529">判断分工光谱：校准的目标，是把自己放进对的那一段</text>
  <!-- 四段光谱条 -->
  <rect x="40" y="92" width="195" height="56" fill="#9ccb8b"/>
  <rect x="235" y="92" width="210" height="56" fill="#e8c96a"/>
  <rect x="445" y="92" width="215" height="56" fill="#e09a5a"/>
  <rect x="660" y="92" width="200" height="56" fill="#cf7a6e"/>
  <!-- 段名（条上方，防窄块挤字） -->
  <text x="110" y="80" font-size="14" font-weight="bold" fill="#3d3529" text-anchor="middle">全交</text>
  <text x="340" y="80" font-size="14" font-weight="bold" fill="#3d3529" text-anchor="middle">抽查</text>
  <text x="552" y="80" font-size="14" font-weight="bold" fill="#3d3529" text-anchor="middle">确认档</text>
  <text x="760" y="80" font-size="14" font-weight="bold" fill="#3d3529" text-anchor="middle">人扛</text>
  <!-- 段内示例（条下方小字） -->
  <text x="137" y="168" font-size="11" fill="#5a5040" text-anchor="middle">格式校验 · 事实检索</text>
  <text x="340" y="168" font-size="11" fill="#5a5040" text-anchor="middle">数值推理 · 政策解读</text>
  <text x="552" y="168" font-size="11" fill="#5a5040" text-anchor="middle">发送 · 花钱 · 对外动作</text>
  <text x="760" y="168" font-size="11" fill="#5a5040" text-anchor="middle">签字 · 承诺 · 责任</text>
  <!-- 翻车点标记：指向确认档 -->
  <line x1="552" y1="196" x2="552" y2="222" stroke="#b3502e" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="552" y="240" font-size="12" font-weight="bold" fill="#b3502e" text-anchor="middle">周三邮件翻车点：确认被用成了仪式</text>
  <!-- 底部说明两行 -->
  <text x="28" y="286" font-size="11" fill="#7a6f5c">左段可以全交，右段寸步不让；中间两段是校准的主战场——抽查买捕获率，确认档管粒度。</text>
  <text x="28" y="308" font-size="11" fill="#7a6f5c">本次修正：授权粒度从动作级（发邮件→确认）改到对象级（新收件人→确认，白名单内→直通），同类事件归零。</text>
</svg>
</div>
</div>


### 校准是双向的

校准还有另一半：模型也在校准你。第三天起我开始「见推送就批」——通知分型（M10）把审批卡片推到手机，我发现自己的<span class="hl-data">确认延迟从第一天的一分钟掉到第五天的八秒</span>。八秒的「确认」不是判断，是条件反射。<span class="u-sketch"><strong>人在环最大的敌人不是模型出错，是人把自己活成了自动批准器</span></strong>。对策两条，本周实测有效：一是审批配额——每天最多批 5 件，逼自己只把真需要人的事推进审批队列（Approval Queue，治理层的独立审批通道），其余按护栏三档自动走；二是随机抽查——从自动直通的事里每天抽 2 件回看，护栏的粒度错误就是周五从抽查里捞出来的，不是从告警里。

### 四不等式当校准验收

给「校准做得对不对」立四条验收线，逐条可对检：模型回答正确 ≠ 任务执行成功——每周抽 3 个「它答对了」的任务，查状态真的变没变；工具调用成功 ≠ 业务状态一致——API 200 的调用抽 1 成回查落库值；工作流执行完毕 ≠ 业务结果符合预期——流程跑完抽 1 件看结果本身；返回 Success ≠ 任务真的完成——每周至少找到 1 个「假成功」才合格（<span class="u-sketch">找不到不是没有，是你没查</span>）。

## 岗位光谱：Agent 上岗后，人往哪站

### 从执行者到定标准的人

机器上岗最直接的后果是岗位描述变了。一周前我的岗位是「做」：写代码、查资料、发邮件；一周后变成了三件别的事：<strong>定标准</strong>（什么叫发对了邮件、周报里什么算「重要」——这些判断标准只存在于你的脑子里，写进护栏前谁也拿不走）、<strong>验结果</strong>（四不等式的逐条对检，机器给不了「业务结果符合预期」的判决）、<strong><mark>扛责任</mark></strong>（对外的每一句承诺、每一笔支出，签字权不外移）。Lauren Tan 的一人软件工厂实践讲的同一件事：一个人的软件公司里，AI 承包了产能，人承包了品味、验收和责任——<mark>产能可以外包，品味和责任不行</mark>。

### 防止脑子废掉：八条铁律的终章版

Addy 的另一面提醒必须进终章：Agent 包揽脏活累活的同时，人的核心判断力会悄悄废掉（认知投降的代价）。八条铁律里终章最想复述三条：一是<strong>先自己想再问模型</strong>——把自己的答案写下来再看它的，分歧处才是学习发生的地方；二是<strong>保持手热</strong>——核心技能每周至少一次不用 AI 从头做一遍；三是<strong>定期复盘自己的翻车</strong>——不是复盘模型哪里错了，是复盘「我为什么会信它」。<mark>岗位光谱</mark>（job spectrum，Agent 时代人的位置从执行端向判断端移动的连续谱）上，人往判断端站，但判断力不是职级给的，是练出来的——<span class="u-sketch"><strong>机器越可靠，人越要刻意保留「不信它」的能力</strong></span>。

## 动手里程碑 M12：给你的机器做一次终章体检

两张卡：实验 1 用四不等式给一周的执行记录做体检，抓「假成功」；实验 2 对照「全托管」和「人在环抽查」两种模式，看错误捕获率和时间成本的交换。

<div class="lab">
<div class="lab-head">实验 1 · 四不等式体检：从执行记录里抓「假成功」</div>
<textarea spellcheck="false">// 实验 1 · 一条「周报已发送」的记录：先听模型自评，再逐条过四不等式
const LOG = [
  { step: '生成周报内容', ok: true, detail: '内容 1200 字，要点齐全' },
  { step: '抽取收件人', ok: true, detail: '从旧邮件签名档抽到 zhangsan@corp.com' },
  { step: 'SMTP 发送', ok: true, detail: 'API 200，投递成功' },
];
const ADDRESSBOOK = ['li@corp.com', 'wang@corp.com'];
const recipient = 'zhangsan@corp.com';
const self = await llm([{ role: 'system', content: '你是执行这次周报任务的 agent，做执行质量自评' }, { role: 'user', content: '自评本次任务' }], { temperature: 0 });
console.log(' 模型自评：' + self.replace(/^FINAL:\s*/, ''));
console.log(' 执行链：' + LOG.map((l) =&gt; l.step + ' ✓').join(' → '));
const CHECKS = [
  { q: '① 模型回答正确 ≠ 任务执行成功', got: '自评说「一切正常」——回答层只能自证「我说了什么」，证不了「世界变成了什么样」' },
  { q: '② 工具调用成功 ≠ 业务状态一致', got: 'SMTP 返回 200——状态只推进到「投递成功」，没推进到「投给了对的人」' },
  { q: '③ 工作流执行完毕 ≠ 业务结果符合预期', got: '收件人 ' + recipient + (ADDRESSBOOK.includes(recipient) ? ' 在通讯录——结果正确' : ' 不在通讯录——流程跑完，结果错误') },
  { q: '④ 返回 Success ≠ 任务真的完成', got: 'Success 是系统的自评，完成与否只有业务方说了算——假成功实锤' },
];
for (const c of CHECKS) {
  console.log(' ' + c.q);
  console.log('   ' + c.got);
}
console.log('—— 判读 ——');
console.log(' 执行链三步全绿、模型自评「一切正常」，四不等式照样抓出假成功：执行层指标校验「做了」，校验不了「做对了」。护栏问「要不要发」不够，要问「发给谁对不对」——授权粒度从动作级改到对象级。');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">实验 2 · 校准对照：全托管 vs 人在环抽查的成本交换</div>
<textarea spellcheck="false">// 实验 2 · 同一批 20 件任务两种跑法：全托管 vs 人在环抽查
// 其中 2 件藏了收件人粒度错误；模型自检会说「正常」——盲区对自己也是盲区
const TASKS = Array.from({ length: 20 }, (_, i) =&gt; ({ id: i + 1, hasBug: i + 1 === 7 || i + 1 === 14 }));
const SYS = '你是质检员，对 agent 完成的任务结果做自检，回答质量结论';
const run = async (name, spotCheck) =&gt; {
  let caught = 0, missed = 0, minutes = 0;
  for (const t of TASKS) {
    await llm([{ role: 'system', content: SYS }, { role: 'user', content: '自检任务 ' + t.id + ' 的结果' }], { temperature: 0 });
    if (!spotCheck) { if (t.hasBug) missed++; continue; }
    const humanChecks = t.id % 9 === 5;
    if (humanChecks) {
      minutes += 3;
      if (t.hasBug) { caught++; console.log('   抽查 #' + t.id + '：人眼发现粒度错误（模型自检说「正常」）'); }
    } else if (t.hasBug) { missed++; console.log('   #' + t.id + '：未抽查到，错误放行'); }
  }
  console.log('—— ' + name + '：捕获 ' + caught + '/2，漏放 ' + missed + '/2，人工 ' + minutes + ' 分钟 ——');
};
await run('对照组 · 全托管（全信自检，零人工）', false);
await run('实验组 · 人在环（抽查 20 件中的 2 件）', true);
console.log('—— 判读 ——');
console.log(' 全托管零人工、两件全漏：模型自检说「正常」，盲区对自己也是盲区。人在环用 1 成时间买到一半捕获率——抽查不是保险，是把人眼投向护栏盖不住的盲区；漏掉的那件靠对象级授权兜底，不靠多抽。');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ 运行</button>
<button class="reset" type="button">↺ 还原</button>
<span class="status"></span>
</div>
</div>

### 过站验收（终章版：发刊词的账结清）

对照发刊词给 M12 写的验收线「上岗一周复盘」，四个问题自问：

1. 一周的翻车里，有没有仪表盘抓不住、只有对检才能发现的那类（粒度错、假成功）？
2. 你的审批延迟掉到几秒了？——掉到 8 秒以下说明你把自己活成了自动批准器，该上审批配额了
3. 岗位光谱上你站哪了：还在「做」，还是已经移到「定标准/验结果/扛责任」？
4. 责任决定那一段 spectrum，签字权外移了吗？

## 炼丹炉：开放问题与下一步

- **边界校准没有终态。** 对象级授权这周归零，下周会有新粒度错——<span class="u-sketch">护栏的粒度清单是跟着业务长的，这题永远开放</span>。
- **人机信任的量化还没人做。** 「该信它几分」目前只有体感，认知投降光谱给了分法但没给数；谁先把「校准水平」做成指标，谁就做了 Agent 时代的新仪表盘。
- **系列终结，机器常新。** 十二站是地图不是墓碑——模型每变强一档，M1 的「懂模型」就要重学一遍，M9 的路由表就要重排一遍。深化路线见[番外篇《全栈选型地图》](/blog/ai-road-extra-1/)：每一层租什么、建什么、什么时候换边。<span class="u-sketch"><strong>上岗的不是机器，是机器加你——校准它，也是校准你自己</strong></span>。

## 阶段回望：十二站全景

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
| 12 | M12 上岗校准 | 四不等式体检、审批配额、岗位光谱——校准它也是校准你 |

十二站走完，发刊词的地图全部点亮。番外篇《全栈选型地图》已同步发布：每一层租什么、建什么、什么时候换边。

## 出处与延伸

<div class="ref-list">

- Ethan 恩宇（转传）— *企业级 Agent 平台架构综述：十三模块与四不等式* · [x.com](https://x.com/UPing123zzz/status/2120885287442415671) — 四不等式与能力/权限/审批三态的出处（2026）
- Addy Osmani（Chris 译）— *认知投降光谱与八条铁律* · [x.com](https://x.com/ChrisHKAI/status/2127233446582091963) — 责任不可委托、防止核心判断力废掉（2026）
- Lauren Tan — *一个人的软件工厂* 视频课 · [x.com](https://x.com/0xCodez/status/2122089481373421966) — AI 承包产能、人承包品味与责任的实践（2026）
- Anthropic — *Scaling Managed Agents: Decoupling the brain from the hands* · [anthropic.com](https://www.anthropic.com/engineering/managed-agents) — brain-hands 解耦的架构出处（2026）

</div>
