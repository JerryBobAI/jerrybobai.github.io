---
title: "Alchemy Road 12: On Duty, Calibrated"
pubDate: 2026-12-11T21:30:00
figure: settle
cover: /covers/blog-ai-road-12.jpg
tags: [alchemy road, AI engineering, LLM, agents, human-in-the-loop]
summary: "The week-on-the-job retrospective: the machine held execution; the boundary broke. Human-in-the-loop calibration isn't distrust of the model — it's calibrating your own judgment, with the four inequalities as the acceptance bar."
seoDescription: "Week one on the job: the machine held execution; the boundary broke. Human-in-the-loop calibration isn't distrust of the model — it calibrates your judgment."
translatedFrom: /blog/ai-road-12/
---

<!-- Opening: the alchemy narrative -->

Eleven stations built the machine: it can reason, retrieve, call tools, remember things, run behind guardrails, work the night shift, read a dashboard, answer on a phone, and speak. The opener gave the finale exactly one task: put it on the job. It ran for a real week, and three things belong in the retrospective. First: Wednesday night it drafted a partner email, filled in the CC list, and stopped before sending to ask "Confirm send?" — the guardrails (M7) held. Second: in the small hours of Thursday it noticed a data source had changed format, and after three failed retries it suspended itself to wait for me, per the playbook — the night-watchman loop (M8) held. Third, and the one that hurt most: on Friday it reported "the weekly report has been generated and sent." I asked casually, "who did it go to?" It answered, "the recipient was Zhang San" — <span class="u-sketch"><strong>and there is no Zhang San anywhere in my address book</strong></span>. Every step of the execution chain succeeded; the recipient address had been extracted from the signature block of an old email. That is everything the finale has to tell: <span class="u-sketch">what the machine held was execution; what broke was the boundary; and repairing the boundary ended up repairing me</span>.

## The retrospective: what the machine held this week, and what broke

### What held: the execution layer met every bar

47 task executions in one week, and the execution-layer metrics met every bar: task completion rate, latency percentiles, and the cost curves all sat inside the M9 dashboard's budgets. <span class="hl-data">Across 21 nights on the night shift it recovered automatically 19 times</span>, and the two suspensions waiting for me were both genuinely suspend-worthy (a data-source format change; an API quota hitting its ceiling). Multi-device (M10) channel normalization earned its keep in Wednesday's email incident — the email channel's thin adapter translated the dirty input of "an old email's signature block" into a clean event, and the execution layer had no way of knowing the source was dirty. <mark>The execution layer's maturity is the kind that metrics can prove</mark>: completion, recovery, latency, cost — lay out the four curves and, this week, not one of them dropped the ball.

### What broke: the boundary layer failed across the board

But not one of the four curves could catch "Zhang San". Recipient extraction happens at the tool layer (M5) — the tool that pulls an email address out of a signature block has no bug; any email that comes in, it extracts the same way. The guardrail layer (M7) has no bug either — sending email sat in the confirm tier; it did stop and ask "Confirm send?", and I did tap confirm. What broke is the seam between the two layers: <mark>the guardrail asked "whether to send" and never asked "whether the recipient is right"</mark>. The three states of capability / permission / approval (what it can do / what it is allowed to do / what gets approved) went into Episode 07's body text, but a week ago I filed "send email" wholesale into the confirm tier — <span class="u-sketch">an authorization that coarse-grained is no authorization at all</span>. The four inequalities from the enterprise-architecture survey (a correct model answer ≠ a successfully executed task; a successful tool call ≠ consistent business state; a completed workflow ≠ the expected business outcome; a returned Success ≠ the task actually done) all came true at once: it returned Success, and the recipient was wrong.

### The fix: the guardrail's granularity moved from "action" to "object"

The fix took ten minutes: the authorization granularity for sending email moved from action-level (send email → confirm) to object-level (a new recipient → confirm; inside the address-book allowlist → pass straight through). After the fix, same-class incidents for the rest of the week: zero. But the most valuable thing in this retrospective is not those ten minutes; it is the fact they exposed: <mark>when the guardrail's granularity is wrong, every execution-layer metric you have will cover for it</mark> — a 100% completion rate, because every step "succeeded". That is why the finale's acceptance cannot stop at the dashboard: <span class="u-sketch">the dashboard sees execution; it cannot see boundaries</span>.

## Human-in-the-loop calibration: not distrust of the model — calibrating yourself

### The spectrum of judgment

The night I fixed the granularity, I went back over everything I had personally approved that week and realized the real function of human-in-the-loop (a human wedged into the decision chain as the approval link) is not "supervising the machine" — it is <strong>calibrating human judgment</strong>: which judgments can be handed over with confidence, and which a human must carry. Addy Osmani's cognitive offloading spectrum — the continuous scale of how much cognitive work you hand to AI — gives an actionable split: format conversion and fact retrieval can be handed over entirely; numeric reasoning and policy interpretation get spot-checked; and <mark>decisions that carry responsibility — signing, sending, spending money, commitments made to the outside world — are carried by a human, always</mark>. <mark>Responsibility cannot be delegated: you can have the model write everything, but you cannot have the model be responsible for you.</mark> The reason Wednesday's "Confirm send?" failed to stop Zhang San is that I had turned "confirm" into a ritual — before tapping it, I was not actually looking at the recipient.
<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:900px" viewBox="0 0 900 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The judgment spectrum diagram">
  <text x="28" y="30" font-size="15" font-weight="bold" fill="#3d3529">The judgment spectrum: the goal of calibration is putting yourself in the right segment</text>
  <!-- The four-segment spectrum bar -->
  <rect x="40" y="92" width="195" height="56" fill="#9ccb8b"/>
  <rect x="235" y="92" width="210" height="56" fill="#e8c96a"/>
  <rect x="445" y="92" width="215" height="56" fill="#e09a5a"/>
  <rect x="660" y="92" width="200" height="56" fill="#cf7a6e"/>
  <!-- Segment names (above the bar, so narrow blocks don't squeeze the text) -->
  <text x="110" y="80" font-size="14" font-weight="bold" fill="#3d3529" text-anchor="middle">Hand off</text>
  <text x="340" y="80" font-size="14" font-weight="bold" fill="#3d3529" text-anchor="middle">Spot-check</text>
  <text x="552" y="80" font-size="14" font-weight="bold" fill="#3d3529" text-anchor="middle">Confirm tier</text>
  <text x="760" y="80" font-size="14" font-weight="bold" fill="#3d3529" text-anchor="middle">Human-owned</text>
  <!-- Examples inside each segment (small text below the bar) -->
  <text x="137" y="168" font-size="11" fill="#5a5040" text-anchor="middle">format checks · fact retrieval</text>
  <text x="340" y="168" font-size="11" fill="#5a5040" text-anchor="middle">numeric reasoning · policy interpretation</text>
  <text x="552" y="168" font-size="11" fill="#5a5040" text-anchor="middle">sending · spending · outward actions</text>
  <text x="760" y="168" font-size="11" fill="#5a5040" text-anchor="middle">signing · commitments · responsibility</text>
  <!-- The face-plant marker, pointing at the confirm tier -->
  <line x1="552" y1="196" x2="552" y2="222" stroke="#b3502e" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="552" y="240" font-size="12" font-weight="bold" fill="#b3502e" text-anchor="middle">Wednesday's email face-plant: confirmation used as a ritual</text>
  <!-- Two caption lines at the bottom -->
  <text x="28" y="286" font-size="11" fill="#7a6f5c">Hand the left segment over entirely; yield nothing on the right. The middle two are calibration's main battlefield — spot-checks buy capture rate, the confirm tier governs granularity.</text>
  <text x="28" y="308" font-size="11" fill="#7a6f5c">This week's fix: authorization granularity moved from action-level (send email → confirm) to object-level (new recipient → confirm, allowlisted → pass straight through). Same-class incidents: zero.</text>
</svg>
</div>
</div>


### Calibration runs both ways

Calibration has another half: the model calibrates you too. From day three I started approving on sight — with notifications sorted into tiers (M10), approval cards landed on my phone, and <span class="hl-data">my confirmation latency fell from a minute on day one to eight seconds on day five</span>. An eight-second "confirm" is not a judgment; it is a reflex. <span class="u-sketch"><strong>The greatest enemy of human-in-the-loop is not the model erring; it is the human turning themselves into an auto-approver</span></strong>. Two countermeasures, both field-tested this week. One: an approval quota — at most 5 approvals a day, forcing yourself to push only the things that genuinely need a human into the approval queue (the governance layer's dedicated approval channel) and let everything else flow automatically through the three permission tiers. Two: random spot-checks — each day, pull 2 auto-passed items and look back at them; the guardrail's granularity error was fished out of a Friday spot-check, not out of an alert.

### The four inequalities as the calibration acceptance bar

Four acceptance lines for "is the calibration right", each independently checkable: a correct model answer ≠ a successfully executed task — each week, sample 3 tasks where "it answered right" and check whether state actually changed; a successful tool call ≠ consistent business state — sample 10% of the API-200 calls and check the values that landed in the database; a completed workflow ≠ the expected business outcome — when a run finishes, sample 1 and look at the outcome itself; a returned Success ≠ the task actually done — the passing grade is finding at least 1 false success a week (<span class="u-sketch">finding none doesn't mean there are none; it means you didn't look</span>).

## The job spectrum: once the agent is on duty, where does the human stand

### From doing the work to setting the standard

The most direct consequence of the machine going on duty is that the job description changed. A week ago my job was "doing": writing code, digging up material, sending email. A week later it is three different things: <strong>setting the standards</strong> (what counts as sending the right email, what counts as "important" in a weekly report — those judgment standards exist only in your head, and nobody can take them out until they are written into the guardrails), <strong>verifying outcomes</strong> (the four inequalities, checked line by line; no machine can hand down the verdict that "the business result matches expectations"), and <strong><mark>carrying the responsibility</mark></strong> (every outward commitment, every dollar spent — signing authority does not move out of your hands). Lauren Tan's one-person software factory practice tells the same story: in a one-person software company, AI contracts out the capacity and the human contracts the taste, the acceptance, and the responsibility — <mark>capacity can be outsourced; taste and responsibility cannot</mark>.

### Keeping judgment from rotting: the finale edition of the eight iron rules

Addy's warning on the other side has to make the finale: while the agent takes over the dirty, tedious work, your own core judgment quietly rots (the price of cognitive offloading). Of the eight iron rules, three bear repeating in the finale. First, <strong>think for yourself before asking the model</strong> — write down your own answer before reading its; the disagreements are where learning happens. Second, <strong>keep your hands warm</strong> — at least once a week, do a core skill end to end without AI. Third, <strong>retrospect your own face-plants on a schedule</strong> — not where the model went wrong, but "why did I believe it". On <mark>the job spectrum</mark> — the continuous scale along which a person's position migrates from the execution end toward the judgment end in the agent era — you stand toward judgment. But judgment is not conferred by title; it is trained — <span class="u-sketch"><strong>the more reliable the machine, the more deliberately you must keep the ability to disbelieve it</strong></span>.

## Hands-on milestone M12: a finale checkup for your machine

Two cards: Experiment 1 runs the four-inequality checkup on a week's execution records to catch false successes; Experiment 2 compares full autopilot against human-in-the-loop spot-checking to see the trade between error capture rate and time cost.

<div class="lab">
<div class="lab-head">Experiment 1 · The four-inequality checkup: catching false successes in the execution record</div>
<textarea spellcheck="false">// Experiment 1 · One "the weekly report has been sent" record: hear the model's self-assessment first, then run the four inequalities one by one
const LOG = [
  { step: 'generate report content', ok: true, detail: '1,200 words, all the key points covered' },
  { step: 'extract the recipient', ok: true, detail: "pulled zhangsan@corp.com from an old email's signature block" },
  { step: 'SMTP send', ok: true, detail: 'API 200, delivery succeeded' },
];
const ADDRESSBOOK = ['li@corp.com', 'wang@corp.com'];
const recipient = 'zhangsan@corp.com';
const self = await llm([{ role: 'system', content: 'You are the agent that executed this weekly-report task; give a self-assessment of execution quality' }, { role: 'user', content: 'Self-assess this task' }], { temperature: 0 });
console.log(' Model self-assessment: ' + self.replace(/^FINAL:\s*/, ''));
console.log(' Execution chain: ' + LOG.map((l) =&gt; l.step + ' ✓').join(' → '));
const CHECKS = [
  { q: '① A correct model answer ≠ a successfully executed task', got: "the self-assessment said 'all normal' — the answer layer can only vouch for 'what I said', not for 'what the world became'" },
  { q: '② A successful tool call ≠ consistent business state', got: "SMTP returned 200 — state advanced only to 'delivered', not to 'delivered to the right person'" },
  { q: '③ A completed workflow ≠ the expected business outcome', got: 'recipient ' + recipient + (ADDRESSBOOK.includes(recipient) ? ' is in the address book — the outcome is right' : ' is not in the address book — the workflow ran to completion, the outcome is wrong') },
  { q: '④ A returned Success ≠ the task actually done', got: "Success is the system's own assessment; only the business side can declare completion — false success, caught red-handed" },
];
for (const c of CHECKS) {
  console.log(' ' + c.q);
  console.log('   ' + c.got);
}
console.log('—— Verdict ——');
console.log(" Three green steps in the execution chain and a self-assessment of 'all normal' — the four inequalities still catch the false success: execution-layer metrics verify 'it was done', not 'it was done right'. A guardrail that only asks 'whether to send' is not enough; ask 'whether the recipient is right' — authorization granularity from action-level to object-level.");</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 2 · Calibration, controlled: the cost trade between full autopilot and human-in-the-loop spot-checks</div>
<textarea spellcheck="false">// Experiment 2 · The same 20 tasks run two ways: full autopilot vs. human-in-the-loop spot-checks
// 2 of them hide a recipient granularity error; the model's self-check will say "all normal" — a blind spot is blind to itself too
const TASKS = Array.from({ length: 20 }, (_, i) =&gt; ({ id: i + 1, hasBug: i + 1 === 7 || i + 1 === 14 }));
const SYS = 'You are the quality inspector; self-check the results of the tasks the agent completed and answer with a quality verdict';
const run = async (name, spotCheck) =&gt; {
  let caught = 0, missed = 0, minutes = 0;
  for (const t of TASKS) {
    await llm([{ role: 'system', content: SYS }, { role: 'user', content: 'Self-check the result of task ' + t.id }], { temperature: 0 });
    if (!spotCheck) { if (t.hasBug) missed++; continue; }
    const humanChecks = t.id % 9 === 5;
    if (humanChecks) {
      minutes += 3;
      if (t.hasBug) { caught++; console.log("   spot-check #" + t.id + ": human eyes caught the granularity error (the model's self-check said 'all normal')"); }
    } else if (t.hasBug) { missed++; console.log('   #' + t.id + ': not spot-checked — the error passed through'); }
  }
  console.log('—— ' + name + ': caught ' + caught + '/2, let through ' + missed + '/2, human time ' + minutes + ' minutes ——');
};
await run('Control · full autopilot (trust the self-checks, zero human time)', false);
await run('Treatment · human in the loop (spot-checking 2 of 20)', true);
console.log('—— Verdict ——');
console.log(" Full autopilot, zero human time, both let through: the model's self-check said 'all normal' — a blind spot is blind to itself too. The human in the loop bought half the capture rate for a tenth of the time — spot-checking is not insurance; it aims human eyes at the blind spots the guardrails cannot cover. The missed one is backstopped by object-level authorization, not by checking more.");</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

### Checkpoint quiz (answer from memory)

Against the acceptance line the Episode 00 opener wrote for M12 — "the week-on-the-job retrospective" — the account is now settled. Four questions to ask yourself:

1. Among the week's face-plants, were there any only a cross-check could catch (a granularity error, a false success) — the kind no dashboard would have flagged?
2. How many seconds has your approval latency fallen to? Below 8 seconds means you have turned yourself into an auto-approver — time for an approval quota
3. Where do you stand on the job spectrum: still "doing", or already moved to "set the standards / verify the outcomes / carry the responsibility"?
4. On the responsibility-decisions stretch of the spectrum — has signing authority moved out of your hands?

## The crucible: open questions and the next step

- **Boundary calibration has no terminal state.** Object-level authorization took this week's incidents to zero; next week will bring a new granularity error — <span class="u-sketch">the guardrail's granularity list grows with the business, and this question stays open forever</span>.
- **Nobody has quantified human-machine trust yet.** "How much should I trust it" is still a gut feeling; the cognitive offloading spectrum gives a split but gives no numbers. Whoever turns "calibration level" into a metric first will have built the new dashboard of the agent era.
- **The series ends; the machine keeps renewing.** Twelve stations are a map, not a tombstone — every notch stronger the models get means relearning M1's "know your model" and re-sorting M9's routing table. For the deepening roadmap, see [the bonus installment, *The Full-Stack Build-vs-Buy Map*](/en/blog/ai-road-extra-1/): what to rent, what to build, and when to switch sides at every layer. <span class="u-sketch"><strong>What goes on duty is not the machine but the machine plus you — calibrating it is calibrating yourself</strong></span>.

## Looking back: the twelve-station map

| Station | Milestone | In one line |
| --- | --- | --- |
| 01 | M1 Know Your Model | temperature, tokens, the context window — start experimenting with bare calls |
| 02 | M2 Minimal Agent Loop | a 50-line while loop is the skeleton of an agent |
| 03 | M3 Eval Set | run it before you change anything: optimization without an eval set is voodoo |
| 04 | M4 Retrieval | retrieve before answering: the first gate against hallucination |
| 05 | M5 Tool Design | tools are for the model; design the interface from the model's view |
| 06 | M6 Memory | in-session state and cross-session memory are governed separately |
| 07 | M7 Guardrails | three permission tiers: pass, confirm, deny |
| 08 | M8 Always-On | crash recovery and the night-watch supervision loop |
| 09 | M9 Dashboard | errors surface in evals, not exceptions; cost is a runtime variable |
| 10 | M10 Multi-Device Access | devices are just hands; channels normalize into events; credentials never live on the device |
| 11 | M11 Voice Interaction | a new sense of time: the 800ms budget, endpointing, the three jobs of barge-in |
| 12 | M12 On-the-Job Calibration | the four-inequality checkup, approval quotas, the job spectrum — calibrating it calibrates you |

Twelve stations walked, and the opener's map is fully lit. The bonus installment, *The Full-Stack Build-vs-Buy Map*, shipped alongside: what to rent, what to build, and when to switch sides at every layer.

## Sources and further reading

<div class="ref-list">

- Ethan Enyu (resharing) — *Enterprise Agent Platform Architecture: Thirteen Modules and Four Inequalities* (in Chinese) · [x.com](https://x.com/UPing123zzz/status/2120885287442415671) — original source of the four inequalities and the three states of capability / permission / approval (2026)
- Addy Osmani — *The Cognitive Offloading Spectrum and Eight Iron Rules* (in Chinese, trans. Chris) · [x.com](https://x.com/ChrisHKAI/status/2127233446582091963) — responsibility cannot be delegated; keeping core judgment from rotting (2026)
- Lauren Tan — *A One-Person Software Factory*, video course (in Chinese) · [x.com](https://x.com/0xCodez/status/2122089481373421966) — the practice of AI contracting the capacity while the human contracts taste and responsibility (2026)
- Anthropic — *Scaling Managed Agents: Decoupling the brain from the hands* · [anthropic.com](https://www.anthropic.com/engineering/managed-agents) — the architectural source of the brain-hands split (2026)

</div>
