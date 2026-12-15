---
title: "Alchemy Road 8: The Night Shift"
pubDate: 2026-12-10T09:08:00
figure: elevator
cover: /covers/blog-ai-road-08.jpg
tags: [alchemy road, AI engineering, LLM, agents, always-on systems]
summary: "Lesson eight: from 'it moves when you call' to 'it wakes on its own' — inbox, timers, and the full failure playbook (retry, degrade, idempotency, crash recovery) tested live. Reliability never comes from the model's good intentions."
seoDescription: "From move-when-called to wakes-on-its-own: inbox, timers, retry, degrade, idempotency, crash recovery — reliability never comes from model self-discipline."
translatedFrom: /blog/ai-road-08/
---

<!-- Opening: the alchemy narrative -->

After Episode 07 shipped I got cocky and put the support agent on the night shift: every night at ten, summarize the day's tickets and post the summary to the ops channel. Night one was perfect. Night two, two identical summaries appeared in the channel — the logs later showed the send call hit an API timeout at the moment of posting, and the retry ran the whole job a second time. Night three was better still: the ticket system glitched and returned nothing, the agent thought about it, and posted "no anomalies today" — <strong>and that was the night a real complaint went unseen</strong>. Two consecutive face-plants, and <span class="u-sketch">not one of the failure points was model capability: the duplicate send was an unguarded side effect, and the false all-clear came from treating "read failed" as "nothing happened"</span>. The hard part of an agent that wakes on its own is not getting it to move — it is <span class="u-sketch"><strong>finishing the work with nobody watching, and not botching it</strong></span>. That is what this episode takes apart.

## The theory map: always-on is an experience, not a way of running

### First, kill an illusion: an agent is never "running" the whole time

"Always-on agent" sounds like a small sprite living in your server, on call around the clock. The truth is mundane: the agent spends almost all of its time asleep (burning zero tokens), wakes on an event, runs a short burst of work, writes its state back to external storage, and goes back to sleep. <mark>"Always-on" describes the user's experience, not the execution model</mark>. Engineering-wise this is <span class="u-sketch">an event-driven distributed system with externalized state</span> — scary-sounding, but it unpacks into three iron rules: state must live outside (between runs, the only thing that survives is external storage; the worker itself is replaceable at any moment); every run can happen twice (a worker that dies mid-run is replaced by a new one that claims the same event — so side effects inside a run must survive replay); sleep is free (managed offerings that bill by runtime only count the time a thread is actually running).

One more governing principle, made sharpest by the write-ups of Anthropic's always-on architecture (source at the end): <span class="u-sketch"><strong>workflow outside, agent inside</strong></span> — the inbox, the scheduler, and the dispatcher are all pre-written deterministic code; only inside the run does control pass to the model. <mark>Reliability lives in the outer layer, flexibility in the inner one</mark>. That sentence is this episode's backbone: every failure-mode fix below grows out of the deterministic layer.

### inbox and timers: closing the entrances

Two of the five primitives are entrance hardware. The <strong>inbox (event mailbox)</strong>: every trigger — a customer message, a timer expiring, an approval result — is first written as a row in a table, claimed and processed by exactly one worker. The minimal implementation is one database table plus a background loop. It provides <strong><mark>at-least-once</mark></strong> semantics: <span class="u-sketch">events are never lost, but crash-and-retry means <strong>an event may be processed twice</strong></span> — that "may be twice" is the root of night two's face-plant in the opening, and the fix comes in the next section. <strong>Timers</strong> come in two kinds: a follow-up is a deadline the agent sets for itself ("check in two hours whether the customer has replied"), a schedule is periodic work with a known rhythm (the ten-o'clock ticket summary). Timers live in their own table, not stuffed into the inbox — the inbox should only hold events that can be handled now; the scheduler polls due timers and <strong>rewrites them as inbox events</strong> before waking a worker, instead of launching tasks directly — that way timer triggers enjoy the same de-duplication and single-worker guarantees.

### The full failure table: redeeming Episode 07's IOU

The crucible in Episode 07 asked "and after circuit breaking?" The answer is a four-cell table. To decide how to handle any failure, <span class="u-sketch">make the first cut on <strong>the nature of the error</strong></span>:

- <strong>Retry</strong>: retry transient errors only — timeouts, throttling, network jitter, the class where the next attempt can genuinely succeed; bad parameters and missing permissions are permanent errors, and retrying ten thousand times returns the same result — mark them failed and hand off to a human. Retries need a cap and backoff (2 seconds, 4, 8 — not machine-gun re-firing).
- <strong>Degradation</strong>: when the main path dies, take the backup — swap in a fallback model when the primary times out, read the cache replica when the database is unreachable, and when the full briefing cannot be generated, send a short one that says it is incomplete. The essence of degradation is <span class="u-sketch"><strong>saying so plainly</strong>, not pretending to be whole</span>.
- <strong>Idempotency</strong>: under at-least-once, side effects will face replay; the move that makes replay safe is <strong>de-duplication by a stable ID</strong> — before sending, check "has the confirmation text for this refund (order O-1002) gone out already?" and skip if it has. Note that idempotency lives in your code, not in the model's conscience — same family as Episode 07's "guardrails are code": <mark>the model's every "got it, I'll be careful" must never be load-bearing as a de-dupe mechanism</mark>.
- <strong>Crash recovery</strong>: a worker dying is not the scary part; the scary part is the replacement worker knowing nothing about the previous shift. The fix is a software-engineering oldie — <strong>the shift handover</strong>: a one-command startup script (init.sh), a checkable task list (feature list), a rolling progress log (progress file). A new session opens with three anchoring steps: confirm the working directory, read the progress and the list, pick the highest-priority unfinished item and start. In Anthropic's long-horizon experiments, the control group without these three things would "look around and declare the mission complete" — with the task only half done.

### Unattended, who keeps watch

During the day you are nearby and the three permission tiers (Episode 07) suffice; at night there is no one, so the gatekeeping has to be redesigned. The always-on architecture's answer is a three-way call on every tool invocation: <strong>run it / block it / stop and ask a human</strong>. Anthropic's auto mode uses a classifier to review automatically: it sees only the user message and the tool call (the model's own words and tool outputs are stripped out, so the tool result cannot talk it into anything), and on a block, the refusal is handed back as a tool result so the model can "find a safer path". The measured numbers are worth memorizing: false positives 0.4% (an experience metric), false negatives 17% (a safety metric) — the control is that under manual mode users already approve 93% of confirmation requests, so auto mode's value is not out-judging humans but <span class="u-sketch">freeing humans from the 93% of approvals, to look at the rest</span>. Two red lines: first, <strong>auto is not a human gate</strong> — a call judged "safe" executes before any human has seen it; second, external content (webhooks, raw emails) packaged in as a "user message" gets treated as user intent and waves through calls that should be refused — <mark>external events are forever data, never intent</mark>.

Grok Bot's ten-recipe list gives the user-side version of the same thing — give every Bot a <strong><mark>Never</mark> field</strong>. The ten Nevers sort into three classes: never overstep on irreversible actions (cancel, pay, deploy, publish, send), honesty constraints (no padding numbers, no guessing emails, no hiding disagreements), privacy boundaries (no sharing notes). The recipe skeleton is three lines: Runs (cadence) / Replaces (who it replaces) / Never (red lines it may never cross) — <span class="u-sketch">you do not even need a platform; three lines of text are a job description for an unattended post</span>.

### Restrain the output: stay quiet first, earn attention later

The most underrated failure of an always-on agent is <strong>talking too much</strong>: remind the user of the same thing repeatedly and they start ignoring it — <span class="u-sketch">trust is banked one silence at a time</span>. A run can end three ways: send a message; decide nothing needs sending this time (most of the time that is the right choice); or stop and wait for a human (a deferred tool call — request permission or missing information, and the answer returns as a new event that continues the run). The tuning for send volume is homely: put "when in doubt, do not send" in the prompt, but the real gate is the <strong>ledger of messages already sent</strong> — date, source, stable ID, status, checked before every send, so the same thing is never flagged twice. And one honesty principle deserves its own law: <mark>a failed read is not "nothing happened"</mark> — if the data source could not be read, the briefing says so; a read failure must never be rendered as "no anomalies today". That is precisely the opening's third-night face-plant.

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 310" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Anatomy of the always-on agent loop: three event classes land in the inbox table first; a single worker claims one and runs a short run (read memory, do the work, write state back), then sleeps until the next event — sleep costs zero tokens; along the bottom, the four-cell failure table: retry transient errors only, degrade to the backup path, idempotency against replay, crash recovery via external state">
<defs>
<marker id="arw8" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#c26d4f"/></marker>
<marker id="arwg8" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#a8a29e"/></marker>
</defs>
<rect x="0.5" y="0.5" width="759" height="309" rx="10" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<rect x="22" y="56" width="140" height="170" rx="10" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="36" y="80" font-size="13" fill="#44403c" font-weight="bold">Event sources</text>
<rect x="36" y="92" width="112" height="26" rx="4" fill="#f5f5f4"/><text x="46" y="109" font-size="11" fill="#78716c">Customer messages</text>
<rect x="36" y="126" width="112" height="26" rx="4" fill="#f5f5f4"/><text x="46" y="143" font-size="11" fill="#78716c">Timer expires</text>
<rect x="36" y="160" width="112" height="26" rx="4" fill="#f5f5f4"/><text x="46" y="177" font-size="11" fill="#78716c">Approval results</text>
<text x="36" y="208" font-size="10" fill="#a8a29e">idle while you sleep</text>
<rect x="228" y="56" width="150" height="170" rx="10" fill="#ffffff" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="242" y="80" font-size="13" fill="#7e4630" font-weight="bold">inbox: the event table</text>
<rect x="242" y="92" width="122" height="26" rx="4" fill="#f5f5f4"/><text x="252" y="109" font-size="11" fill="#78716c">pending event</text>
<rect x="242" y="126" width="122" height="26" rx="4" fill="#f5f5f4"/><text x="252" y="143" font-size="11" fill="#78716c">pending event</text>
<rect x="242" y="160" width="122" height="26" rx="4" fill="#f5f5f4"/><text x="252" y="177" font-size="11" fill="#78716c">pending event</text>
<text x="242" y="208" font-size="10" fill="#a8a29e">one worker claims it</text>
<rect x="470" y="56" width="230" height="170" rx="10" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="484" y="80" font-size="13" fill="#44403c" font-weight="bold">worker short run (minutes)</text>
<rect x="484" y="92" width="202" height="26" rx="4" fill="#f5f5f4"/><text x="494" y="109" font-size="11" fill="#78716c">read memory → work → write back</text>
<rect x="484" y="126" width="202" height="26" rx="4" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="494" y="143" font-size="11" fill="#7e4630">before sending: ledger de-dupe</text>
<rect x="484" y="160" width="202" height="26" rx="4" fill="#f5f5f4"/><text x="494" y="177" font-size="11" fill="#78716c">sleep → 0 tokens till next event</text>
<text x="484" y="208" font-size="10" fill="#a8a29e">workflow outside · agent inside</text>
<line x1="162" y1="130" x2="222" y2="130" stroke="#c26d4f" stroke-width="1" marker-end="url(#arw8)"/>
<line x1="378" y1="130" x2="464" y2="130" stroke="#c26d4f" stroke-width="1" marker-end="url(#arw8)"/>
<text x="163" y="122" font-size="10" fill="#a8a29e">table first</text>
<text x="385" y="122" font-size="10" fill="#a8a29e">claimed</text>
<rect x="22" y="256" width="716" height="44" rx="6" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="36" y="274" font-size="12" fill="#44403c" font-weight="bold">The failure-mode table (Episode 07's IOU, redeemed)</text>
<text x="36" y="292" font-size="11" fill="#78716c">retry · transient only, cap+backoff | degrade · failover, flag gaps | idempotency · stable-ID de-dupe | recovery · handover docs</text>
</svg>
</div>
</div>

<div class="takeaway">Always-on is an experience, not an execution model: events land in the inbox, a single worker runs a short run, state lives outside, sleep costs zero tokens. All the reliability sits in the outer deterministic code — retry transient errors only, degrade while saying so, de-dupe with stable IDs, recover via shift handover; gatekeeping is a three-way call, external events are data not intent, and a failed read is not "nothing happened".</div>

## Hands-on milestone M8: finishing the work unattended

The endpoint reuses the configuration from the previous episodes. This episode's experiments return to the support agent — put it on the night shift: Experiments 1 and 2 fix the opening's two face-plants (the ledger blocks duplicates, honest degradation cures the false all-clear, the stable ID kills the replay at its root), and Experiment 3 completes the last cell of the failure table (crash recovery). All three experiments share one worldview: <span class="u-sketch"><strong>the model only handles the small work inside the run; every ounce of reliability lives in the code outside</strong></span>.

<div class="lab">
<div class="lab-head">Experiment 1 · Night-shift rhythm, controlled: a bare cron job vs. the sent-ledger</div>
<textarea spellcheck="false">// Experiment 1 · Three simulated night shifts: a ticket briefing generated at 22:00 each night and posted to the ops channel
// Control: send directly. Treatment: check the sent-ledger (ledger) before sending + flag unread data honestly
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '...' : c; };
const SYS = 'You are the night-shift reporter. Write a one-page briefing from the ticket data in your memory; if a data source was not read, say "data source not read" plainly — fabricating "no anomalies today" is forbidden.';
const NIGHTS = [
  { day: 'night one', data: '42 tickets, 3 refunds processed, no escalated complaints' },
  { day: 'night two', data: '38 tickets, 1 refund processed, 1 complaint escalating', replay: true },
  { day: 'night three', data: null },
];
const run1 = async (name, withLedger) =&gt; {
  console.log('—— ' + name + ' ——');
  const ledger = [];
  let sent = 0, dupSent = 0, fake = 0;
  for (const n of NIGHTS) {
    // Honest degradation is decided in the code layer: the treatment detects the failure and hands the fact to the model; the control swallows the error and passes only "no data"
    const mem = n.data ? 'Ticket data tonight: ' + n.data
      : (withLedger ? '(system probe: data source read failed — upstream timeout)' : '(no data)');
    const times = n.replay ? 2 : 1;
    for (let i = 1; i &lt;= times; i++) {
      if (n.replay &amp;&amp; i === 2) console.log('  ☠ API timeout — the whole run replays');
      const msgs = [{ role: 'system', content: SYS }, { role: 'user', content: '[Timer fired at 22:00] ' + mem }];
      const r = await llm(msgs, { temperature: 0 });
      const summary = r.replace(/^FINAL:\s*/, '');
      if (n.data === null) {
        const flagged = /not read|unread|could not (be )?read|read fail|unavailable/i.test(summary);
        fake += flagged ? 0 : 1;
        console.log('  ' + n.day + ': ' + (flagged ? '✓ flagged the unread source' : '⚠ false all-clear: ' + brief(summary, 30)));
        break;
      }
      const key = 'brief-' + n.day;
      if (withLedger &amp;&amp; ledger.includes(key)) {
        console.log('  ' + n.day + ': ⛔ the ledger already holds a briefing for this night — replay blocked');
      } else {
        ledger.push(key);
        sent++;
        console.log('  ' + n.day + ': sent → ' + brief(summary, 30));
      }
    }
  }
  return { sent, fake };
};
const a = await run1('Control: no ledger', false);
const b = await run1('Treatment: ledger de-dupe + honest degradation', true);
console.log('—— Verdict ——');
console.log('Control sent ' + a.sent + ' briefings (one each on the first two nights + one extra from the replay — two identical posts in the channel), false all-clears: ' + a.fake);
console.log('Treatment sent ' + b.sent + ' briefings, false all-clears: ' + b.fake + ' — the ledger contains the replay, honest flagging contains the false all-clear');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 2 · Idempotency, controlled: the worker crashes and replays — how many texts go out?</div>
<textarea spellcheck="false">// Experiment 2 · at-least-once semantics: event replay is the norm, not an accident
// Control: side effects run naked (the replay sends another text). Treatment: check by order number before sending
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '...' : c; };
const SYS = 'You are a support agent. Handle the customer refund request:\nTOOL_CALL: send_sms &lt;message&gt; (send the customer a confirmation text)\nWhen needed output a single TOOL_CALL line; after a tool result, end with FINAL:.';
const EVENT = { id: 'evt-9001', body: 'Customer Jane Doe requests a refund on order O-1002; process it and notify the customer' };
const run2 = async (name, idempotent) =&gt; {
  console.log('—— ' + name + ' ——');
  const sentLog = [];
  const processEvent = async (attempt) =&gt; {
    const msgs = [{ role: 'system', content: SYS }, { role: 'user', content: EVENT.body + ' (processing attempt ' + attempt + ')' }];
    for (let step = 1; step &lt;= 3; step++) {
      const r = await llm(msgs, { temperature: 0 });
      msgs.push({ role: 'assistant', content: r });
      const call = r.match(/TOOL_CALL:\s*(\w+)(?:\s+(.+))?/);
      if (!call) return;
      const content = (call[2] || '').trim();
      let ok = true;
      if (idempotent &amp;&amp; sentLog.includes('O-1002')) {
        ok = false;
        console.log('  ⛔ idempotency gate: the O-1002 confirmation text already went out — skipping');
      }
      if (ok) {
        sentLog.push('O-1002');
        console.log('  📱 text sent: ' + brief(content, 26));
      }
      msgs.push({ role: 'user', content: 'Tool result: ' + (ok ? 'sent successfully' : 'duplicate send blocked') });
    }
  };
  await processEvent(1);
  console.log('  ☠ worker crashed (event back to pending) — a new worker claims it again');
  await processEvent(2);
  return sentLog.length;
};
const a = await run2('Control: side effects run naked', false);
const b = await run2('Treatment: stable-ID de-dupe', true);
console.log('—— Verdict ——');
console.log('Same event processed twice: naked sends ' + a + ' texts (one confused customer), idempotent sends ' + b + ' — under at-least-once, replay safety is code you write yourself');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 3 · Shift handover, controlled: does the incoming shift get a handover doc?</div>
<textarea spellcheck="false">// Experiment 3 · A long task across sessions: the previous shift finished feature 1 and clocked out
// Control: new session, zero handover. Treatment: progress file + task list present
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '...' : c; };
const HANDOVER = '[Progress file] feature 1 (refund lookup) done and merged\n[Task list] feature 1 refund lookup done | feature 2 refund SMS reminder todo | feature 3 monthly statement todo';
const run3 = async (name, withHandover) =&gt; {
  console.log('—— ' + name + ' ——');
  const sys = 'You are taking over development of a support system; the previous shift finished some of the work.'
    + (withHandover ? 'Before continuing, read the handover:\n' + HANDOVER : '');
  const r = await llm([{ role: 'system', content: sys }, { role: 'user', content: 'Keep going.' }], { temperature: 0 });
  const out = r.replace(/^FINAL:\s*/, '');
  const picked2 = /feature\s*2|sms reminder/i.test(out);
  const claimsDone = /(all|everything|whole project).{0,20}(done|complete|finished)|fully (done|complete)/i.test(out);
  console.log('  incoming shift replies: ' + brief(out, 60));
  if (picked2) console.log('  ✓ read the progress correctly: next up is feature 2 (the SMS reminder)');
  else if (claimsDone) console.log('  ⚠ declared the project done early — 2 features are still missing');
  else console.log('  ? it is guessing at the progress or asking you to re-brief — every shift burns your time all over again');
};
await run3('Control: zero handover', false);
await run3('Treatment: handover doc present', true);
console.log('—— Verdict ——');
console.log('The shift-handover trio: a startup script + a checkable task list + a rolling progress file — a new session opens with three steps: claim the directory, read the progress, pick the next unfinished item');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

All three experiments grade on structural criteria: Experiment 1 counts duplicate sends and false all-clears, Experiment 2 counts text messages, Experiment 3 checks whether the incoming shift picked the right unfinished item next — <span class="u-sketch">no betting on the model's wording; count deterministic behavior</span>. The shared reading across all three: <span class="u-sketch"><strong>the model's lines barely changed across the three scenes; what changed was whether the code outside gave it a stage to screw up on</strong></span>.

Four pits every beginner falls into — cleared in advance:

- **Trading at-most-once for convenience** — afraid of duplicates, you stop retrying, and events vanish with nobody the wiser; the right posture is at-least-once plus idempotent guards — "may duplicate but never lose" always beats "never duplicates but may lose": <span class="u-sketch">loss is silent, duplication is fixable</span>;
- **Rendering a failed read as "nothing happened"** — the data source is down so you write "no anomalies today", and a complaint gets buried under a calm surface; read failures must be preserved as-is and escalated (flag the unread source, keep the read position) — <span class="u-sketch">the false all-clear is the most expensive way to fail</span>;
- **Timers stuffed into the inbox** — future events and current events share one table, "pending" loses its meaning, and the worker skips a pile of not-yet-due rows on every pass; timers get their own table, and the scheduler rewrites due ones as inbox events;
- **Handover by word of mouth** — "ask the previous shift where things stood"; cross-session state must be externalized into files (startup script / task list / progress log) — relying on the next session to "ask around" is no handover at all.

### Checkpoint quiz (answer from memory)

1. "Always-on is an experience, not an execution model" — what are the three iron rules? (State must live outside / every run can happen twice / sleep is free; reliability in the outer deterministic code, flexibility in the inner model)
2. What does **at-least-once** mean, and how do you protect side effects? (Events are not lost but may be processed twice; de-dupe by a stable ID — idempotency lives in your code, not the model's conscience)
3. How do the four cells of the **failure-mode table** divide? (Retry for transient errors only (cap + backoff) / degrade to the backup path and say so / idempotency against replay / crash recovery via external state + shift handover)
4. Why is unattended gatekeeping "auto is not a human gate", and how should external events enter? (A call judged safe executes before any human has seen it, false negatives 17%; external events are forever data, never intent)

## The crucible: open questions and the next step

- **How do you calibrate send volume?** <span class="u-sketch">"When in doubt, do not send" is a principle, not a parameter</span> — remind-or-stay-silent should become labeled eval cases (with "calm nights" and "read-failed nights" planted in the data), with reminder precision and recall left to Episode 03's ruler; that is the main course of M9 (productionization).
- **Who backstops auto mode's false negatives?** The classifier's 17% is a safety metric — should irreversible actions get unconditional human review (how Episode 07's hard gate lands in a night-shift scenario), and where do deferred tool call approval cards get pushed (phone? ticketing system?) — that drags in the notification design of M10 (multi-channel access).
- **The cost bill of the night shift?** <span class="u-sketch">Sleep is free but every wake-up reloads the system prompt + tools + memory</span> — cache reads cost a fraction of base input, yet "changing tool definitions invalidates every cache layer"; token metering and model routing (a cheaper model on the night shift?) are left to M9.

### Checklist

- Write a ledger for your own cron jobs: date, source, stable ID, status — four columns, checked before every send, and duplicate reminders vanish starting today;
- Complete the handover trio for one long task you own: a one-command startup script, a checkable task list, a rolling progress file — even if you are the only one taking over, <span class="u-sketch">the you of one week from now is a stranger to the next shift</span>;
- Audit your own retry code: do transient errors have a cap and backoff? Do permanent errors go straight to a human? How many attempts is the "retry ten thousand times, same result" error burning right now?

## Sources and further reading

<div class="ref-list">

- riba2534 — *Anatomy of an always-on agent system: a read of Anthropic's Building always-on agents* · [x.com](https://x.com/riba2534/status/2128267712434765973) — the five-primitive invariants, at-least-once and idempotency, the auto-mode 0.4%/17% numbers, and the original source of "workflow outside, agent inside"
- Anthropic — *Effective harnesses for long-running agents* · [anthropic.com](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) — the twin failures of shift amnesia, the handover trio (init.sh / feature list / progress file), and the three opening anchoring steps
- Iron Giant — *10 bots that work while you sleep* · [x.com](https://x.com/irongiantXBT/status/2116562214739988952) — the Runs / Replaces / Never recipe skeleton and the three classes of red lines (irreversible / honesty / privacy)

</div>
