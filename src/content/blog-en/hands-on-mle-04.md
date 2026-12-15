---
title: "Hands-On MLE 4: Six Layers to Ship"
pubDate: 2026-12-01
cover: /covers/blog-hands-on-mle-04.jpg
figure: stack
tags: [MLE, productionization, system design, RAG, hands-on]
summary: "A 1.27 on the exam doesn't mean you can ship. Flip the viewpoint: assume real users tomorrow, then audit six layers — sessions, knowledge, evaluation, safety, latency, data flywheel — for what exists and what's missing. It doubles as the answer skeleton for ML System Design."
seoDescription: "A 1.27 exam score isn't a launch ticket: six layers remain — sessions, knowledge, evals, safety, latency, flywheel — and the ML System Design answer skeleton."
translatedFrom: /blog/hands-on-mle-04/
---

<!-- Opening -->

The first three posts of the series did one job: build a support model that works. Part 1 trained a 30M model from zero and hit every wall; Part 2 swapped in 0.6B, trained the three skills in one pass, and got the orchestrator running; Part 3 swapped in 4B and lifted retrieval quality — until the same 30-question exam went <span class="hl-data">from 0.43 to 1.27</span>.

At a score like that, one thought arrives on its own: **isn't it ready to launch?**

This post answers that question seriously, by flipping the viewpoint all the way around: the first three posts looked outward from the model (how to make it stronger); this one looks inward from production — **assume the bot faces real users tomorrow: where does it leak?** I split the gap between "lab exam" and "live users" into six layers and ran a health check on each: what my experiment already has, what production still lacks. The six layers: **sessions and routing, knowledge operations, dual-track evaluation, safety netting, latency and cost, the data flywheel**.

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 396" role="img" aria-label="Six-layer health check overview: a user request passes top to bottom through sessions and routing, knowledge operations, dual-track evaluation, safety netting, latency and cost, and the data flywheel; the first four layers already have skeletons from the experiment, the latency layer is newly measured in this post, the flywheel has turned half a circle, and the sixth layer's output returns to the first via the arrow on the right">
  <rect width="720" height="396" rx="10" fill="#faf9f6"/>
  <defs>
    <marker id="f4d1" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
    <marker id="f4d2" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#d97706"/>
    </marker>
  </defs>
  <text x="360" y="24" font-size="12" fill="#78716c" text-anchor="middle">One user request, passing the six-layer health check from top to bottom</text>
  <rect x="70" y="40" width="580" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="86" y="63" font-size="12" font-weight="600" fill="#44403c">(1) Sessions and routing</text>
  <text x="210" y="63" font-size="11" fill="#78716c">How do multi-turn follow-ups get triaged?</text>
  <text x="634" y="63" font-size="11" fill="#a8a29e" text-anchor="end">skeleton in place</text>
  <line x1="360" y1="78" x2="360" y2="96" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4d1)"/>
  <rect x="70" y="102" width="580" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="86" y="125" font-size="12" font-weight="600" fill="#44403c">(2) Knowledge operations</text>
  <text x="210" y="125" font-size="11" fill="#78716c">What happens when a policy changes?</text>
  <text x="634" y="125" font-size="11" fill="#a8a29e" text-anchor="end">skeleton in place</text>
  <line x1="360" y1="140" x2="360" y2="158" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4d1)"/>
  <rect x="70" y="164" width="580" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="86" y="187" font-size="12" font-weight="600" fill="#44403c">(3) Dual-track evaluation</text>
  <text x="210" y="187" font-size="11" fill="#78716c">Offline scores rise — do users buy in?</text>
  <text x="634" y="187" font-size="11" fill="#a8a29e" text-anchor="end">skeleton in place</text>
  <line x1="360" y1="202" x2="360" y2="220" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4d1)"/>
  <rect x="70" y="226" width="580" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="86" y="249" font-size="12" font-weight="600" fill="#44403c">(4) Safety netting</text>
  <text x="210" y="249" font-size="11" fill="#78716c">Is what it answers trustworthy?</text>
  <text x="634" y="249" font-size="11" fill="#a8a29e" text-anchor="end">skeleton in place</text>
  <line x1="360" y1="264" x2="360" y2="282" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4d1)"/>
  <rect x="70" y="288" width="580" height="36" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="86" y="311" font-size="12" font-weight="600" fill="#44403c">(5) Latency and cost</text>
  <text x="210" y="311" font-size="11" fill="#78716c">How many seconds will users wait? — measured at 2.4s</text>
  <text x="634" y="311" font-size="11" fill="#92400e" text-anchor="end">newly measured here</text>
  <line x1="360" y1="326" x2="360" y2="344" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4d1)"/>
  <rect x="70" y="350" width="580" height="36" rx="6" fill="#ffffff" stroke="#d97706" stroke-dasharray="4,3"/>
  <text x="86" y="373" font-size="12" font-weight="600" fill="#44403c">(6) Data flywheel</text>
  <text x="210" y="373" font-size="11" fill="#78716c">How does the system get stronger with use?</text>
  <text x="634" y="373" font-size="11" fill="#92400e" text-anchor="end">half a circle turned</text>
  <path d="M 650 368 L 686 368 L 686 58 L 656 58" fill="none" stroke="#d97706" stroke-width="1.2" stroke-dasharray="4,3" marker-end="url(#f4d2)"/>
  <text x="656" y="30" font-size="11" fill="#92400e" text-anchor="end">new capability ships</text>
</svg>
</div>

<p class="fig-note">Figure: the map of the six-layer health check. A request passes through the six layers top to bottom; the return flow on the right is a privilege unique to layer six — the flywheel's output ships as a new adapter and re-enters at layer one. Each full turn of the checkup raises the system one level.</p>

First, the spoiler of the health check's verdict: four of the six layers already have a passing skeleton from the experiment; one more (latency) got a dedicated real measurement this time; and the last one (the data flywheel) has, in fact, quietly turned half a circle across the first three posts.

One more note: this post is not a how-to manual. For most of the six layers I give only the approach and the trade-offs of "how production does it" — no more running everything by hand as in the first three posts; that would stretch the series into a year. But the layer-five latency numbers are newly measured, and measuring them exposed pitfalls the first three posts never revealed.

## 1. Sessions and Routing: The Single-Turn Router's Blind Spot

Part 2's orchestrator worked like this: each incoming user message first went through the regex router for triage (guardrail terms hit → the guardrail LoRA, emotion terms hit → the de-escalation LoRA, everything else → the policy LoRA), and then the matching LoRA was attached to the base to answer. All three routes hit correctly every time, and I was rather proud of that.

While running the latency measurements I also timed the router: <strong><span class="hl-data">0.002 ms per classification</span></strong>, orders of magnitude faster than any model. But <span class="u-sketch">fast is not the same as right</span> — on day one of launch it would trip over a thoroughly ordinary scenario:

> User: We've checked in but want to back out — how do we get the deposit back?
> Bot: (answers the back-out policy correctly)
> User: **What about Canada?**

Taken on its own, the second message is three words and a question mark. The router can't triage the intent, and the policy LoRA can't answer it — **what "that" refers to lives entirely in the previous turn**, and my orchestrator treats every message as a standalone exam question, structurally blind to exactly this kind of reference and ellipsis.

<div class="term-card">

**The term, in plain words: coreference resolution and query rewriting**

**Coreference resolution** is restoring "it, that one, what about ..." to the thing actually being referred to. The mainstream production fix is plain, with a plain name: **query rewriting**. Hand the conversation history to the model along with the new message, and have it rewrite "What about Canada?" into the self-contained "A guest in Canada has checked in and wants to back out — how do they get the deposit back?" — then route and retrieve against the rewritten query. In engineering terms it's "store one more copy of conversation state + one extra rewriting call": the cost is nearly negligible, but without this step the first follow-up of any multi-turn conversation stalls dead.

</div>

Health-check verdict: **the single-turn skeleton exists; multi-turn state management is missing as an entire layer**. Of the six layers, this is where the experiment sits farthest from production — happily, the direction of the fix is clear: conversation state + query rewriting are deterministic engineering, not research problems.

<div class="takeaway">

However fast single-turn routing is, it cannot see the previous turn — conversation state + query rewriting: the first step of multi-turn is deterministic engineering, not a research problem.

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 210" role="img" aria-label="The same follow-up under two viewpoints: the single-turn view has no history and routing fails; the conversation view attaches history first and rewrites into a self-contained question, and routing works">
  <rect width="720" height="210" rx="10" fill="#faf9f6"/>
  <defs>
    <marker id="f4a1" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
    <marker id="f4a2" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#d97706"/>
    </marker>
  </defs>
  <text x="60" y="26" font-size="13" font-weight="600" fill="#44403c">Single-turn view (the experiment today)</text>
  <text x="406" y="26" font-size="13" font-weight="600" fill="#44403c">Conversation view (what production needs)</text>
  <line x1="360" y1="40" x2="360" y2="190" stroke="#e7e5e4" stroke-dasharray="4,4"/>
  <rect x="60" y="40" width="170" height="26" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="100" y="57" font-size="12" fill="#44403c">What about Canada?</text>
  <line x1="145" y1="66" x2="145" y2="82" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4a1)"/>
  <text x="156" y="78" font-size="11" fill="#a8a29e">no previous turn to consult</text>
  <rect x="85" y="84" width="120" height="26" rx="6" fill="#f5f5f4" stroke="#a8a29e"/>
  <text x="111" y="101" font-size="12" fill="#44403c">regex router</text>
  <line x1="145" y1="110" x2="145" y2="126" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4a1)"/>
  <rect x="75" y="128" width="140" height="26" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="121" y="145" font-size="12" fill="#92400e">routing fails</text>
  <text x="75" y="172" font-size="11" fill="#a8a29e">the model can't tell what "that" means either</text>
  <rect x="406" y="40" width="170" height="26" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="446" y="57" font-size="12" fill="#44403c">What about Canada?</text>
  <line x1="491" y1="66" x2="491" y2="82" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4a1)"/>
  <rect x="421" y="84" width="140" height="24" rx="6" fill="#f5f5f4" stroke="#a8a29e" stroke-dasharray="4,3"/>
  <text x="463" y="100" font-size="12" fill="#44403c">+ conversation history</text>
  <line x1="491" y1="108" x2="491" y2="122" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4a1)"/>
  <rect x="431" y="124" width="120" height="26" rx="6" fill="#ffffff" stroke="#d97706"/>
  <text x="457" y="141" font-size="12" fill="#44403c">query rewriting</text>
  <line x1="491" y1="150" x2="491" y2="164" stroke="#d97706" stroke-width="1.2" marker-end="url(#f4a2)"/>
  <rect x="406" y="166" width="190" height="26" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="419" y="183" font-size="12" fill="#92400e">Guest in Canada: deposit?</text>
  <text x="606" y="183" font-size="12" fill="#15803d">✓ routes fine</text>
</svg>
</div>

<p class="fig-note">Figure: the same "What about Canada?" — under the single-turn view, routing fails outright; under the conversation view, history is attached first and the query rewritten into a self-contained question before triage.</p>

## 2. Knowledge Operations: 977 Documents Aren't Forever

The experiment had one number that was always treated as a constant: **<span class="hl-data">977 ICA entries of knowledge</span>**. Embed once, cache as `vec_kb.npy`, and every round of retrieval afterwards runs on that static matrix. Fine for an exam — the exam doesn't change, so of course the knowledge base doesn't have to either.

But in production the knowledge base is alive. Airbnb's cancellation policy, compensation rules, and fee structure change at any moment: a new seasonal policy launches, a region's taxes adjust, an AirCover clause gets revised — each one means some ICA document must be updated. Which raises the question:

**If 1 document changes, must all 977 be re-embedded?**

<div class="term-card">

**The term, in plain words: incremental rebuild**

No — and the idea is exactly git's: **process only the changed files; don't re-snapshot the whole library**. Keep a manifest entry per document: file path, content hash, the chunk ids it maps to. On rebuild, hash each file and compare against the manifest: unchanged documents reuse their old vectors outright; changed ones re-embed just that one document. <span class="hl-data">Change 1 of 977</span>, and the cost is the embedding cost of 1. The more refined version is event-driven: the moment "publish" is clicked in the policy backend, that document's index update fires immediately, and users never get asked a stale policy.

</div>

The second problem is subtler: **if the knowledge base goes stale, how would you know?** <span class="u-sketch">Staleness never sets off an alarm; it only makes answers go slowly wrong</span>. Monitoring has two layers:

- **The inventory layer** — periodically scan each document's last-updated time and track "of the documents retrieval hit this week, how many are year-old policies." If the ratio climbs, the product is iterating while the knowledge base falls behind.
- **The gap layer** — cluster the live questions whose retrieval scores run uniformly low, or that miss entirely. That list of "questions users keep asking but the library can't answer" is the direct answer to what the knowledge base should add.

Health-check verdict: **the indexing skeleton exists (977 documents, embedding cache, dual-route retrieval), but the entire layer of operational awareness that "knowledge flows" is missing**. In the experiment it is a pond of still water; <span class="u-sketch">in production it is a river that needs dredging on a schedule</span>.

<div class="takeaway">

The knowledge base is alive: incremental rebuild handles "changed, so update it," and freshness monitoring handles "stale, and knowing it" — miss either one and you are feeding users old policies.

</div>

## 3. Dual-Track Evaluation: The Exam Is a Regression Test, Not the User's Voice

First, this layer's most valuable inheritance from the experiment: the 30-question exam + judge scoring. Part 3 verified its reproducibility — the same set of answers judged independently in two rounds: <span class="hl-data">0.60 and 0.60, to the digit</span>. That makes it a **repeatable measuring instrument**, which maps exactly onto a mature software-engineering concept: <strong><mark>the regression test</mark></strong>.

From here on, whether you swap an adapter, rebuild the index, or upgrade the base, one run of the exam tells you whether you broke a capability that used to work. In production this is eval CI: triggered automatically on every change, blocking release when the score drops. On this count, the experiment already qualifies.

But the exam has a built-in blind spot: **it measures an "offline score," while users live an "online life."** An offline <span class="hl-data">1.27</span> doesn't mean users buy in; each of the two worlds needs its own metrics:

| Offline (the exam world) | Online (the real-user world) |
|---|---|
| The judge scores each question against reference answers | **deflection rate**: the share resolved by the AI alone, no human handoff (Airbnb's public figure is about 40-45%) |
| Reproducibility lets you retake without limit | **repeat contact rate**: the same question returns within 24-48 hours = it wasn't actually solved |
| Questions are clear, answers canonical | **CSAT**: the user's subjective rating at session end (👍/👎) — mood moves it too |

<div class="term-card">

**The term, in plain words: CSAT**

Customer Satisfaction, the support industry's most universal satisfaction metric: CSAT = satisfied ratings ÷ total ratings × 100%. Note that it measures **subjective feeling**, while deflection measures **objective behavior** — a user can say they're satisfied and never come back, or grumble the whole way through a problem that did get solved. Read the two against each other, or be fooled.

</div>

And the move that connects the two worlds is called <strong><mark>offline-online calibration</mark></strong>: on every update (adapter swap, index change), record the offline score delta and the online metric delta together, bank a few rounds, and check whether they move in sync.

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 232" role="img" aria-label="Offline-online calibration scatter: in the left plot seven points rise along the diagonal, showing calibration holds, while the outlier at lower right — offline up, online down — shows the exam has gone biased; the card on the right lists four ways to fix the exam">
  <rect width="720" height="232" rx="10" fill="#faf9f6"/>
  <text x="70" y="20" font-size="12" fill="#78716c">Online deflection change (percentage points)</text>
  <line x1="70" y1="190" x2="390" y2="190" stroke="#a8a29e"/>
  <line x1="70" y1="30" x2="70" y2="190" stroke="#a8a29e"/>
  <line x1="70" y1="140" x2="390" y2="140" stroke="#d6d3cd" stroke-dasharray="3,4"/>
  <text x="62" y="144" font-size="10" fill="#a8a29e" text-anchor="end">0</text>
  <text x="66" y="204" font-size="10" fill="#a8a29e" text-anchor="end">0</text>
  <text x="150" y="210" font-size="12" fill="#78716c">Offline exam score change</text>
  <line x1="78" y1="122" x2="330" y2="44" stroke="#d6d3cd" stroke-dasharray="5,4"/>
  <circle cx="110" cy="116" r="3.5" fill="#78716c"/>
  <circle cx="130" cy="110" r="3.5" fill="#78716c"/>
  <circle cx="170" cy="95" r="3.5" fill="#78716c"/>
  <circle cx="190" cy="89" r="3.5" fill="#78716c"/>
  <circle cx="230" cy="74" r="3.5" fill="#78716c"/>
  <circle cx="270" cy="56" r="3.5" fill="#78716c"/>
  <circle cx="310" cy="42" r="3.5" fill="#78716c"/>
  <circle cx="372" cy="176" r="4.5" fill="#d97706"/>
  <text x="240" y="158" font-size="11" fill="#92400e">Outlier: offline up,</text>
  <text x="240" y="172" font-size="11" fill="#92400e">online down instead</text>
  <text x="80" y="60" font-size="11" fill="#15803d">rising in sync = calibrated,</text>
  <text x="80" y="74" font-size="11" fill="#15803d">safe to iterate fast on offline scores alone</text>
  <rect x="415" y="30" width="290" height="192" rx="8" fill="#ffffff" stroke="#e7e5e4"/>
  <text x="430" y="56" font-size="13" font-weight="600" fill="#44403c">When calibration fails: four exam fixes</text>
  <text x="430" y="80" font-size="12" font-weight="600" fill="#44403c">(1) Align the distribution</text>
  <text x="444" y="96" font-size="11" fill="#78716c">weight exam questions by live topics</text>
  <text x="430" y="118" font-size="12" font-weight="600" fill="#44403c">(2) Admit real questions</text>
  <text x="444" y="134" font-size="11" fill="#78716c">screen de-identified live questions in monthly</text>
  <text x="430" y="156" font-size="12" font-weight="600" fill="#44403c">(3) Add a difficulty gradient</text>
  <text x="444" y="172" font-size="11" fill="#78716c">mix in vague phrasing, typos, follow-ups</text>
  <text x="430" y="194" font-size="12" font-weight="600" fill="#44403c">(4) Keep anchor questions</text>
  <text x="444" y="210" font-size="11" fill="#78716c">some old questions never change; exams stay comparable</text>
</svg>
</div>

<p class="fig-note">Figure: offline-online calibration. In most updates the two scores rise in sync; once calibration holds, it is safe to iterate fast on the offline exam alone. The moment an outlier appears (offline up, online down), the exam has gone biased — rework it with the four fixes on the right, keeping a set of anchor questions untouched so old and new versions stay comparable.</p>

Each turn of this loop makes the exam resemble the real users a little more. The question setter cannot write the exam on feel — **the exam gets tuned against the data of real exams** — it isn't written for you to sit; it's written for "how users will ask."

Health-check verdict: **the offline half-track is fully equipped (exam + judge + reproducibility verified), while the online half-track and the calibration loop between the two are missing outright**. The reason is simple: no live users, no online metrics — this layer can only be filled after a real launch, but its design can be thought through now.

<div class="takeaway">

The exam is a regression test, not the user's voice — only once offline-online calibration lines up do offline scores gain predictive power.

</div>

## 4. Safety Netting: Between Answering and Abstaining

Part 2's guardrail LoRA contained the "shouldn't answer" side: privacy-extraction attempts steered to escalation, threats met with no promises, off-platform deals refused verification — all three classes of overreach correctly intercepted. But launch immediately raises the question from the other direction: **among what it should answer, what can it actually not?**

The closing stretch of Part 3 already brushed against the embryo of this problem: after embedding top4 retrieval, <span class="hl-data">4 of the 30 questions</span> still scored zero, and question-by-question triage judged them <strong><mark>hard misses</mark></strong> — "knowledge not in the KB / ambiguous question" — where retrieval repair ends. That is precisely the prototype of the production policy: **requests whose retrieval confidence falls below a threshold don't get forced answers; they escalate to a human**. The retrieval score itself is signal enough to serve as confidence, and in code it is one `if`.

But "to answer or not" only guards the entrance; "is what it answered actually trustworthy" still needs an owner — that is hallucination review. The difficulty is scale: a few thousand answers a day after launch, and humans checking each one against the KB source text by hand cannot keep up. The standard production answer is **human-machine tiering**:

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 216" role="img" aria-label="The tiered hallucination review funnel: every answer passes machine review with per-claim grounding first; about two percent get flagged into human final review; the dashed line on the left means humans periodically spot-check machine verdicts, grading the machine reviewer's own accuracy">
  <rect width="720" height="216" rx="10" fill="#faf9f6"/>
  <defs>
    <marker id="f4b1" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
    <marker id="f4b3" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#a8a29e"/>
    </marker>
  </defs>
  <rect x="90" y="34" width="540" height="30" rx="6" fill="#ffffff" stroke="#a8a29e"/>
  <text x="250" y="53" font-size="12" fill="#44403c">All live answers (illustrative: 3,000 a day)</text>
  <line x1="360" y1="64" x2="360" y2="80" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4b1)"/>
  <rect x="90" y="82" width="540" height="30" rx="6" fill="#f5f5f4" stroke="#a8a29e"/>
  <text x="170" y="101" font-size="12" fill="#44403c">(1) Machine reviews all: per-claim grounding + risk signals</text>
  <text x="618" y="101" font-size="11" fill="#78716c" text-anchor="end">100% of answers, a fraction of a cent each</text>
  <line x1="360" y1="112" x2="360" y2="128" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4b1)"/>
  <text x="372" y="124" font-size="11" fill="#92400e">flagged: about 2%</text>
  <rect x="210" y="130" width="300" height="30" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="292" y="149" font-size="12" fill="#92400e">(2) Machine-flagged (about 60 a day)</text>
  <line x1="360" y1="160" x2="360" y2="176" stroke="#d97706" stroke-width="1.2" marker-end="url(#f4b1)"/>
  <rect x="240" y="178" width="240" height="30" rx="6" fill="#fde68a" stroke="#d97706"/>
  <text x="304" y="197" font-size="12" fill="#92400e">(3) Human final review (dozens a day)</text>
  <path d="M 240 193 L 150 193 L 150 114" fill="none" stroke="#a8a29e" stroke-width="1.2" stroke-dasharray="4,3" marker-end="url(#f4b3)"/>
  <text x="36" y="140" font-size="11" fill="#78716c">humans spot-check</text>
  <text x="36" y="154" font-size="11" fill="#78716c">machine verdicts</text>
</svg>
</div>

<p class="fig-note">Figure: the hallucination review funnel. Machine review of everything acts as the filter; humans see only the flagged samples. The dashed return loop is "meta-review" — humans periodically spot-check machine verdicts, the miss rate counts against a quality red line, and breaching it means retuning the review prompt or switching to a stronger model.</p>

<div class="term-card">

**The term, in plain words: per-claim grounding (the faithfulness check)**

Break the answer into its key claims and ask the review model about each one: "Can this claim be derived from the retrieved KB source text?" There are only three verdicts: supported, not-enough-info (not in the KB), and contradicted. The last two are suspected hallucinations. In evaluation frameworks like RAGAS this metric is called faithfulness / groundedness, ready-made implementations exist, and reviewing one claim costs one LLM call.

</div>

Layer one is machine review of everything: **every single answer passes through** — per-claim grounding + risk signals (low retrieval score, user thumbs-down, extra flags wherever refund amounts are involved), at a fraction of a cent per answer. Layer two is human review: **only what the machine flagged**, filtering a few thousand a day down to a few dozen.

This tiering has a tail that is easy to miss: **the machine reviewer itself must be graded**. Humans periodically sample answers the machine judged "supported" and re-check them — if the machine turns out to have missed <span class="hl-data">5%</span> of hallucinations (judging fabrications as supported), the error rate goes onto the red line, or the review prompt gets retuned, or a stronger model takes over. Meta-evaluation — still done by human sampling.

One-line analogy: **the machine is the guard, the human is the police** — the guard stands watch 24/7 and stops everything suspicious; the police handle only what gets stopped, and periodically audit whether the guard waved anyone through who shouldn't have gone.

Health-check verdict: **the "shouldn't answer" half of the safety layer is already trained (guardrail LoRA), the "can't answer, so hand off" policy prototype exists (the 4 hard-miss judgments), and what's missing is a scaled hallucination review pipeline** — happily it is all engineering work; the design is above, with no research risk.

<div class="takeaway">

Machines review everything as the filter and humans see only the flagged samples — and don't forget the machine reviewer itself must be graded.

</div>

## 5. Latency and Cost: An Account for 2.4 Seconds

The first three posts never measured speed — the exam doesn't care how fast you answer; production does: users stare at the input box, and the time they will wait is finite. So this time the whole RAG chain got a dedicated latency measurement (<span class="hl-data">M5 Pro, 4B 4-bit, hybrid top4, 977-document KB</span>), with each stage timed separately:

| Stage | Measured | Notes |
|---|---|---|
| Regex routing | 0.002 ms | negligible |
| Hybrid retrieval | 320 ms | of which BM25 full scan 329 ms, embeddings 2 ms |
| First token | 199 ms | prefill of a 681-token prompt |
| Full generation | 1.9 s | 173 tokens at 90 tok/s |
| **Total** | **≈ 2.4 s** | from question asked to answer read |

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 186" role="img" aria-label="A stacked bar breaking down the 2.4 seconds of one RAG request: retrieval 320 ms, first token 199 ms, generation 1.9 s; the total lands inside the 3-second budget line, with generation taking about 78%">
  <rect width="720" height="186" rx="10" fill="#faf9f6"/>
  <text x="70" y="24" font-size="12" fill="#44403c">2.4 seconds of one RAG request (measured on M5 Pro)</text>
  <line x1="70" y1="56" x2="670" y2="56" stroke="#e7e5e4"/>
  <text x="70" y="50" font-size="10" fill="#a8a29e" text-anchor="middle">0</text>
  <text x="270" y="50" font-size="10" fill="#a8a29e" text-anchor="middle">1s</text>
  <text x="470" y="50" font-size="10" fill="#a8a29e" text-anchor="middle">2s</text>
  <text x="670" y="50" font-size="10" fill="#a8a29e" text-anchor="middle">3s</text>
  <rect x="70" y="60" width="64" height="30" fill="#a8a29e"/>
  <rect x="134" y="60" width="40" height="30" fill="#d6d3cd"/>
  <rect x="174" y="60" width="383" height="30" rx="4" fill="#fef3c7" stroke="#d97706"/>
  <rect x="557" y="60" width="113" height="30" rx="4" fill="none" stroke="#d6d3cd" stroke-dasharray="4,3"/>
  <text x="200" y="79" font-size="11" fill="#92400e">generation 173 tok @ 90 tok/s ≈ 1.9s</text>
  <line x1="102" y1="60" x2="102" y2="42" stroke="#78716c"/>
  <text x="98" y="38" font-size="11" fill="#78716c" text-anchor="end">retrieval 320ms</text>
  <line x1="154" y1="60" x2="154" y2="42" stroke="#78716c"/>
  <text x="158" y="38" font-size="11" fill="#78716c">first token 199ms</text>
  <text x="613" y="79" font-size="11" fill="#a8a29e" text-anchor="middle">headroom</text>
  <text x="70" y="128" font-size="12" fill="#44403c">generation takes <tspan font-weight="600">78%</tspan>, retrieval 13% — speed lives in generation; retrieval caps out at 0.3 s</text>
  <text x="70" y="152" font-size="11" fill="#78716c">BM25 full-scans 977 documents in 329ms (teaching build); engineering inverted indexes run in milliseconds</text>
  <text x="70" y="172" font-size="11" fill="#78716c">2.4s fits the 3s budget line, but headroom absorbs one bout of retrieval jitter — caching and streaming are necessities</text>
</svg>
</div>

<p class="fig-note">Figure: the measured latency ledger. 2.4 seconds lands inside the 3-second budget line, but generation takes 78% — priorities are set by the ledger, not by instinct.</p>

Once the ledger is drawn, two stories leap off it on their own.

**Story one: BM25 drags the whole retrieval layer.** In hybrid retrieval <span class="hl-data">the embedding half takes 2 ms while the BM25 half takes 329 ms</span> — 160 times slower. The cause is no mystery: my BM25 is a teaching-grade implementation that **linearly scans all 977 documents on every query**; engineering-grade full-text search (Lucene-class) leans on an inverted index — locate candidate documents by term first, then score, done in milliseconds. This is the classic gap between "the demo runs" and "the engineering ships" — <span class="u-sketch">same features, an order of magnitude apart in performance, and the only difference is the data structure</span>.

**Story two: the ledger decides where the optimization firepower goes.** <span class="hl-data">Generation is 78% of the chain; retrieval is 13%</span> — even optimizing retrieval all the way to zero cuts total latency by only 0.3 seconds. For real speed you work the generation end: streaming output (after the first token at 199ms the words start tumbling out, and perceived speed improves enormously), a smaller model, a higher quantization tier. **Without this ledger, instinct optimizes whatever is easy to optimize — not whatever actually takes the biggest share.**

<div class="term-card">

**The term, in plain words: the latency budget**

Cap the total latency first (an SLO — say, 3 seconds for a support scenario), then split the budget across stages: routing 10ms, retrieval 100ms, first token 500ms... After launch, reconcile each stage's measured P50/P99 (the level 99% of requests do not exceed — averages lie); whichever stage blows its budget is the optimization target. Analogy: a 3-month renovation split across plumbing, tile, and paint — one glance at the schedule shows which trade is slipping.

</div>

One last trade-off that has to be mentioned: **the most accurate retriever is exactly the slowest**. Hybrid (embedding + BM25 fusion) has <span class="hl-data">the highest hit rate on the board at 83%</span>, but BM25 drags it to 320ms; <span class="hl-data">pure embeddings run at 2ms</span> and give up 10 points of hit rate. In production this is a real choice: the contradiction dissolves once an engineering-grade BM25 implementation goes in; until then, latency-sensitive paths can fall back to pure embeddings and sacrifice a little hit rate.

Beyond the generation end, there is one more move that saves time and money at once: <strong><mark>never compute the same thing twice</mark></strong>. Support questions are famously repetitive — "how do I get a refund" may be asked a few thousand times a day, and running retrieval + generation for each is pure waste. Three layers of cache, shallow to deep:

| Layer | How it works | What it saves |
|---|---|---|
| Exact cache | Word-for-word identical phrasing → return the previous answer directly | retrieval + generation |
| Semantic cache | Different phrasing, same meaning ("how do I get my money back" vs "the refund process") → embed the question too, compare similarity against cached questions, reuse past a threshold | the same, plus paraphrases |
| Golden answer bank | Top N frequent questions paired with human-reviewed canonical answers, matched first | the same, plus quality locked down |

<div class="term-card">

**The term, in plain words: the semantic cache**

An exact cache works like a dictionary lookup: the key must match letter for letter. A semantic cache works like a veteran support agent: hearing different phrasing, they still know it is the same question — turn the new question into coordinates (an embedding vector), measure the distance against cached questions, and if it is close enough, recite the canonical answer. It saves not just <span class="hl-data">the 1.9 seconds of generation</span> but <span class="hl-data">the 320ms of retrieval</span> too.

</div>

But caching hides production's most lethal trap: **invalidation**. The day after a policy revision, the stale answer is still in cache being recited to users — <span class="u-sketch">a wrong answer is far worse than a slow one</span>. The engineering fix: tag every cache entry with "which document, which version" it rests on, and the moment that document updates, every related entry dies. This is the mirror image of Section 2's incremental rebuild: knowledge is alive, and every intermediate artifact that depends on it has to live with it.

Health-check verdict: **the first real measurement already touches the edge of the 3-second budget line, and the headroom is not generous; the good news is the optimization path is clear — streaming on the generation end, an engineering-grade retriever, caching for high-frequency questions**. This layer differs from the previous three: it lacks no design, only the labor of swapping demo implementations for engineering ones.

<div class="takeaway">

Priorities are set by the ledger, not by instinct — generation is 78%; fix the generation end first, then talk retrieval.

</div>

## 6. The Data Flywheel: Escalated Conversations Are the Most Expensive Asset

The last layer is the most interesting, because it proves one thing: **the flywheel doesn't start at launch — across the first three posts it has already turned half a circle.**

Look back at where the de-escalation LoRA came from: it was not designed out of thin air. Its training data was <span class="hl-data">510 real conversations from @AirbnbHelp</span> — the official account replies to raging customers every day, and those replies are themselves "human revision signals." That is exactly the core idea of Airbnb's <mark>Agent-in-the-Loop</mark> paper: **the revisions support experts produce incidentally in their daily work are the best training data** — no separate annotation team required. The de-escalation LoRA's generalization (English rage → DM phrasing + empathetic opening) proved this flywheel route can turn.

After launch, the flywheel gains two more fuel sources — both currently being wasted systematically:

- **Escalated conversations**: at the moment a user gets dissatisfied enough to demand a human, the transcript says exactly what knowledge the AI lacks and what tone it got wrong. This is the most expensive negative sample in the whole system, worth more than any synthetic data.
- **Flagged samples from hallucination review** (the funnel by-product of layer four): every flagged answer is a ready-made DPO rejected candidate — "this answer is bad" finally has a body.

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 168" role="img" aria-label="The data flywheel: flagged answers and escalated conversations from live answering are turned by human revision into training data, DPO trains a new adapter, fuse merges it for canary rollout, and the loop returns to live answering">
  <rect width="720" height="168" rx="10" fill="#faf9f6"/>
  <defs>
    <marker id="f4c1" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
    <marker id="f4c2" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#d97706"/>
    </marker>
  </defs>
  <rect x="60" y="40" width="170" height="30" rx="6" fill="#ffffff" stroke="#a8a29e"/>
  <text x="98" y="59" font-size="12" fill="#44403c">(1) Live answers</text>
  <rect x="280" y="40" width="190" height="30" rx="6" fill="#fef3c7" stroke="#d97706"/>
  <text x="298" y="59" font-size="12" fill="#92400e">(2) Flags / escalations</text>
  <rect x="510" y="40" width="170" height="30" rx="6" fill="#ffffff" stroke="#a8a29e"/>
  <text x="530" y="59" font-size="12" fill="#44403c">(3) Human revision</text>
  <rect x="510" y="104" width="170" height="30" rx="6" fill="#ffffff" stroke="#a8a29e"/>
  <text x="532" y="123" font-size="12" fill="#44403c">(4) Training data (DPO pairs)</text>
  <rect x="280" y="104" width="190" height="30" rx="6" fill="#ffffff" stroke="#a8a29e"/>
  <text x="296" y="123" font-size="12" fill="#44403c">(5) DPO training 90%→100%</text>
  <rect x="60" y="104" width="170" height="30" rx="6" fill="#ffffff" stroke="#a8a29e"/>
  <text x="82" y="123" font-size="12" fill="#44403c">(6) fuse + canary rollout</text>
  <line x1="230" y1="55" x2="278" y2="55" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4c1)"/>
  <line x1="470" y1="55" x2="508" y2="55" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4c1)"/>
  <line x1="595" y1="70" x2="595" y2="102" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4c1)"/>
  <line x1="510" y1="119" x2="472" y2="119" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4c1)"/>
  <line x1="280" y1="119" x2="232" y2="119" stroke="#78716c" stroke-width="1.2" marker-end="url(#f4c1)"/>
  <line x1="145" y1="104" x2="145" y2="74" stroke="#d97706" stroke-width="1.2" stroke-dasharray="4,3" marker-end="url(#f4c2)"/>
  <text x="158" y="94" font-size="11" fill="#92400e">next capability</text>
  <text x="280" y="92" font-size="11" fill="#92400e">the system's priciest negative sample, worth more than synthetic data</text>
</svg>
</div>

<p class="fig-note">Figure: the data flywheel. Layer (2)'s escalations and review flags are new fuel that exists only after launch; the half circle from (3) to (6) (revision → data → DPO → fuse) is already proven across the first three posts.</p>

As for the "data → capability" half, Parts 2 and 3 have already run it through: the DPO pipeline lifted preference accuracy on 4B <span class="hl-data">from 90% to 100%</span> (<span class="hl-data">margin +232.6 → +422.7</span>), and one fuse command burns the adapter into the base. **With an outlet for the data, the closed loop is missing only the engineering plumbing.**

Health-check verdict: **the only one of the six layers where the experiment has already run the full loop** — where the data comes from (real conversations / revision signals), how it is used (DPO), and how it merges back into the system (fuse) are all empirically proven. Only the live segment is missing: once real escalated conversations start flowing in, the flywheel has fuel of its own.

<div class="takeaway">

Escalated conversations are the most expensive training asset — the flywheel's fuel only becomes plentiful on launch day.

</div>

## The Six-Layer Health Check at a Glance

<table class="check-table">
  <thead>
    <tr><th>Layer</th><th>The question production must answer</th><th>What the experiment already has</th><th>What's still missing</th></tr>
  </thead>
  <tbody>
    <tr><td>Sessions and routing</td><td>How do multi-turn follow-ups get triaged?</td><td>The rule-based orchestrator hit all three routes</td><td>Conversation state + query rewriting</td></tr>
    <tr><td>Knowledge operations</td><td>What happens when a policy changes?</td><td>977-document index, embedding cache</td><td>Incremental rebuild + freshness monitoring</td></tr>
    <tr><td>Dual-track evaluation</td><td>Offline rises — do users buy in?</td><td>30-question exam + judge (reproducible)</td><td>Online metrics + the calibration loop</td></tr>
    <tr><td>Safety netting</td><td>Can the answers be trusted?</td><td>guardrail LoRA, hard-miss judgments</td><td>A tiered hallucination review pipeline</td></tr>
    <tr><td>Latency and cost</td><td>How many seconds will users wait?</td><td><strong>Full chain measured at 2.4s</strong></td><td>demo implementation → engineering implementation</td></tr>
    <tr><td>Data flywheel</td><td>How does the system get stronger with use?</td><td>DPO pipeline + fuse, all proven</td><td>Live negative samples flowing back</td></tr>
  </tbody>
</table>

Time to confess the post's real intent. Read this six-layer table across and it is a health check report; **read it down and it is the canonical answer order for an interview question** — how to answer "design a customer-support AI system": routing first (how are sessions managed), then knowledge (how is the retrieval layer built), then evaluation (how do you prove it is good), safety (what happens when it errs), latency and cost (how is the resource bill computed), and finally the data flywheel (how does it keep getting better). The standard disease of off-the-shelf System Design cramming is reciting concepts at every layer, while each of these six layers carries its own measured numbers: <span class="hl-data">routing 0.002ms, BM25 full scan 329ms, generation at 90 tok/s, judge retake 0.60/0.60, DPO 90%→100%</span>. <span class="u-sketch"><strong>An architecture diagram with numbers in it and one recited from memory — one question from the interviewer separates them.</strong></span>

At the end of Part 3 I called it "the final post of the series" — that was only half right. The story of model capability did close there, but beyond the model lies a bigger world. The bonus post pinned the first three parts' terminology into signposts; this one moves the gaze from "getting the model right" to "getting the system steady," adding the series' final dimension.

Four main posts plus one bonus — every assignment now turned in:

## Sources & Further Reading

<div class="ref-list">

- [Agent-in-the-Loop: A Data Flywheel for Continuous Improvement in LLM-based Customer Support](https://arxiv.org/abs/2510.06674) (Airbnb, 2025) — the paper behind the de-escalation LoRA's "real revisions are training data" idea
- This series: [30M concepts layer](/en/blog/hands-on-mle-01/) · [0.6B pipeline layer](/en/blog/hands-on-mle-02/) · [4B judgment layer](/en/blog/hands-on-mle-03/) · [Term signposts](/en/blog/hands-on-mle-glossary/)

</div>

<div class="series-list">

| Part | Topic | In one line |
|---|---|---|
| 1 | [30M concepts layer](/en/blog/hands-on-mle-01/) | What pretraining, SFT and DPO are — plus every wall hit on the way |
| 2 | [0.6B pipeline layer](/en/blog/hands-on-mle-02/) | Three LoRAs + an orchestrator: the full support skill set, trained |
| 3 | [4B judgment layer](/en/blog/hands-on-mle-03/) | Fine-tuning vs retrieval, the final accounting: a product, not a pick |
| Bonus | [Term signposts](/en/blog/hands-on-mle-glossary/) | 14 terms explained in one pass — use it as a manual |
| 4 | [Production layer](/en/blog/hands-on-mle-04/) | Six layers left before production; one health check per layer |

</div>
