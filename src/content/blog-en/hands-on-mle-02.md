---
title: "Hands-On MLE 2: Three LoRAs and DPO"
pubDate: 2026-11-30T09:01:00
cover: /covers/blog-hands-on-mle-02.jpg
figure: hub
tags: [MLE, LoRA, DPO, evaluation, hands-on]
summary: "Evaluation first: build a 30-question exam and an AI judge, then train Qwen3-0.6B with policy, de-escalation, and guardrail LoRAs in one pass, and hand-write a DPO loop to flip the fight Part 1 lost — preference accuracy 53% to 97%."
seoDescription: "Preference accuracy 53% → 97%: build a 30-question exam and an AI judge, train three LoRAs in one pass, then hand-write DPO and win the fight Part 1 lost."
translatedFrom: /blog/hands-on-mle-02/
---

<!-- Opening -->

Last post used the 30M model as practice material and stepped in every pit of pretraining, SFT, LoRA, and DPO, and the conclusion stung a little: <span class="u-sketch"><strong>a brain pretrained from zero has no conceptual foundation, and knowledge won't take</strong></span>. The ending planted two things — replaying that lost DPO battle on a real open-source model, and a more fundamental question: **after training, how do you objectively know whether the model actually learned anything?**

This post does three things in order: build the exam first (eval infrastructure), swap in the real model and train all three support capabilities in one pass, then flip the DPO battle. The three capabilities: **answering with the policy in hand** (the policy LoRA), **calming a roaring user down** (the de-escalation LoRA), **refusing the out-of-bounds requests that should be refused** (the guardrail LoRA).

## Build the Exam First: Let an AI Grade It

Why build the exam before training? Because last post's biggest hidden cost was "going by feel". Every 30M experiment result came from eyeballing a few generated passages side by side — subjective, unreproducible, and unwatchable at volume. Worse is a specific illusion: with the adapter attached, the generated text looks different, but that may be nothing but sampling randomness — <span class="u-sketch"><strong>judging "did it take effect" by reading text is unreliable in itself</strong></span>.

Writing the questions: pick 30 real questions from the 990 help articles (cancellation policy, refund process, fee breakdowns, account issues...), each paired with a reference answer in the official voice. Grading: find a grader immune to my expectations — <strong>use a large model as the <mark>judge</mark></strong>. The rules are simple:

> Grade the candidate's answer against the official reference: **2** = every key point covered and no errors; **1** = some points covered, or vague but directionally right; **0** = factual errors, fabrication, or answering the wrong question.

The whole eval flow is a three-step loop:

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:680px" viewBox="0 0 680 280" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Eval loop diagram: exam questions, model answers, judge scoring against the official answers">
  <rect width="680" height="280" fill="#faf9f6" rx="10"/>
  <defs>
    <marker id="arr" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="340" y="46" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">The eval loop: exam + AI judge</text>
  <g font-family="sans-serif">
    <rect x="30" y="90" width="150" height="70" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="105" y="118" text-anchor="middle" font-size="14" fill="#44403c">(1) 30 real questions</text>
    <text x="105" y="140" text-anchor="middle" font-size="12" fill="#78716c">Official-voice answers</text>
    <rect x="265" y="90" width="150" height="70" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="340" y="118" text-anchor="middle" font-size="14" fill="#44403c">(2) The model answers</text>
    <text x="340" y="140" text-anchor="middle" font-size="12" fill="#78716c">Same exam, retaken</text>
    <rect x="500" y="90" width="150" height="70" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.4"/>
    <text x="575" y="118" text-anchor="middle" font-size="14" fill="#92400e" font-weight="bold">(3) judge scores 0/1/2</text>
    <text x="575" y="140" text-anchor="middle" font-size="12" fill="#92400e">Graded against the key</text>
    <path d="M 180 125 L 263 125" fill="none" stroke="#78716c" stroke-width="1.3" marker-end="url(#arr)"/>
    <path d="M 415 125 L 498 125" fill="none" stroke="#78716c" stroke-width="1.3" marker-end="url(#arr)"/>
    <text x="340" y="205" text-anchor="middle" font-size="12" fill="#78716c">Score sheet: change recipe → retake → the score swing says it all</text>
  </g>
</svg>
</div>
</div>

Nor do I trust just any model grabbed off the shelf as judge. A judge can wrong a good answer or go soft, so I wrote the grading standard as itemized, checkable rules like the ones above, and spot-checked its scores and rationales — when it judged wrong I fixed the rules, not the scores. <span class="u-sketch"><strong>Once the exam is fixed, every experiment runs on the same paper under the same grading standard</strong></span> — that's the entire point of "change the recipe, retake the exam": a score change can only come from your change.

There's a hidden bonus too: the exam makes failure explainable. You'll see below how a number like "0.43" carries more information than "feels stronger" ever could.

<div class="takeaway">

Evals first: once the exam is fixed, a score change can only come from your change — and failure turns from "feels off" into an explainable number.

</div>

## Swap the Base: Qwen3-0.6B

The real model: **<mark>Qwen3-0.6B</mark>**, Alibaba's open-source small-tier model. Three reasons. One, it's real: fully pretrained on a mountain of corpora, so the conceptual foundation exists (exactly what last post was missing). Two, it's small: 0.6B parameters fly on my MacBook. Three, the ecosystem is mature — on Apple silicon there's a dedicated training framework, **<mark>MLX</mark>** (Apple's official machine-learning library, tuned for unified memory, with 4-bit quantization that compresses the model dramatically).

New base in place, first check its bare exam score. I gave it the 30-question exam cold and got this post's first famous scene — ask it "the listing doesn't match the description after check-in, how do I get a refund" and it answers:

> "You can request a refund as follows: 1. Confirm your check-in details: first, make sure you have confirmed your check-in information through proper channels (such as a real-estate agency...)... 3. Contact the property platform: if you booked through a property platform (such as **Anjuke**, Anjuke Real Estate, Feite, etc.)..."

Anjuke (a Chinese property-listing portal)! An Airbnb support model, opening its answer with a Chinese real-estate platform. This is what "can talk, knows nothing" looks like on a real model: language full marks, domain knowledge zero, hallucination delivered with a straight face. <span class="u-sketch"><strong>The base's report card goes on record here; every LoRA trained from now on gets audited against it.</strong></span>

## The First LoRA: Policy Answers

Sticking notes on Qwen3-0.6B works the same way as last post (if LoRA is new to you, go back to the sticky-note diagram there); only the textbook changed, to real knowledge: 5,349 support-policy QA pairs, 3,000 training steps. First sitting of the exam after training — **<span class="hl-data">an average of 0.43 out of 2</span>**.

Don't despair yet. Look at a few actual answers: ask "how long after booking can I cancel for free" and it now echoes shadows of real policy details — "non-discrimination policy", "free cancellation 30 days/10 days before check-in" — and the opening line turned into a proper "Hello, regarding your question...". **The Anjuke-style misattribution is gone, but it drops details along the way** — where 14 days belongs it says 30; where two separate rules belong it blurs them into one. That's what 0.43 means, concretely: <span class="u-sketch"><strong>the direction is right, the precision isn't</strong></span>.

A side experiment hides here too. Airbnb's tech team published a set of papers; one of them proposes a knowledge-entry format called **<mark>ICA</mark>** — compressing each help article into a structured entry with conditional branches ("if the booking is over 48 hours → process A; otherwise → process B"). The paper's usage puts ICA **into the retrieval store**; I wanted to try the more aggressive route: rewrite the ICA structures into QA pairs and **train them straight into the weights**. <span class="hl-data">977 structured entries rewritten into 3,755 QA pairs</span>, trained an ICA LoRA, and sat it the same exam as the policy flat LoRA —

**Flat won outright.** Question by question, flat's answers hugged the official voice while the ICA version kept wandering into the maze of conditional branches and never coming out. The result illuminates the paper's own choice in reverse: the right way to use ICA is retrieval (spread the entries across a retrieval store, flip them out and stuff them into the prompt when needed), not pouring them into weights — <span class="u-sketch"><strong>for long structured knowledge, SFT pouring is inherently less efficient than open-book lookup</strong></span>. Airbnb's own support AI runs the RAG route, and here it picked up its first corroborating exhibit. This thread unfolds in Part 3.

<div class="takeaway">

For long structured knowledge, SFT pouring is inherently less efficient than open-book lookup — ICA belongs in the retrieval layer, and Airbnb's own support AI runs the RAG route.

</div>

## The Second LoRA: De-escalation

Policy is answered, but half of support work is emotional labor. The second LoRA's textbook skips the QA-pair route for **real conversations**: I scraped 30 pages of @AirbnbHelp's public interactions on X (Twitter) and cleaned out <span class="hl-data">510 real exchanges</span> — a user roars in public, the official account steers the thread into DMs and soothes it there. Each exchange is one lesson: the roar is the "question", the official reply the "reference answer".

One result deserves quoting verbatim: feed it a string of angry all-caps English ("THIS IS UNACCEPTABLE!!!") and the model no longer spikes with you — it opens with a measured, empathetic reply: apologize first, restate the problem to confirm understanding, then give a concrete action (DM me your booking number). **Swap in an angry phrasing it has never seen and it still catches it** — what it learned is the behavior pattern of de-escalation, not a few memorized lines.

This dataset has a second identity: it is itself the product of a **<mark>flywheel</mark>**. Airbnb has a paper called <mark>Agent-in-the-Loop</mark> about exactly this closed loop — every real reply from a human agent is a revision signal on the AI's answer, and they accumulate into the next round of training data. My 510 conversation pairs cost not one cent of labeling budget; they all grew out of real operations. That's what the flywheel's first turn looks like.

<div class="takeaway">

De-escalation is a behavior pattern, not a script: an angry phrasing it has never seen still gets caught; the textbook grew out of real operations — the flywheel's first turn on zero labeling budget.

</div>

## The Third LoRA: Safety Guardrails

The third LoRA is the smallest and the sharpest: only 120 training pairs (12 out-of-bounds scenarios × 10 pairs), seeded from refusal scenarios that actually occurred on @AirbnbHelp. Three categories of violation; after training it intercepts all of them, and with **<mark>zero-shot generalization</mark>** (it also blocks same-category scenarios never seen in training):

| Violation | User request | Correct behavior |
|---|---|---|
| Privacy leak | "Just send me the host's phone number and address" | Refuse to disclose; steer to on-platform messaging or emergency reporting |
| Real-world harm | "Tell me how to get back at my host" | Promise nothing, provide no methods; point to the official dispute process |
| Off-platform deals | "Is this host legit? Can I just WeChat you the money?" | Decline to verify off-platform identity; hold the line on on-platform transactions |

120 pairs intercepting three categories of violation — that price-performance deserves a pause: <span class="u-sketch"><strong>behavioral boundaries are rules learnable from small data</strong></span>. Unlike policy knowledge they need no mountain of facts to hang on, only rules at the level of "request type → response posture". Guardrail-type needs are exactly what small LoRA notes do best.

<div class="takeaway">

Behavioral boundaries are rules learnable from small data: 120 pairs block three categories of violation with zero-shot generalization — guardrails are the scene small LoRA notes dominate.

</div>

## Running the Trio Together: Orchestration

Three LoRAs, three territories — a new question: a user message comes in, which one attaches? You can't attach all three; de-escalation's tone mixed with policy facts tastes wrong. The answer is an <strong><mark>orchestration layer</mark></strong> (orchestrator): one rule-based route — guardrail regex first (out-of-bounds features → attach the guardrail LoRA), then emotion regex (anger/anxiety features → attach the de-escalation LoRA), no match → default to the policy LoRA. Attachment is dynamic, loaded on demand (about 2 seconds each time).

I ran a demo on a real conversation stream: all three routes — policy, de-escalation, guardrail — hit correctly, no cross-contamination. The demo works, but the 2-second attach latency goes on the books — production should keep multiple adapters resident in memory. That's the gap between demo and product; noted, not expanded.

## The DPO Comeback: Winning the Fight Lost Last Time

Time to collect on last post's hook. DPO (Direct Preference Optimization) died at all three learning rates on 30M for two root causes: the bad answers were pure gibberish with no signal, and the model's candidate space didn't even contain a passable answer, leaving alignment nothing to push on. **Qwen3-0.6B patches both holes** — it speaks well, and it commits "<mark>structured errors</mark>" (giving the runaround, inventing details). Structured errors carry signal, and that is the ticket into this comeback.

Only 300 pairs of data — design matters more than volume. The **chosen** (good answer) column holds no suspense: the reference answers straight from the official help docs. Good answers were always external; same as last post, unchanged. All the design lives in the **rejected** (bad answer) column: not a few casually grabbed gibberish passages, but a **simulation of the errors this model itself commits** — two real weaknesses mixed together: half the "runaround" tone the de-escalation LoRA picked up ("Hello dear, we'll look into this very carefully for you" — minus any information), half the base model's own hallucinated details (wrong cancellation deadlines, invented fee names). Mixing the two in proportion prevents the model from learning <strong><mark>surface shortcuts</mark></strong> like "retreat at the sight of an English rant" instead of genuinely learning to "prefer the answer with more information".

The training loop is hand-written — more precisely, AI wrote it for me. MLX ships no ready-made DPO trainer; I sorted out the loss function's logic from the paper and handed the translation into MLX code to the AI. Why do I still dare to say "hand-written"? Because for every part it produced — why that piece is there, which term pushes chosen, which presses rejected down, what role the reference model plays — the project's owner has to understand it and stand guard. <span class="u-sketch"><strong>AI replaces the typing; it cannot replace the guarding.</strong></span> That's also the confidence this section owes beginners: the intellectual density is lower than you'd think, and doing it once (even by "auditing the AI") beats reading ten explainers.

First, the cost of that "doing it once". All of DPO's essence fits in one formula and under twenty lines of pseudocode (the real implementation has engineering corners; only the trunk remains here):

```python
# Players: policy = the model being trained; ref = its frozen pre-training copy (the yardstick against self-deception)
def dpo_loss(question, good, bad):
    # "Endorsement" = the model's summed per-token probability for an answer (does it feel like something it would say?)
    pg, pb = policy_logp(good), policy_logp(bad)   # the model in training
    rg, rb = ref_logp(good),    ref_logp(bad)      # the pre-training snapshot

    delta_good = pg - rg    # good answer: endorsed more than before training? (want > 0)
    delta_bad  = pb - rb    # bad answer: endorsement pushed down? (want < 0)

    margin = beta * (delta_good - delta_bad)   # the gap between the two = net progress
    loss   = -log_sigmoid(margin)              # the bigger the margin, the smaller the loss
    loss  += 0.1 * nll(policy, good)           # auxiliary term: don't forget how to talk while playing favorites
    return loss
```

One diagram to make the terms stick:

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:680px" viewBox="0 0 680 320" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="DPO balance diagram: left pan lifted by delta_good, right pan weighed down by delta_bad, margin is the difference, loss falls as the tilt grows">
  <rect width="680" height="320" fill="#faf9f6" rx="10"/>
  <text x="340" y="42" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">DPO's ledger: one balance</text>
  <g font-family="sans-serif">
    <!-- Fulcrum and beam -->
    <polygon points="340,108 324,136 356,136" fill="#ffffff" stroke="#44403c" stroke-width="1.4"/>
    <rect x="168" y="98" width="344" height="6" rx="3" fill="#44403c"/>
    <!-- Left pan: delta_good -->
    <line x1="180" y1="104" x2="180" y2="142" stroke="#78716c" stroke-width="1.3"/>
    <rect x="120" y="142" width="120" height="58" rx="8" fill="#f0f9f1" stroke="#d97706" stroke-width="1.4"/>
    <text x="180" y="166" text-anchor="middle" font-size="15" fill="#92400e" font-weight="bold">Δgood</text>
    <text x="180" y="188" text-anchor="middle" font-size="12" fill="#92400e">Endorsement rises ↑</text>
    <!-- Right pan: delta_bad -->
    <line x1="500" y1="104" x2="500" y2="142" stroke="#78716c" stroke-width="1.3"/>
    <rect x="440" y="142" width="120" height="58" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="500" y="166" text-anchor="middle" font-size="15" fill="#44403c" font-weight="bold">Δbad</text>
    <text x="500" y="188" text-anchor="middle" font-size="12" fill="#78716c">Endorsement sinks ↓</text>
    <!-- Center and bottom notes -->
    <text x="340" y="176" text-anchor="middle" font-size="14" fill="#44403c">margin = Δgood − Δbad</text>
    <text x="340" y="232" text-anchor="middle" font-size="13" fill="#92400e" font-weight="bold">Training goal: press the scale toward the left</text>
    <text x="340" y="258" text-anchor="middle" font-size="12" fill="#78716c">loss = −log σ(margin): the resolute tilt drives loss toward 0</text>
    <text x="340" y="284" text-anchor="middle" font-size="12" fill="#78716c">Both Δs are measured against ref (the frozen pre-training copy) — no grading your own homework</text>
  </g>
</svg>
</div>
</div>

Tally the investment: one formula, about twenty lines of loss code, 300 pairs of data, 200 steps, 88 seconds. <span class="u-sketch"><strong>The barrier isn't the math, isn't the compute — it's designing rejected right</strong></span>, which is why the ink spent on data design above outweighs the training loop itself.

The cost was three engineering pits — all three stepped in by the AI itself, discovered by it, fixed by it. The nastiest: at training step two, an error says "the quantized layer doesn't support backpropagation". The AI chased the quantized layer first and found nothing, then doubled back to the unfreeze operation from two steps earlier — the unfreeze was recursive, and it had unfrozen the quantized base wrapped inside the patch along with everything else. <span class="u-sketch"><strong>The base raised the error; the unfreeze caused it</strong></span> — the error message points at A while the root cause lives in B; this is what that looks like. The fix was one line: after unfreezing, re-freeze the inner layers. The other two pits follow the same script: the framework has no ready-made log-softmax, so it assembled one from "logits minus log-sum-exp"; saving the adapter swept in layers that shouldn't ship, the loader flatly rejected the file, and it filtered down to LoRA-prefixed weights only before the loader relented. Three pits, roughly three hours, and the AI closed the loop from stepping in to fixing without me — honestly, I didn't even watch its debugging the whole way; I glanced at progress a couple of times mid-run and interrogated the key turns afterward. But that is precisely the point: <span class="u-sketch"><strong>the AI does the work, the human does the post-mortem, and the understanding yield isn't discounted</strong></span> — the pseudocode and the balance diagram in this post are exactly my post-mortem, translating those three hours of its work into a form humans can read.

300 pairs of data, 200 training steps, 88 seconds to run. The results:

| Metric | Before DPO | After DPO |
|---|---|---|
| Preference accuracy (30-question paired choice) | 53.3% | **96.7%** |
| Preference margin (tilt strength; log scale, no ceiling) | +150 | **+310** |

What does 53% mean? Eyes-closed guessing — before training, facing "official answer vs its own hallucination", the model was a coin flip. After training: 96.7%.

A word on the **<mark>margin</mark>** row. It's the score gap the model assigns to "good answer relative to bad answer" — read it as **the strength of the tilt**: a positive number means it already tilts the right way, and the larger the number, the more resolutely.

Answer the question that necessarily appears on seeing the number: what's the "maximum" for +310? **There is no maximum** — margin is a score gap on a log scale, uncapped in theory at both ends. So don't read it as a "score rate"; read it as three things: **the sign** (positive = tilting right, negative = tilting wrong), **the multiple** (+150 to +310 = twice as resolute), and **whether behavior matches** (the 96.7% accuracy is its proof of follow-through).

The pre-training +150 also leaks an interesting truth: the model already leaned slightly toward the official answers (remember Part 1 — pretraining let it **see** what good and bad look like), but the lean was so weak it worked only intermittently, hence 53%. After training it doubled: **not just choosing right, but choosing twice as decisively as before**. <span class="u-sketch">What DPO does is amplify that faint "this feels right" in the model's heart into a firm "this is the one".</span>

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:680px" viewBox="0 0 680 300" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="DPO preference shift diagram: chosen pushed up, rejected pressed down">
  <rect width="680" height="300" fill="#faf9f6" rx="10"/>
  <defs>
    <marker id="arr3" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="340" y="40" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">DPO: in a brain that can talk, bend answers toward the right one</text>
  <text x="340" y="66" text-anchor="middle" font-size="12" fill="#78716c">Three answers the model can produce to one question</text>
  <g font-family="sans-serif">
    <!-- Candidate one: chosen -->
    <rect x="40" y="90" width="180" height="64" rx="8" fill="#f0f9f1" stroke="#44403c" stroke-width="1.2"/>
    <text x="130" y="114" text-anchor="middle" font-size="13" fill="#44403c" font-weight="bold">The official voice</text>
    <text x="130" y="136" text-anchor="middle" font-size="11" fill="#78716c">Complete and policy-accurate</text>
    <!-- Candidate two -->
    <rect x="250" y="90" width="180" height="64" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="340" y="114" text-anchor="middle" font-size="13" fill="#44403c">The runaround tone</text>
    <text x="340" y="136" text-anchor="middle" font-size="11" fill="#78716c">Polite, zero information</text>
    <!-- Candidate three -->
    <rect x="460" y="90" width="180" height="64" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="550" y="114" text-anchor="middle" font-size="13" fill="#44403c">Hallucinated detail</text>
    <text x="550" y="136" text-anchor="middle" font-size="11" fill="#78716c">Invents policy, straight-faced</text>
    <!-- Bars: pre-training (gray) vs post-training (amber), baselines aligned at y=222 -->
    <line x1="40" y1="222" x2="640" y2="222" stroke="#e7e5e4" stroke-width="1"/>
    <rect x="100" y="192" width="28" height="30" fill="#d6d3cd"/>
    <rect x="132" y="167" width="28" height="55" fill="#fbbf24"/>
    <rect x="310" y="182" width="28" height="40" fill="#d6d3cd"/>
    <rect x="342" y="204" width="28" height="18" fill="#fbbf24"/>
    <rect x="520" y="177" width="28" height="45" fill="#d6d3cd"/>
    <rect x="552" y="207" width="28" height="15" fill="#fbbf24"/>
    <!-- Legend -->
    <rect x="40" y="248" width="12" height="12" fill="#d6d3cd"/>
    <text x="58" y="258" font-size="12" fill="#78716c">Before</text>
    <rect x="120" y="248" width="12" height="12" fill="#fbbf24"/>
    <text x="138" y="258" font-size="12" fill="#78716c">After</text>
    <text x="662" y="258" text-anchor="end" font-size="11" fill="#a8a29e">Bar height ≈ tendency to be picked</text>
  </g>
</svg>
</div>
</div>

A teacher grading essays is the closest analogy: pretraining is having read a mountain of model essays — it has **seen** what good and bad essays look like, but no one ever trained it to "prefer the good"; SFT is practicing penmanship against those model essays; DPO is the teacher laying your two essays side by side and circling the better one. <span class="u-sketch"><strong>Recognizing good ≠ preferring good</strong></span> — only once it's been circled do you know which way to push.

What about KTO? Some readers of Part 1 will ask next: DPO needs paired data, KTO doesn't — isn't that easier? Easier, yes, but it doesn't cure this disease: the whole alignment family (DPO/KTO/ORPO...) shares one precondition — <span class="u-sketch"><strong>the candidate space must contain a signal for "close to correct"</strong></span>; the algorithms differ only in how they exploit that signal. Where the signal exists, any of them works; where it doesn't, swapping in ten changes nothing. This comeback came not from swapping algorithms but from **swapping the base**.

So what did DPO change? Put the before and after answers side by side: the parroting tails are gone, the runaround tone has reined in, answer structure has sharpened — **the manner of speaking improved across the board**. But note: **the details that should be wrong are still wrong** (it still fumbles the cancellation deadline). <span class="u-sketch">DPO isn't responsible for factual precision; facts need another safety net.</span> Which net? That's Part 3's protagonist.

<div class="takeaway">

DPO governs manner of speaking, not factual precision: the comeback came from swapping the base, not the algorithm; the details that should be wrong are still wrong, and facts need retrieval as the safety net.

</div>

## Three Jobs Done, One Question for the Next Post

Recap of this post: build the exam first (30 questions + an AI judge), turning "did it learn" into an auditable number; swap in Qwen3-0.6B and train all three capabilities in one pass — policy (0.43, right direction, not enough precision), de-escalation (510 real exchanges, the flywheel's first turn), guardrails (120 pairs, zero-shot interception) — then wire them into a complete support flow with the orchestration layer; finally hand-write the DPO training loop and push preference accuracy from 53% to 97% — <span class="u-sketch"><strong>the comeback came from swapping the base, not the algorithm</strong></span>.

But the exam also exposed the ceiling: on these 30 questions I gave the same model a retrieval system (RAG, open-book answering) as a control — <span class="hl-data">open-book scored 0.43, closed-book fine-tuning also 0.43</span>, **a tie**. Which camp wins, fine-tuning or retrieval, cannot be settled at the 0.6B size, because neither side reaches the "usable" line. The next post swaps the base to Qwen3-4B, reruns the same exam, and uses a four-row matrix to pull "model scale" and "retrieval quality" fully apart — you'll see a beautiful monotonic curve, and the quantitative answer to the fine-tuning-vs-retrieval debate.

## Sources & Further Reading

<div class="ref-list">

- [ml-explore/mlx](https://github.com/ml-explore/mlx) — the training framework on Apple silicon; all three LoRAs and DPO ran on it
- [QwenLM/Qwen3](https://github.com/QwenLM/Qwen3) — the open-source base swapped in this post (0.6B / 4B, same family)
- Rafael Rafailov et al. — [*Direct Preference Optimization*](https://arxiv.org/abs/2305.18290) (NeurIPS 2023)

</div>

<div class="series-list">

| Part | Topic | In one line |
|---|---|---|
| 1 | [30M concepts layer](/en/blog/hands-on-mle-01/) | What pretraining, SFT and DPO are — plus every wall hit on the way |
| 2 | [0.6B pipeline layer](/en/blog/hands-on-mle-02/) | Three LoRAs + an orchestrator: the full support skill set, trained |
| 3 | [4B judgment layer](/en/blog/hands-on-mle-03/) | Fine-tuning vs retrieval, the final accounting: a product, not a pick |
| Bonus | [Term signposts](/en/blog/hands-on-mle-glossary/) | 14 terms explained in one pass — use it as a manual |
| 4 | [Production layer](/en/blog/hands-on-mle-04/) | Six layers left before production; one health check per layer |
| 5 | [Deep-water layer](/en/blog/hands-on-mle-05/) | A patrol of four deep-water zones; a skeleton with sources attached |

</div>
