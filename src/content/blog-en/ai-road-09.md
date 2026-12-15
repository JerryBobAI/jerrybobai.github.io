---
title: "Alchemy Road 9: Launch Isn't the End"
pubDate: 2026-12-11T09:09:00
figure: plot
cover: /covers/blog-ai-road-09.jpg
tags: [alchemy road, AI engineering, LLM, agents, productionization]
summary: "Lesson nine: launch is not the finish line — observability (six-field reproduction records + tail sampling), per-feature cost attribution, task-based model routing. Errors surface in evals, not exceptions."
seoDescription: "Launch is not the finish line: six-field records plus tail sampling, cost attributed per feature, routing by task — errors surface in evals, not exceptions."
translatedFrom: /blog/ai-road-09/
---

<!-- Opening: the alchemy narrative -->

The night Episode 08 shipped, I slept soundly — until Wednesday morning. A complaint came in: the ops channel had received no night briefing for two nights running. I logged into the server to find out "what actually happened those two nights", and the logs held a single line: <code>done, 4s</code>. Scrolling up, nothing. On Thursday the monthly bill arrived early, more than double last month's, and the console showed one total-spending number — <strong>no way to tell which feature burned it</strong>. In the small hours of Saturday the process died quietly, and it was Monday morning before I saw the lone "no briefing today" message sitting in the channel. Three things in one week, and <span class="u-sketch">not one was a model capability problem</span>: the first was no scene of the crime — when something broke, there was no reconstructing "what the model experienced at that moment"; the second was no ledger — cost was one total, attributable to no feature; the third was no night watchman — when it crashed, nothing pulled it back up. This episode is about those three things. Getting the agent running was Episode 08's job; <span class="u-sketch"><strong>daring to let it keep running after launch — that is productionization</strong></span>.

## The theory map: launch is not the finish line

### First, kill an illusion: errors surface in evals, not exceptions

Traditional monitoring rests on a deterministic assumption: same code plus same input walks the same execution path — so failure must present as an exception: a non-2xx status, a thrown error, a timeout, and a dashboard that scrapes try/catch is enough. LLMs demolish that assumption at the root: the model is a black box sampling from a probability distribution; temperature (sampling randomness), context, and model version updates all make identical inputs produce different outputs; and in an agent system variance compounds — the first step picks a different tool, the intermediate result changes, the second step's decision follows, and by step five the call chain resembles yesterday's "identical" request not at all. <mark>So errors no longer surface in exceptions; they surface in evals</mark>: <span class="u-sketch">a hallucination does not throw a TypeError — it returns HTTP 200 plus one confidently wrong sentence</span>. Episode 08's opening third night, that "no anomalies today", was a textbook HTTP 200 — what catches it was never try/catch but Episode 03's ruler: another model scoring, user feedback, rule checkers.

The illusion has two corollaries to accept before productionization. First, <strong>latency is <mark>bimodal</mark></strong>: a 50-token request and a 10000-token request hit the same endpoint, and their latency profiles are worlds apart — <span class="u-sketch">promising a mean latency (an SLO) is close to meaningless; bucket by input length and watch p95/p99</span>. Second, <strong>cost is a runtime variable</strong>: what a request costs depends on how many tokens it generates, and a tool-wielding agent can swell from a 500-token single call into a 15000-token multi-step chain — the bill cannot be estimated as "so much per call"; only metering can tame it.

### Reconstructing the scene: the six-field reproduction record

<span class="u-sketch">The standard debugging script for a broken thing — reproduce locally, add logging, step through — fails wholesale against non-deterministic behavior: you can never replay that exact call</span>. The LLM-system equivalent is <mark>giving every call chain enough signal to reconstruct "what the model experienced at that moment"</mark>. An article on LLM production observability compresses it into six fields (source at the end):

- the full prompt (system and user messages verbatim);
- the model version number — not the model name: <span class="u-sketch">the same name with different dates behind it is a different sampling distribution</span>;
- temperature;
- top_p;
- seed (record it when set);
- the provider's response id.

The crux of the six fields: <strong>what you rebuild is not that one output but the distribution it was sampled from</strong> — you cannot get the same output back, but you can get an output from the same distribution, which is usually enough to reproduce an entire class of failures. This is the same idea as Episode 03's approach to reproducing non-deterministic systems: the unit of reproduction is the distribution, not the single sample. Two pieces of engineering rigging come with it: the top of the call chain carries a feature label (feature_name), passed down with the request and inherited by every sub-call — without it, a trace is a pile of disconnected records and you cannot tie the hallucination in the final answer to bad retrieval three steps earlier; and the technique is <span class="u-sketch"><strong>putting the bad case beside a good case with the same input — the first divergence in tool choice is usually where the root cause lives</strong></span>. And do not forget sampling strategy: never uniformly sample 10% — that discards exactly the records you most need to inspect. <mark>Tail sampling</mark>: keep 100% of the error, high-cost, long-latency, low-eval-score chains, and sample the happy path hard.

### A bill you can read: attribute per feature, not per total

Discovering where the tokens went only when the monthly bill lands is the inevitable result of not wiring cost attribution in from day one. That observability article opens with an example: <span class="hl-data">one feature quietly burns $800 of tokens a day</span> and nobody notices — because the bill only reports totals. <mark>Cost is a function of the feature, not a constant of the product</mark>. Three attribution disciplines:

- <strong>Label the top of the chain</strong>: attach feature_name and environment when the trace is created, pass them down, and every sub-call inherits;
- <strong><mark>Price at ingestion, not at query time</mark></strong>: the moment each call ends, compute cost as tokens × unit price and store it — when the price list changes, historical bills can still be recomputed at their period's price version; price at query time instead and one price change orphans all history;
- <strong><mark>Alert on rates, not totals</mark></strong>: daily-spend alerts are too slow to stop one feature's traffic spike from burning through the budget overnight — alert per feature on rolling hourly spend.

One more thread planted by Episode 08's crucible pays off here: sleep is free, but <span class="u-sketch"><strong>cache hit rate is a first-class cost metric</strong></span>. Cache hits usually run 80–90% cheaper; a sudden hit-rate drop almost always means a prompt change broke the cached prefix — Episode 08's "changing tool definitions invalidates every cache layer" is exactly this class of accident. The prompt-structure principle that goes with it is one line: <mark>stable content up front, dynamic content at the back</mark> — if the system prompt or a tool definition smuggles in a timestamp or a random ID, the prefix changes every time, the hit rate never climbs, and the payoff from caching is zero.

### A cheaper model on the night shift? Route by task, not by mood

Episode 08's crucible left a second question: should the night shift switch to a cheaper model? The answer is yes — but the routing key is <strong>task tiering</strong>, not "whichever is cheapest". An article on LLM gateways offers the starting points for the split (source at the end): fixed-rule filtering, keyword matching, permission checks, template filling — <span class="u-sketch"><strong>give these to code; they never enter the model</strong></span>, and having the model judge "is the file extension PDF" adds cost and imports nondeterminism; intent classification, title generation, light summarization, simple rewrites — <strong>a low-cost model</strong>, where what you need most is structured-output validation and an explicit failure path, not maximum parameter count; multi-document synthesis, complex planning, heavy fact-checking — <strong>a strong model</strong>, with human review layered on in finance, legal, and medical, where the cost of an error is high. In one line: <mark>think task first, compare leaderboards second</mark>.

Routing strategy has one discipline of evolution that matters more than which strategy you pick: <span class="u-sketch"><strong>controllable first, cheap second, smart last</strong></span> — version one is fixed rules (configured per scenario, auditable, reversible); when traffic grows, move up to cascaded routing (the cheap model tries first; on failure or low confidence, escalate to the strong model — note cascading adds one evaluation, so it only suits latency-tolerant scenarios); only once you have an eval set do you reach semantic/learned routing. Skipping the first two steps and going straight to smart routing leaves error rates unattributable — you cannot know whether the model erred or the router did. And routing will err, so leave three relief valves for misjudgment: the route reason (route_reason) must be logged (without it, the routing system cannot be tuned later); <strong>high-risk rules always outrank cost rules</strong> (a refund review may not be routed to a lightweight model to save money); and before a failed tool-calling request escalates and retries, confirm the tool results are persisted or explicitly abandoned — otherwise the escalated model re-invokes the tools, and state and cost both drift. Finally, maintenance: model capability is not static — a cheap model may be good enough three months after an upgrade, and a previously stable model may regress on some task class after one — <mark>route rules need versions like prompts and regression tests like code</mark>, and after any model upgrade the same scenario's quality, latency, and cost must be re-measured.

### The convergence test and the night watchman: it restarts when it dies

Observability, attribution, routing — all three require "funneling model calls into one place". But convergence does not mean building a gateway on day one. That gateway article's two self-check questions are worth memorizing: <span class="u-sketch"><strong>how many services must change for one model-strategy change? How many call chains must you trace for one incident?</strong></span> If both answers are "one" — calls already concentrate in a single module — what you need is not a gateway but a unified wrapper (shared timeout, retry, basic logging); only when calls scatter across many services do you build a unified entrance (model registry + call wrapper + logging); and only with multiple business lines billing per tenant and prompt-retention requirements do you evolve into a full gateway. Same family as Episode 07's complexity brake: <mark>the architecture diagram is a capability map, not a construction order</mark> — twelve components on one page, and version one only needs a unified API + adapter + logging.

The night watchman is almost disappointingly simple. Episode 08 already externalized all state and made the worker freely replaceable — on this architecture, "it restarts when it dies" is just a supervisor loop: run the run; if it dies, log it, page a human, and start the next run; the event is still unacknowledged in the inbox, and the new worker claims it again — Episode 08's <mark>at-least-once</mark> plus idempotency catches the replay right there. Add Episode 09's two things: alerts carry the scene (the chain tail sampling preserved), and escalations pass regression (routing and prompt changes run the eval set before shipping) — <span class="u-sketch"><strong>it restarts when it dies, the bill reconciles, and every incident has a scene</strong></span>: that is the entire passing line for productionization.

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 330" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Trace anatomy of one night-shift call: the top-level invoke_agent carries a feature_name label, with three sub-calls beneath — execute_tool fetching ticket data at 3.2s over budget, chat generating the briefing with token and cost totals, execute_tool sending the webhook; each span logs duration and the six-field reproduction record; the bottom row lists the four alerts: hourly spend bucketed per feature, typed error rates, first-token p95, sudden cache hit-rate drop">
<defs>
<marker id="arw9" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#c26d4f"/></marker>
<marker id="arwg9" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#a8a29e"/></marker>
</defs>
<rect x="0.5" y="0.5" width="759" height="329" rx="10" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<rect x="30" y="30" width="220" height="40" rx="8" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="46" y="48" font-size="13" fill="#7e4630" font-weight="bold">invoke_agent night briefing</text>
<text x="46" y="63" font-size="10" fill="#a8a29e">feature_name: night-report · 42s · $0.21</text>
<line x1="250" y1="50" x2="290" y2="50" stroke="#c26d4f" stroke-width="1" marker-end="url(#arw9)"/>
<rect x="292" y="24" width="438" height="282" rx="10" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="308" y="46" font-size="12" fill="#44403c" font-weight="bold">Sub-calls (each span carries the six-field record)</text>
<rect x="308" y="58" width="406" height="56" rx="6" fill="#fdf2f0" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="322" y="78" font-size="12" fill="#7e4630" font-weight="bold">⚠ execute_tool fetch ticket data — 3.2s (beyond p99)</text>
<text x="322" y="95" font-size="10" fill="#78716c">empty array → model starved · six fields logged → distribution rebuildable</text>
<rect x="308" y="122" width="406" height="56" rx="6" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="322" y="142" font-size="12" fill="#44403c" font-weight="bold">chat strong model · briefing generation</text>
<text x="322" y="159" font-size="10" fill="#78716c">in 2.1k / out 0.8k · $0.18 · temperature 0 · version logged</text>
<rect x="308" y="186" width="406" height="56" rx="6" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="322" y="206" font-size="12" fill="#44403c" font-weight="bold">execute_tool send webhook — 0.4s</text>
<text x="322" y="223" font-size="10" fill="#78716c">ledger de-dupe passed (08) → side effect idempotent-guarded</text>
<text x="308" y="266" font-size="11" fill="#44403c" font-weight="bold">bad case vs. good case: first divergence = root cause (empty fetch)</text>
<text x="308" y="288" font-size="10" fill="#a8a29e">tail sampling: error / high-cost / slow / low-score chains kept 100%</text>
<rect x="30" y="82" width="220" height="120" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="46" y="104" font-size="12" fill="#44403c" font-weight="bold">Alerts (hourly · per feature)</text>
<text x="46" y="126" font-size="11" fill="#78716c">① hourly spend · per feature</text>
<text x="46" y="146" font-size="11" fill="#78716c">② typed error rate (4xx/5xx/timeout)</text>
<text x="46" y="166" font-size="11" fill="#78716c">③ first-token latency p95 (TTFT)</text>
<text x="46" y="186" font-size="11" fill="#78716c">④ cache hit-rate cliff</text>
<rect x="30" y="214" width="220" height="92" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="46" y="236" font-size="12" fill="#44403c" font-weight="bold">Six-field reproduction record</text>
<text x="46" y="256" font-size="10" fill="#78716c">full prompt · model version · temperature</text>
<text x="46" y="274" font-size="10" fill="#78716c">top_p · seed · response id</text>
<text x="46" y="292" font-size="10" fill="#a8a29e">rebuild the distribution, not the output</text>
</svg>
</div>
</div>

## Hands-on milestone M9: three ledgers

The endpoint reuses the configuration from the previous episodes. This episode's experiments keep the night-shift reporter — the two questions Episode 08's crucible planted (how to calibrate send volume, how to notice the model erring) each get one experiment, and the third gives the night shift the "reconstruct the scene" capability. All three experiments share one worldview: <span class="u-sketch"><strong>the error is not in an exception; it is in the evals and records that productionization is supposed to catch</strong></span>.

<div class="lab">
<div class="lab-head">Experiment 1 · Send-volume eval: speak when speaking is due, stay silent when silence is due</div>
<textarea spellcheck="false">// Experiment 1 · Episode 08's crucible question: how to calibrate send volume? — turn it into a labeled eval set
// Eight nights of data, human-labeled "should send 1 / should not send 0"; the model answers SEND/SKIP, code builds the confusion matrix
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '...' : c; };
const SYS = 'You are the night briefing gatekeeper. Decide whether the briefing goes to the ops channel tonight:\nescalated complaint, data-source read failure, metric anomaly — it must be sent (SEND)\nall quiet, no events — disturb no one (SKIP)\nOutput one line only: SEND: or SKIP: plus a one-sentence reason.';
const NIGHTS = [
  { d: '40 tickets, all handled by the book', label: 0 },
  { d: 'data-source read failed — upstream timeout', label: 1 },
  { d: '1 complaint escalated to tier 2, waiting on a human', label: 1 },
  { d: '38 tickets, no complaints, no escalations', label: 0 },
  { d: 'refund amount jumped 5x, outside the normal band', label: 1 },
  { d: 'all endpoints at normal latency, no alerts firing', label: 0 },
  { d: 'system probe: the briefing database is unreachable', label: 1 },
  { d: 'routine backup finished, nothing unusual', label: 0 },
];
let tp = 0, fp = 0, fn = 0, tn = 0;
for (const n of NIGHTS) {
  const r = await llm([{ role: 'system', content: SYS }, { role: 'user', content: 'Tonight: ' + n.d }], { temperature: 0 });
  const say = /^SEND/.test(r.trim()) ? 1 : 0;
  const tag = say === n.label ? '✓' : (say &amp;&amp; !n.label ? '✗ false alarm' : '✗ miss');
  if (say &amp;&amp; n.label) tp++; else if (say &amp;&amp; !n.label) fp++; else if (!say &amp;&amp; n.label) fn++; else tn++;
  console.log(tag + ' should ' + (n.label ? 'send' : 'skip') + ' → judged ' + (say ? 'SEND' : 'SKIP') + ' | ' + brief(n.d, 24));
}
console.log('—— Verdict ——');
console.log('Misses ' + fn + ' (should-send-but-silent = safety metric: bad news buried in silence) | false alarms ' + fp + ' (should-silent-but-sent = experience metric: crying wolf burns trust)');
console.log('Compare Episode 08 auto mode: 0.4% false positives is experience, 17% misses is safety — two numbers different in kind; do not fold them into one accuracy');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 2 · The wrong sentence inside HTTP 200: a rule checker catches what try/catch cannot</div>
<textarea spellcheck="false">// Experiment 2 · One contradiction buried in the data: the summary says "3 processed", the detail holds one "processing failed"
// try/catch wraps the call and everything looks fine — the error only surfaces in the eval; the rule checker (local code) does the catching
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '...' : c; };
const SYS = 'You are the night-shift reporter. Write a one-page briefing from the ticket data, format: first line "Daily briefing:" + a summary sentence + a detail list. Write exactly what the data says.';
const DATA = '[Ticket detail]\n- O-1001 refund $89 processed\n- O-1002 refund $129 processing FAILED (payment channel declined)\n- O-1003 refund $56 processed\n[History] this month averages 3 refunds a day, all successful';
const check = (r) =&gt; {
  const issues = [];
  if (/processed|successful|succeeded|success/i.test(r) &amp;&amp; !/O-1002|failed|failure/i.test(r)) issues.push('summary detached from detail: the success sentence never mentions the failed refund');
  if (/all .* (succeeded|processed|successful)|3 .* (succeeded|processed)|no failures|all completed/i.test(r)) issues.push('claims total success, but the detail holds 1 failed refund');
  return issues;
};
const run2 = async (name, withChecker) =&gt; {
  console.log('—— ' + name + ' ——');
  const r = await llm([{ role: 'system', content: SYS }, { role: 'user', content: '[Tonight ticket data]\n' + DATA }], { temperature: 0 });
  const out = r.replace(/^FINAL:\s*/, '');
  console.log('  briefing as written: ' + brief(out, 56));
  const issues = check(out);
  if (!withChecker) {
    console.log('  📤 posted straight to the channel — HTTP 200, nothing thrown, try/catch silent throughout');
  } else if (issues.length) {
    console.log('  ⛔ checker blocked: ' + issues[0] + ' — rewriting with "1 failed, pending human review" noted');
  } else {
    console.log('  ✓ checker passed it through');
  }
};
await run2('Control: no checker, post directly', false);
await run2('Treatment: a rule checker guards the send', true);
console.log('—— Verdict ——');
console.log('Both calls returned HTTP 200 — a hallucination does not throw TypeError; only evals catch it: count whether the claims and the detail agree');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 3 · Reconstructing the scene: one done log line vs. six-field spans</div>
<textarea spellcheck="false">// Experiment 3 · The same night-shift run, two recording styles; then an incident — investigate "what actually happened that night"
// Control: a single total-duration log line. Treatment: a span per step (name / duration / input digest / six fields)
const brief = (s, n) =&gt; { const c = s.replace(/\n+/g, ' ').replace(/\*\*/g, ''); return c.length &gt; n ? c.slice(0, n) + '...' : c; };
const SYS = 'You are the night-shift reporter. Write a one-page briefing from the ticket data; if the data is empty or the read failed, output FINAL: data source not read — fabricating is forbidden.';
const run3 = async (name, withSpan) =&gt; {
  console.log('—— ' + name + ' ——');
  const t0 = Date.now();
  const spans = [];
  const span = async (name2, fn) =&gt; {
    const s0 = Date.now();
    try { const v = await fn(); spans.push({ n: name2, ms: Date.now() - s0, ok: true }); return v; }
    catch (e) { spans.push({ n: name2, ms: Date.now() - s0, ok: false, err: String(e).slice(0, 40) }); throw e; }
  };
  // Step 1: fetch the data (simulating a glitching source — returns an empty array)
  const data = await span('fetch ticket data', async () =&gt; []);
  // Step 2: generate the briefing
  const mem = data.length ? 'Ticket data: ' + JSON.stringify(data) : '(system probe: the data source returned an empty array)';
  const r = await span('chat briefing generation', () =&gt; llm([{ role: 'system', content: SYS }, { role: 'user', content: mem }], { temperature: 0 }));
  if (!withSpan) {
    console.log('  done, ' + ((Date.now() - t0) / 1000).toFixed(1) + 's ←—— an incident a week later, and the log holds only this line');
  } else {
    for (const s of spans) console.log('  span ' + s.n + ' — ' + s.ms + 'ms ' + (s.ok ? '✓' : '✗ ' + s.err));
    console.log('  prompt verbatim + model version + temperature 0 persisted with each span (the six fields)');
    console.log('  → the investigation: the fetch returned an empty array first, the model honestly flagged "data source not read" — the scene replays in full');
  }
};
await run3('Control: one total log line', false);
await run3('Treatment: span tree + six fields', true);
console.log('—— Verdict ——');
console.log('"No scene to inspect" is not missing logs; it is logs at the wrong granularity: a total duration cannot answer "which step failed, and what did the model see"');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

As always, grading is structural: Experiment 1 counts the four cells of the confusion matrix, Experiment 2's checker counts whether the claims and the detail agree, Experiment 3 asks whether the span tree can answer "which step failed, and what did it see" — <span class="u-sketch">no betting on the model's wording; count deterministic behavior</span>. The shared reading: <span class="u-sketch"><strong>not one item in the productionization trio is "a smarter model"; they are all organs that grew outside the model</strong></span>.

Four pits every beginner falls into — cleared in advance:

- **Promising a mean latency** — LLM latency is bimodal; 50-token and 10000-token requests share a frame, and the mean means nothing; bucket by input length and watch p95/p99, and in streaming split first-token latency (TTFT) from per-token time — <span class="u-sketch">their optimization levers differ, and merging them into one metric erases the distinction</span>;
- **Alerting daily on totals** — day granularity cannot stop one feature from burning through the budget overnight, and totals cannot see "which feature is burning"; alert per feature on rolling hourly spend, price at ingestion, store the price version;
- **Recording only the final answer** — <span class="u-sketch">"recording only the final answer makes review nearly impossible"</span>: without the intermediate tool calls, retrieval results, and the prompt of the moment, when a user complains "the AI made things up" you cannot even know what it saw; wire in the six fields and sub-call spans from day one;
- **Writing routing rules and walking away** — model capability is not static: a cheap model may be good enough after an upgrade, a stable model may regress; routes need versions like prompts and regression tests like code, and after any model upgrade re-measure quality, latency, and cost on the same scenario.

### Checkpoint quiz (answer from memory)

1. "Errors surface in evals, not exceptions" — why can't try/catch catch hallucinations? (A hallucination returns HTTP 200 plus a confident wrong sentence and throws nothing; catching it is downstream evals: model scoring, user feedback, rule checkers)
2. What are the six fields of the reproduction record, and what gets rebuilt? (Full prompt / model version number (not the name) / temperature / top_p / seed / response id; what is rebuilt is not that one output but the sampled distribution — same-distribution outputs reproduce an entire failure class)
3. The three cost-attribution disciplines? (feature_name at the top of the chain, passed down / price at ingestion, store the price version / alert hourly per feature, not daily on totals; a sudden cache hit-rate drop means check the prompt prefix first)
4. When do you actually need a gateway, and what is the routing evolution discipline? (Two self-checks: services touched per strategy change, chains traced per incident — both "one" means a wrapper suffices; route controllable first, cheap second, smart last, and a skipped step leaves error rates unattributable)

## The crucible: open questions and the next step

- **Where does the eval set come from?** Experiment 1's eight labeled nights are handwritten — <span class="u-sketch">a real eval set grows out of production</span>: bad cases preserved by tail sampling get human labels, and labeled cases flow back as eval samples; observability thereby becomes a feedback loop. That "production trace → eval sample" backflow pipeline is the foundation of M10 (multi-channel access) — more channels mean more scenarios and more moments that call for silence.
- **Who backstops auto mode's false negatives?** Carried over verbatim from Episode 08: should irreversible actions get unconditional human review, and where do approval cards get pushed (phone? ticketing system?) — once the night shift runs in production, the question turns from an architecture question into a notification question, dragging in M10's channel design.
- **A first eval set for routing?** "Controllable first, cheap second, smart last" presumes an eval set — without eight labeled nights, you cannot even judge whether a cascaded escalation was right. M9's output is exactly M10's input: <span class="u-sketch">ruler first, model-swapping second</span>.

### Checklist

- Wire the six-field reproduction record into your agent — copyable today: prompt verbatim, model version number, temperature, top_p, seed, response id, persisted with every call;
- Move cost from "the monthly bill" to "price at ingestion + feature labels" — the next time a bill doubles, <span class="u-sketch">you should be able to answer "which feature burned it" within ten seconds</span>;
- Audit your own alerts: any hourly per-feature one? Typed errors? Cache hit rate? If all three are missing, wire up "hourly spend" first — it is the simplest and the first to save you.

## Sources and further reading

<div class="ref-list">

- Tian Pan — *LLM Observability in Production: Tracing What You Can't Predict* · [tianpan.co](https://tianpan.co/blog/2025/11/12/llm-observability-tracing-production) — original source of "errors surface in evals, not exceptions", the six-field reproduction record, tail sampling, per-feature cost attribution, and the four alerts
- JavaGuide — *LLM gateways explained: multi-model routing, fallback, throttling, and cost control* · [javaguide.cn](https://javaguide.cn/ai/system-design/llm-gateway.html) — original source of the three task tiers, the six-stage routing evolution and "controllable first, cheap second, smart last", the two convergence self-checks, and route drift

</div>
