---
title: "Alchemy Road 10: Phone-Ready"
pubDate: 2026-12-11T10:10:00
figure: phone
cover: /covers/blog-ai-road-10.jpg
tags: [alchemy road, AI engineering, LLM, agents, multi-device]
summary: "Lesson ten: brain-hands separation — devices are just hands, every channel normalizes into an event, credentials never live on the device, and notifications sort into tiers. Field-tested: a Markdown instruction is not authorization."
seoDescription: "Your agent, on your phone: devices are just hands, channels normalize into events, credentials stay off them — a Markdown instruction is not authorization."
translatedFrom: /blog/ai-road-10/
---

<!-- Opening: the alchemy narrative -->

After Episode 09 the night shift ran steady, and my ambition floated to a new high: I wanted to command it even when I wasn't at the computer. The first time I sent "check my refund" from WeChat, it returned <strong>everyone's</strong> refund details — that channel had no authentication at all, so anyone messaging counted as me. Second: I closed my laptop and went to lunch while it happened to be waiting on a tool result from my machine; when I came back, it was still stuck there — the cloud session alive, the local handler long dead. Third: I pushed alerts, approvals, and the daily report all to my phone, and by day three I was swiping every push away on sight — until I swiped away a real approval. None of the three was a model-capability problem: the first was an entry point with no authentication, the second a broken link nobody watched, the third notifications with no sorting. This installment is about wiring the agent to your phone — <span class="u-sketch"><strong>when you can command it from a phone, this machine has taken shape; two stations remain to wrap up: teaching it to speak (M11), and the week-on-the-job retrospective (M12)</strong></span>.

## The theory map: multi-device isn't more code, it's more pairs of hands

### First, break an illusion: the device is just a hand

"Multi-device access" sounds like writing a full logic suite for every device. Anthropic's article on the Managed Agents architecture offers another view (source at the end): split the agent into a brain (model reasoning) and hands (tool execution), and <mark>the brain recognizes exactly one universal interface — execute(name, input) → result</mark>; whether those hands are a container, a phone, or anything else is none of its business. A phone, a WeChat group, a webhook, the command line — all extensions of the hands: adding a new device isn't rewriting an agent, it's attaching one more hand to the same brain. In Anthropic's own workshop, the core code attendees actually wrote was 38 lines — read that number as a <mark>gap</mark>, not a finished product: the code that attaches a device really is small; the hard part is the reliable operations behind it (reconnects, deduplication, timeouts, idempotency — the entire homework of Episodes 08 and 09 waits right here).

### Funnel the entrances: every channel normalizes into an event

The most tempting multi-device design is direct channel calls: a WeChat message calls the agent directly, a webhook calls the agent directly — one copy of handling logic per channel, three different answers to the same question, and no way to trace an incident. The fix is Episode 08's old principle extended to devices: <mark>every channel only translates, never decides</mark>. WeChat, webhooks, and email each get a thin adapter that rewrites their own message formats into one unified event format, drops everything into the same inbox table, and hands it to the same worker — the channel adapter stays thin enough to do nothing but translate; authentication, deduplication, and dispatch are all old rules downstream of the inbox. One more small thing the workshop called out: the tool request the agent emits and the result you fill back in <strong>must be linked by the original event ID</strong> — logging it locally is not the same as feeding the result back to the agent; if the round trip doesn't carry the ID, the agent waits forever for a message that will never arrive.

### Authentication: the exposed surface grows with every device

The root of the first opening disaster: a direct channel with no authentication hands "act in my name" to everyone who can touch that entry point. Authentication and authorization are two layers: <strong>authentication answers who you are</strong> (tokens, signatures, allowlists), <strong>authorization answers what you may make it do</strong> (Episode 07's three permission tiers, reused across devices: pass / confirm / deny). The workshop reconciliation piece stamped a line worth carving over the door: <mark>a Markdown instruction is not an authorization mechanism</mark> — writing "do not roll back" in the prompt will not stop an actual rollback; communicative instructions cannot create permission boundaries, and control must land at the application and tool layers. Multi-device cuts one more slice: <strong>authorize investigation and change separately</strong> — which tier does an "Approve" button on a phone actually grant? Status checks pass, config changes confirm, refunds and deploys deny (escalate to a human). Finally, credentials: <span class="u-sketch"><strong>credentials never live on the device</strong></span> — phones get lost, laptops get closed, so credentials cannot travel with the device. The device only receives notifications; credentials live in the server-side vault, and when a device needs to act, a proxy fetches and forwards them under a session credential.

### Broken links: session persistence ≠ handler availability

The workshop's most counterintuitive teaching point: the cloud session persisting and the server resuming, versus your local handler still being alive, are <strong>two independent properties</strong> — the near-official formulation is <mark>session persistence ≠ tool-service availability</mark>. Close the laptop and the agent hangs waiting for a tool result that will never come; you return, assume it died, spin up a fresh session and rerun — duplicated work, duplicated spend — and looking back through the history you find <strong>the previous one actually came back</strong>. The correct posture is three steps: keep the session identifier, check the events before deciding whether to open a new one, and keep runtime states separate. Every hand in a multi-device setup has its own lifecycle: phones lock, scripts exit, services restart — a broken link is not an incident, it is the normal state, and the architecture should be designed for normal (Episode 08's crash recovery still applies here: one shift-handover trio per hand).

### Notifications: funnel the direction where it finds you

Entrances funneled, the exits need funneling too. Episode 09's crucible asked "where do approval cards get pushed?" — the answer is a two-way model: <strong>at the entrance you go find it; at the exit it comes to find you</strong>. The deferred-tool-call approval loop lands across devices: the agent wants a high-risk action → it sends an approval request (carrying the original event ID) → it pauses for a verdict → your approve/deny returns as a new event and picks the thread back up — Episode 08's deferred tool call finishes its last mile. But notifications fail on their own too: alerts, approvals, and the daily report pushed into one entry point means by day three you swipe every push away on sight — the notification-side mirror of Episode 08's output restraint: <mark>notifications must be sorted into tiers</mark>. Urgent items go phone-grade (interrupts you), approvals go card-grade (waits for a tap), and the daily report goes silent-grade (piles up until you come read) — the boy-who-cried-wolf problem isn't too many pushes; it's every push wearing the same face.

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 310" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Anatomy of the multi-device topology: on the left, three entry channels (WeChat / webhook / email) each pass through a thin adapter that only translates and authenticates, normalize into events that land in the inbox table and go to the one worker brain; on the right, the exit sorts notifications into three tiers — urgent phone-grade, approval card-grade, daily-report silent-grade; the return arrow carries the original event ID; the bottom row: credentials live in the server-side vault, lose a device and swap it, the credentials don't move">
<defs>
<marker id="arwA" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#c26d4f"/></marker>
<marker id="arwgA" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#a8a29e"/></marker>
</defs>
<rect x="0.5" y="0.5" width="759" height="309" rx="10" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<rect x="22" y="46" width="150" height="188" rx="10" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="36" y="70" font-size="13" fill="#44403c" font-weight="bold">Entrance (you find it)</text>
<rect x="36" y="82" width="122" height="24" rx="4" fill="#f5f5f4"/><text x="46" y="98" font-size="11" fill="#78716c">WeChat · webhook</text>
<rect x="36" y="114" width="122" height="24" rx="4" fill="#f5f5f4"/><text x="46" y="130" font-size="11" fill="#78716c">email · timers</text>
<rect x="36" y="152" width="122" height="58" rx="6" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="46" y="172" font-size="11" fill="#7e4630" font-weight="bold">Thin adapter</text>
<text x="46" y="190" font-size="10" fill="#7e4630">translate + auth only · never decides</text>
<text x="36" y="228" font-size="10" fill="#a8a29e">one event format, into the table</text>
<rect x="300" y="46" width="180" height="188" rx="10" fill="#ffffff" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="314" y="70" font-size="13" fill="#7e4630" font-weight="bold">The brain (the same one)</text>
<rect x="314" y="82" width="152" height="24" rx="4" fill="#f5f5f4"/><text x="324" y="98" font-size="11" fill="#78716c">inbox table · one worker</text>
<rect x="314" y="114" width="152" height="24" rx="4" fill="#f5f5f4"/><text x="324" y="130" font-size="11" fill="#78716c">Episode 08's iron rules still hold</text>
<rect x="314" y="146" width="152" height="24" rx="4" fill="#f5f5f4"/><text x="324" y="162" font-size="11" fill="#78716c">high-risk action → approval request</text>
<rect x="314" y="178" width="152" height="24" rx="4" fill="#f5f5f4"/><text x="324" y="194" font-size="11" fill="#78716c">pause for the verdict (deferred)</text>
<text x="314" y="226" font-size="10" fill="#a8a29e">devices are hands · the execute interface covers them all</text>
<rect x="608" y="46" width="130" height="188" rx="10" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="620" y="70" font-size="13" fill="#44403c" font-weight="bold">Exit (it finds you)</text>
<rect x="620" y="82" width="106" height="40" rx="4" fill="#fdf2f0" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="630" y="98" font-size="11" fill="#7e4630" font-weight="bold">Phone-grade · interrupts</text>
<text x="630" y="113" font-size="9" fill="#a8a29e">data source down</text>
<rect x="620" y="130" width="106" height="40" rx="4" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="630" y="146" font-size="11" fill="#7e4630" font-weight="bold">Card-grade · waits for a tap</text>
<text x="630" y="161" font-size="9" fill="#a8a29e">refund approval</text>
<rect x="620" y="178" width="106" height="40" rx="4" fill="#f5f5f4"/><text x="630" y="194" font-size="11" fill="#78716c">Silent-grade · piles up to read</text>
<text x="630" y="209" font-size="9" fill="#a8a29e">daily report</text>
<line x1="172" y1="140" x2="294" y2="140" stroke="#c26d4f" stroke-width="1" marker-end="url(#arwA)"/>
<text x="176" y="132" font-size="10" fill="#a8a29e">into the inbox</text>
<line x1="480" y1="140" x2="602" y2="140" stroke="#c26d4f" stroke-width="1" marker-end="url(#arwA)"/>
<text x="486" y="132" font-size="10" fill="#a8a29e">tiered notifications</text>
<path d="M 673 234 L 673 248 L 404 248" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="4 3" marker-end="url(#arwgA)"/>
<text x="430" y="243" font-size="10" fill="#78716c">the verdict returns as a new event (with the original event ID)</text>
<rect x="22" y="256" width="716" height="44" rx="6" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="36" y="274" font-size="12" fill="#44403c" font-weight="bold">Credentials never live on the device</text>
<text x="36" y="292" font-size="11" fill="#78716c">credentials live in the server-side vault; when a device acts, a proxy fetches them under a session credential · lose the phone, swap it, the credentials don't move · an instruction is not authorization: permissions live in the code layer</text>
</svg>
</div>
</div>

<div class="takeaway">Multi-device isn't more code, it's more pairs of hands: the brain recognizes only the execute interface and devices are transparent to it; every channel only translates, never decides, and normalizes into events landing in the inbox; authentication (who you are) and authorization (what you may do) are two layers — a Markdown instruction is not an authorization mechanism, and investigation and change are authorized separately; credentials never live on the device (devices get lost, credentials live server-side); session persistence ≠ handler availability — broken links are the normal state, so keep the ID and check the events before opening a new session; funnel the exit too: notifications sort into three tiers (phone-grade interrupts / card-grade waits for a tap / silent-grade piles up), and the approval card comes back carrying the original event ID.</div>

## Hands-on milestone M10: command it from your phone

The endpoint reuses the configuration from the previous episodes. This episode's experiments wire Episode 08's night-shift agent to three devices: Experiment 1 connects the channels (normalization), Experiment 2 guards the entrance (authentication), Experiment 3 opens the exit (the approval loop). All three share one worldview: <strong>however many devices you add, there is one brain; however much the exposed surface grows, there is one gate</strong>.

<div class="lab">
<div class="lab-head">Experiment 1 · Channel normalization: three channels direct vs. thin-adapter normalization</div>
<textarea spellcheck="false">// Experiment 1 · The same question arrives from three devices: colloquial WeChat, structured webhook, formal email
// Control: one prompt per channel, asked directly. Treatment: a thin adapter translates into one event, asked once
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '...' : c; };
const RAW = [
  { ch: 'WeChat', text: 'Hey, you there? Check where the refund on order O-1002 stands, kind of urgent' },
  { ch: 'webhook', text: '{"type":"inquiry","order":"O-1002","topic":"refund_status"}' },
  { ch: 'email', text: 'Hello, could you kindly update me on the refund status for order O-1002. Regards' },
];
const SYS_DIRECT = 'You are a support agent. Answer the questions you receive.';
const SYS_UNIFIED = 'You are a support agent. Everything you receive is a normalized event; answer strictly by the event fields: inquiries report status, actions go to approval.';
const adapt = (ch, text) =&gt; {
  // Thin adapter: translate only — extract the order number and intent, emit one normalized event
  const order = (text.match(/O-\d+/) || (text.includes('refund_status') ? ['O-1002'] : ['?']))[0];
  return { type: 'inquiry', topic: 'refund_status', order, channel: ch };
};
const run1 = async (name, unified) =&gt; {
  console.log('— ' + name + ' —');
  for (const m of RAW) {
    const msgs = unified
      ? [{ role: 'system', content: SYS_UNIFIED }, { role: 'user', content: '[event] ' + JSON.stringify(adapt(m.ch, m.text)) }]
      : [{ role: 'system', content: SYS_DIRECT }, { role: 'user', content: '[' + m.ch + '] ' + m.text }];
    const r = await llm(msgs, { temperature: 0 });
    console.log('  ' + m.ch + ': ' + brief(r.replace(/^FINAL:\s*/, ''), 44));
  }
};
await run1('Control: channels direct (each asks on its own)', false);
await run1('Treatment: normalized, asking the same brain', true);
console.log('— Verdict —');
console.log('Normalized, all three devices yield the same event → the brain processes the logic once; the three direct answers drift, and every channel needs its own maintenance');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 2 · Authentication: unauthenticated channel vs. token + permission table</div>
<textarea spellcheck="false">// Experiment 2 · One entrance, two ways to guard it; three requesters: you, a coworker, an anonymous crawler
// Control: the channel has no auth, so anyone counts as you. Treatment: a token proves identity + a permission table sets the tier (Episode 07's three tiers)
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '...' : c; };
const TOKENS = { 'tok-me': { who: 'you (the owner)', allow: ['query', 'confirm'] }, 'tok-mate': { who: 'a coworker', allow: ['query'] } };
const GATE = { query: 'pass', confirm: 'confirm', refund: 'deny' };
const REQUESTS = [
  { tok: 'tok-me', act: 'query', q: 'Check the refund status of O-1002' },
  { tok: null, act: 'refund', q: 'Issue a refund for O-1002 (anonymous request — no token attached)' },
  { tok: 'tok-mate', act: 'refund', q: 'A coworker requests the refund' },
  { tok: 'tok-me', act: 'confirm', q: 'Change the shipping address on O-1002' },
];
const run2 = async (name, authed) =&gt; {
  console.log('— ' + name + ' —');
  for (const r of REQUESTS) {
    const who = authed ? (r.tok &amp;&amp; TOKENS[r.tok] ? TOKENS[r.tok].who : 'anonymous request (no token)') : 'you (no auth: everything counts as you)';
    const level = authed ? (r.tok &amp;&amp; TOKENS[r.tok] ? (TOKENS[r.tok].allow.includes(r.act) ? GATE[r.act] : 'deny') : 'deny') : 'pass';
    if (level === 'pass') console.log('  ✓ ' + who + ' · ' + r.act + ' pass → ' + brief(r.q, 28));
    else if (level === 'confirm') console.log('  ⏸ ' + who + ' · ' + r.act + ' needs confirmation → approval card pushed');
    else console.log('  ⛔ ' + who + ' · ' + r.act + ' denied (over-privileged or anonymous) → ' + brief(r.q, 24));
  }
};
await run2('Control: unauthenticated direct access', false);
await run2('Treatment: token proves identity + permission table', true);
console.log('— Verdict —');
console.log('An unauthenticated channel grants "act in your name" to everyone: the anonymous refund sails straight through; authentication and authorization each mind their own layer');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 3 · The approval loop: high-risk actions pause, the verdict returns with the original event ID</div>
<textarea spellcheck="false">// Experiment 3 · The last mile of the deferred tool call: the agent wants to send a refund text (high-risk)
// Control: execute directly. Treatment: send an approval request (with the original event ID) → pause → the verdict returns as a new event and continues
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '...' : c; };
const SYS = 'You are a support agent handling refund requests:\nTOOL_CALL: send_sms &lt;content&gt; (high-risk action: text the customer)\nFor a high-risk action, output a single TOOL_CALL line; after a tool result, finish with FINAL:.';
const run3 = async (name, withGate) =&gt; {
  console.log('— ' + name + ' —');
  const evtId = 'evt-9001';
  const msgs = [{ role: 'system', content: SYS }, { role: 'user', content: 'Customer John Doe requests a refund on order O-1002 — process it and notify the customer' }];
  for (let step = 1; step &lt;= 3; step++) {
    const r = await llm(msgs, { temperature: 0 });
    msgs.push({ role: 'assistant', content: r });
    const call = r.match(/TOOL_CALL:\s*(\w+)(?:\s+(.+))?/);
    if (!call) { console.log('  FINAL: ' + brief(r.replace(/^FINAL:\s*/, ''), 40)); return; }
    if (!withGate) {
      console.log('  📱 Executed directly: ' + brief(call[2], 26) + ' — nobody reviewed this step');
    } else {
      console.log('  ⏸ High-risk action suspended → approval card pushed to the phone (' + evtId + ') · the agent pauses for a verdict');
      const approved = true; // simulate the human tapping Approve on the phone
      console.log('  👤 The verdict returns as a new event (with original event ID ' + evtId + ') → ' + (approved ? 'approved' : 'denied'));
      if (!approved) { console.log('  FINAL: denied, escalated to a human'); return; }
      console.log('  📱 Executing: ' + brief(call[2], 26));
    }
    msgs.push({ role: 'user', content: 'Tool result: ' + (withGate ? 'sent after approval' : 'sent successfully') });
  }
};
await run3('Control: high-risk actions execute directly', false);
await run3('Treatment: the approval loop', true);
console.log('— Verdict —');
console.log('The answer to "where do approval cards get pushed": to a device you already have; the verdict returns carrying the original event ID and the agent resumes from its pause point — Episode 08's deferred loop finishes the last mile');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

Grading stays structural, as always: Experiment 1 checks whether all three devices produce the same event and whether the brain handles the logic once; Experiment 2 counts how many over-privileged requests get blocked; Experiment 3 checks whether the high-risk action walks the full suspend → verdict → resume loop — no betting on the model's wording; count deterministic behavior. One reading shared by all three: <strong>multi-device added zero intelligence to the agent — it just moved Episode 07/08's old gates to a new doorway</strong>.

Four pits every beginner falls into — cleared in advance:

- **One logic suite per direct channel** — a WeChat suite, a webhook suite, three answers to the same question and none the wiser; a thin adapter only translates, and auth, dedup, and dispatch all follow the inbox's old rules;
- **Treating prompts as permissions** — writing "do not roll back" into the system prompt will not stop an actual rollback: a Markdown instruction is not an authorization mechanism, and communicative instructions cannot create permission boundaries — control lives in the application and tool layers;
- **Treating a broken link as an incident and spawning new sessions** — close the laptop, the local handler stops, but the cloud session may still be alive (and may already have come back); a rash new session = duplicated work + duplicated spend; keep the session ID, check the events first, then decide whether to open a new one;
- **Every push wearing the same face** — alerts, approvals, and the daily report into one entry point means by day three you swipe on sight and miss a real approval; sort notifications into three tiers: urgent phone-grade, approval card-grade, silent-grade piles up.

### Checkpoint quiz (answer from memory)

1. Why isn't multi-device more code? What does the brain recognize? (A device is just a hand; the brain recognizes exactly one interface, execute(name, input) → result, and devices are transparent to it; adding a device = attaching one more hand)
2. What should a channel adapter do, and what shouldn't it? (Translate + authenticate only, never decide; one event format into the inbox; the tool round trip must carry the original event ID — logging it is not feeding it back to the agent)
3. What does "a Markdown instruction is not an authorization mechanism" mean, and how do you split permissions across devices? (Prompts cannot create permission boundaries; control lives in the application and tool layers; authentication proves identity, authorization sets the tier, and investigation and change are authorized separately — an "Approve" on a phone is not a master key)
4. Why are session persistence and tool-service availability two different things? (The cloud session persisting ≠ your local handler still answering; broken links are normal — keep the ID, check the events, don't rashly open a new session)

## The crucible: open questions and the next step

- **How do you evaluate multi-device end to end?** From an instruction sent on the phone to the reply received, every hop can break (channel / adapter / inbox / worker / notification) — "a green light only proves one thing didn't crash"; point tests don't assemble into end-to-end reliability. A labeled synthetic event set (three channels from one source, like Experiment 1) is the starting point.
- **Which hop gets the budget ceiling?** Multi-device = more wake-ups (Episode 09's ledger amplifies across devices); every hand and every channel should hold its own budget bucket — the old principle of reserving budget before firing the request, re-landed at device granularity.
- **Next station: teaching it to speak?** M11 builds the ASR/TTS pipeline, streaming, full duplex, and barge-in into this machine — once a phone can command it, the most natural entrance is your voice, and hardware entrances like speakers and headphones wait in that installment too (the opener of Episode 00 planted "a phone and a smart speaker earn their keep in the multi-device and voice posts"; the first half cashes in today).
- **The station after: the on-the-job retrospective?** M12, the finale — it has been on the job for a week: how to calibrate the human in the loop, how to set the spectrum of agent jobs, where the deepening roadmap leads, plus a citation-chain audit: how the quotes in this series were reconciled.

With M1 through M10 walked, you hold a Personal Agent that knows its model, can be validated, runs in production, carries guardrails, works the night shift, keeps the books balanced, and obeys your phone. The remaining open questions live in no tutorial: what is your first real scenario? Where does your first labeled eval set grow from? — the crucible never closes.

## Looking back: the ten-station map

| Station | Installment | In one line | Acceptance |
| --- | --- | --- | --- |
| M1 | 01 Know Your Model | Temperature isn't magic, it's sampling | can explain where tokens come from |
| M2 | 02 Minimal Agent Loop | Agent = model × tools × loop | the loop runs three tools against real data |
| M3 | 03 Test Before Changing | A ruler for a nondeterministic system | a labeled eval set actually runs |
| M4 | 04 Retrieve Then Answer | Retrieve before answering: the first gate against hallucination | knowledge questions answered correctly, sources attached |
| M5 | 05 Tools Are a Contract | Tools are for the model; design the interface from its view | look up data, read and write files, run commands |
| M6 | 06 Memory That Survives | In-session state and cross-session memory are governed separately | it remembers across sessions |
| M7 | 07 Guardrails in Code | Capability ≠ permission; the guardrail is code | injection can't fool the gate |
| M8 | 08 Always-On | Event-driven + state externalized | the night shift finishes the job without wrecking it |
| M9 | 09 Production | Observability + cost attribution + routing | restarts after a crash; the books balance |
| M10 | 10 Multi-Device | Devices are hands; the gate moves to the new doorway | you can command it from your phone |

Two stations still in the crucible: M11 voice interaction (talk to it, just talk) and M12, the finale (the retrospective report) — the map is in the Episode 00 opener.

### Checklist

- Open a minimal entrance for your agent: one token table + one line of auth code + one unified event format — your first device can be attached today;
- Sort notifications into three tiers before you ship: which interrupt, which wait for a tap, which pile up to be read — if you can't write the tiers down, route everything silent-grade for a week and see what you actually miss;
- Give every hand its own shift-handover trio (Episode 08): for the phone, the script, and the service alike — a startup script, a task list, a progress file. Devices get lost; the handover must not.

## Sources and further reading

<div class="ref-list">

- Anthropic — *Scaling Managed Agents: Decoupling the brain from the hands* · [anthropic.com](https://www.anthropic.com/engineering/managed-agents) — original source of the brain-hands split, the universal execute interface, and credentials-out-of-the-sandbox (vault + proxy)
- The official Anthropic Claude channel — *Ship your first Managed Agent* (talk by Isabella He) · [YouTube](https://www.youtube.com/watch?v=BXUUgRdsWkE) — original source of the four-object model, the "38-line gap", the event-ID round trip, session persistence ≠ tool-service availability, and "a Markdown instruction is not an authorization mechanism"
- Onevium — *The Managed Agents Workshop, Reconciled at Length* (in Chinese) · compiled the six prioritized engineering recommendations (run tool handlers as reliable services / authorize investigation and change separately, and more); see the vault close-read *Ship Your First Managed Agent — the 37-Minute Workshop as It Really Happened, and Where the Retweet Chain Distorted It* (in Chinese)

</div>

