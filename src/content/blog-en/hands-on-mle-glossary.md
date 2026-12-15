---
title: "Hands-On MLE: Glossary"
pubDate: 2026-11-30T09:03:00
cover: /covers/blog-hands-on-mle-glossary.jpg
figure: cabinet
tags: [MLE, glossary, LoRA, RAG, hands-on]
summary: "The main posts' terms all made their entrance mid-pitfall. This bonus strings them into one map in three-stop order: every term gets a plain-words explanation, its entrance story, an analogy anchor, and a common misconception — closing with a quick-reference table for the whole series."
seoDescription: "SFT, LoRA, DPO, judge — the three posts' terms as one map in three-stop order: plain words, entrance stories, analogy anchors, common misconceptions."
translatedFrom: /blog/hands-on-mle-glossary/
---

<!-- Opening -->

The three main posts were written with a deliberate device: a term only enters when the story needs it — 30M taught us the word "prior" only after it failed to learn policy knowledge; "margin" gained any real feeling only in the table of DPO's comeback. The price: anyone who just wants to look up "what does that word actually mean" has to dig through three posts.

This bonus fills the gap. Still in three-stop order (concepts → pipeline → judgment), but this time every term gets four things in full: **one plain-words line, its entrance story across the three parts, a memorable analogy, and a common misconception**. Use it as a review map, or as a quick-reference manual.

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 260" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="Three-stop route map: 30M concepts layer, 0.6B pipeline layer, 4B judgment layer">
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <defs>
    <marker id="gm1" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#d97706"/>
    </marker>
  </defs>
  <!-- Stop one -->
  <rect x="40" y="50" width="180" height="150" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="130" y="78" font-size="15" font-weight="600" fill="#44403c" text-anchor="middle">Stop One · 30M</text>
  <text x="130" y="98" font-size="11" fill="#d97706" text-anchor="middle">Concepts layer: what gets trained</text>
  <text x="130" y="122" font-size="11" fill="#78716c" text-anchor="middle">pretraining / priors / SFT</text>
  <text x="130" y="140" font-size="11" fill="#78716c" text-anchor="middle">LoRA / DPO / margin</text>
  <text x="130" y="172" font-size="11" fill="#a8a29e" text-anchor="middle">Training a talking model from zero</text>
  <!-- Stop two -->
  <rect x="270" y="50" width="180" height="150" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="360" y="78" font-size="15" font-weight="600" fill="#44403c" text-anchor="middle">Stop Two · 0.6B</text>
  <text x="360" y="98" font-size="11" fill="#d97706" text-anchor="middle">Pipeline layer: the supporting engineering</text>
  <text x="360" y="122" font-size="11" fill="#78716c" text-anchor="middle">judge / flat / ICA</text>
  <text x="360" y="140" font-size="11" fill="#78716c" text-anchor="middle">orchestrator / fuse / quantization</text>
  <text x="360" y="172" font-size="11" fill="#a8a29e" text-anchor="middle">Evals first; multiple LoRAs in concert</text>
  <!-- Stop three -->
  <rect x="500" y="50" width="180" height="150" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="590" y="78" font-size="15" font-weight="600" fill="#92400e" text-anchor="middle">Stop Three · 4B</text>
  <text x="590" y="98" font-size="11" fill="#d97706" text-anchor="middle">Judgment layer: how to compare</text>
  <text x="590" y="122" font-size="11" fill="#78716c" text-anchor="middle">RAG / BM25 / embedding</text>
  <text x="590" y="140" font-size="11" fill="#78716c" text-anchor="middle">FAISS / RRF / hybrid</text>
  <text x="590" y="172" font-size="11" fill="#a8a29e" text-anchor="middle">Split the variables; one matrix settles it</text>
  <!-- Connecting arrows -->
  <line x1="220" y1="125" x2="262" y2="125" stroke="#d97706" stroke-width="2" marker-end="url(#gm1)"/>
  <line x1="450" y1="125" x2="492" y2="125" stroke="#d97706" stroke-width="2" marker-end="url(#gm1)"/>
  <!-- Bottom note -->
  <text x="360" y="232" font-size="12" fill="#78716c" text-anchor="middle">The model grows up; the question changes layers: concepts → pipeline → judgment</text>
</svg>
</div>

## Stop One: The World of 30M — the Concepts Layer

The terms at this stop answer "what exactly gets trained when you train a model."

### Pretraining and priors: the out-of-the-box brain
<div class="term-card">

**In plain words**: <mark>Pretraining</mark> is feeding the model mountains of text to practice "guess the next sentence"; the common-sense ground left in its head afterwards is called the <mark>prior</mark>.

**The entrance story**: Part 1's 30M model couldn't memorize a single piece of policy knowledge — not because the training fell short, but because it had no prior at all: it didn't know what "city" or "refund" even referred to, so fine-tuning had nothing to work from. That failure set the whole swap-to-a-bigger-model path in motion.

**The analogy**: A prior is "every book you've ever read". Someone who has read ten thousand books learns new things fast, because new knowledge can hang on the knowledge web they already have; a blank page pays full price for everything it learns.

**The common misconception**: Thinking "training = learning knowledge". Pretraining supplies language ability and conceptual ground; the domain knowledge specifically comes from the two steps after it.

</div>

### SFT: retake the whole class, or just patch up your notes
<div class="term-card">

**In plain words**: <mark>SFT</mark> (supervised fine-tuning) keeps training the model on "question + reference answer" data, teaching it how a specific task's answers should look.

**The entrance story**: Part 2 ran SFT on 5,349 policy QA pairs, and the 0.6B model learned to answer cancellation questions in the official voice — with the prior in place, SFT can hang the knowledge on.

**The analogy**: The SFT course can be **retaken with the whole class** (full fine-tuning, every weight moves), or you can **just patch up your notes** (LoRA, only a small newly-opened block of parameters moves).

**The common misconception**: Treating SFT and LoRA as things on the same level. They actually live on two different dimensions — SFT is a "training stage" (task training after pretraining, before alignment), LoRA is an "implementation method" (how many parameters move). SFT can be done with full parameters (both our 30M and 4B did), or with LoRA; same for alignment. Stage axis × method axis — orthogonal.

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="Stages and methods are orthogonal: vertical axis SFT and alignment, horizontal axis full-parameter and LoRA, four cells holding our four experiments">
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <!-- Axis labels -->
  <text x="90" y="40" font-size="13" font-weight="600" fill="#44403c">Stage (what gets practiced)</text>
  <text x="360" y="284" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">Method (how many parameters move)</text>
  <!-- Column labels -->
  <text x="240" y="64" font-size="12" fill="#78716c" text-anchor="middle">Full fine-tuning</text>
  <text x="480" y="64" font-size="12" fill="#78716c" text-anchor="middle">LoRA</text>
  <!-- Row labels -->
  <text x="130" y="112" font-size="12" fill="#78716c" text-anchor="middle">SFT</text>
  <text x="108" y="212" font-size="12" fill="#78716c" text-anchor="middle">Alignment (DPO)</text>
  <!-- The four cells -->
  <rect x="160" y="76" width="220" height="86" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="270" y="104" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">30M full-parameter SFT</text>
  <text x="270" y="126" font-size="11" fill="#78716c" text-anchor="middle">Small model, no foundation worth preserving; everything moves</text>
  <text x="270" y="146" font-size="11" fill="#a8a29e" text-anchor="middle">Part 1 · the foil of three straight losses</text>
  <rect x="400" y="76" width="220" height="86" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="510" y="104" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">4B policy LoRA</text>
  <text x="510" y="126" font-size="11" fill="#78716c" text-anchor="middle">Anti-forgetting + notes attached on demand</text>
  <text x="510" y="146" font-size="11" fill="#a8a29e" text-anchor="middle">Part 3 · starting at 0.63</text>
  <rect x="160" y="176" width="220" height="86" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1.5" stroke-dasharray="4,3"/>
  <text x="270" y="204" font-size="13" font-weight="600" fill="#a8a29e" text-anchor="middle">30M full-parameter DPO</text>
  <text x="270" y="226" font-size="11" fill="#a8a29e" text-anchor="middle">All three learning rates dead (the specimen)</text>
  <text x="270" y="246" font-size="11" fill="#d6d3cd" text-anchor="middle">Part 1 · failure kept on record</text>
  <rect x="400" y="176" width="220" height="86" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="510" y="204" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">4B LoRA DPO</text>
  <text x="510" y="226" font-size="11" fill="#92400e" text-anchor="middle">90% → 100%, chewing the last tough bite</text>
  <text x="510" y="246" font-size="11" fill="#d97706" text-anchor="middle">Part 3 · comeback re-verified</text>
</svg>
</div>

### LoRA, rank, adapter: the capacity of one sticky note
<div class="term-card">

**In plain words**: <mark>LoRA</mark> freezes the original model and opens only a small block of low-rank matrices alongside it to train — the original weights are "the book", and what gets written on the sticky note is this book's "supplementary notes".

**The entrance story**: Part 3's flat dashed line, pinned at 0.6 the whole way, is exactly the capacity ceiling of the rank-8 note: swap the base up to 4B and it still can't punch through — the note is only so big, and full is full.

**The analogy**: <mark>rank</mark> (the rank) is the sticky note's width — rank 8 is a narrow note, rank 64 is a wide one, and full fine-tuning is reprinting the entire book. The small file training produces (the <mark>adapter</mark>, a few MB to a few dozen MB) is the note itself — plug it in, pull it out, anytime.

**The common misconception**: Thinking LoRA moves "part of the original weights". What it opens is a side path of new parameters; the original weights don't change by a single byte — which is exactly why it can be attached on demand and removed at will.

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="The LoRA side path: a question splits into two routes — the main road through the frozen original weights, the side road through LoRA A, the narrow rank channel, LoRA B — and the two add up to the answer">
  <defs>
    <marker id="gm7" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#a8a29e"/></marker>
    <marker id="gm7a" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#d97706"/></marker>
  </defs>
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <path d="M 108 150 L 130 150" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm7)"/>
  <path d="M 130 150 L 130 95 L 180 95" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm7)"/>
  <path d="M 130 150 L 130 220 L 180 220" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm7a)"/>
  <path d="M 270 220 L 330 220" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm7a)"/>
  <path d="M 420 95 L 470 95 L 470 134" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm7)"/>
  <path d="M 420 220 L 470 220 L 470 166" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm7a)"/>
  <path d="M 486 150 L 520 150" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm7)"/>
  <rect x="28" y="126" width="80" height="48" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="68" y="155" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">Question in</text>
  <rect x="180" y="55" width="240" height="80" rx="8" fill="#f5f5f4" stroke="#44403c" stroke-width="2"/>
  <text x="300" y="88" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">Original weights W (the whole book)</text>
  <text x="300" y="112" font-size="11" fill="#78716c" text-anchor="middle">Frozen: not one byte moves</text>
  <rect x="180" y="190" width="90" height="60" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="225" y="216" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">LoRA A</text>
  <text x="225" y="236" font-size="11" fill="#92400e" text-anchor="middle">Top half of the note</text>
  <rect x="330" y="190" width="90" height="60" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="375" y="216" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">LoRA B</text>
  <text x="375" y="236" font-size="11" fill="#92400e" text-anchor="middle">Bottom half of the note</text>
  <text x="300" y="206" font-size="11" font-weight="600" fill="#d97706" text-anchor="middle">rank</text>
  <circle cx="470" cy="150" r="16" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="470" y="156" font-size="16" font-weight="600" fill="#44403c" text-anchor="middle">+</text>
  <rect x="520" y="126" width="160" height="48" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="600" y="155" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">Answer out</text>
  <text x="360" y="282" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">Training learns only the few words on the note (rank = the width of the narrow channel in the middle); the original book doesn't change a word — attaching or removing is just pulling out the note</text>
</svg>
</div>

### Alignment and DPO: training the tilt until it delivers
<div class="term-card">

**In plain words**: <mark>Alignment</mark> is making the model's behavior "lean toward" the kind of answers humans endorse — pretraining lets it see good and bad; alignment makes it prefer the good. <mark>DPO</mark> (Direct Preference Optimization) is the common alignment method: show the model pairs of good and bad answers so it learns to "endorse the good one more".

**The entrance story**: The key design behind Part 2's DPO comeback (53%→97%) was <mark>rejected</mark> — the bad answers weren't gibberish, but **plausible-looking, wrong answers** brewed from "our own de-escalation LoRA + hallucinations". It was also the root cause of all three defeats on 30M: rejected quality was too poor, and the model could learn no preference signal from it. When Part 3 re-verified on 4B, the pattern surfaced: the stronger the base, the higher the preference baseline (starting at 53% → 90%), and DPO only needs to chew through the last stretch of gristle.

**The analogy**: DPO is "a class in taste" — not teaching new knowledge, but sharpening the student's taste for "which of these two answers is better". margin (the strength of the tilt) is that taste's measuring stick.

**The common misconception**: Thinking alignment repeats SFT. SFT teaches "what the standard answer looks like"; alignment teaches "of two answers that both sound fine, which one hits the mark" — one governs the shape of knowledge, the other the manner of speaking. The division of labor is why, after 4B's DPO polished the manner of speaking, factual precision still leaned on retrieval as the safety net.

**Widening the view: DPO's successors**. After DPO arrived in 2023, the community grew a whole "XPO family" of variants, each patching one of DPO's shortboards — hear the name, don't panic; just remember which shortboard it patches:

- **KTO**: doesn't require paired data; a single "good answer / bad answer" trains — patches "paired data is expensive and hard to accumulate".
- **SimPO**: cuts the reference model out entirely — patches "training loads two models at once, memory doubles".
- **ORPO**: merges SFT and alignment into one step — patches "two-stage training is slow".
- **GRPO**: ranks answers within a group; the reward comes from "programmatically verifiable right and wrong" rather than human labels — DeepSeek-R1's reasoning ability was trained with it; patches "preferences labeled by humans who can't keep up".

Memory hook: DPO is "grading two answers against each other"; the successors each subtract on **data** (KTO), **gear** (SimPO), **pipeline** (ORPO), or **reward source** (GRPO). Our three posts used DPO only — for running experiments on consumer hardware, it's the one with the fullest docs and the simplest implementation.

</div>

### margin: the strength of the tilt
<div class="term-card">

**In plain words**: The endorsement gap in how much "the good answer beats the bad one", before and after DPO training. **A log scale with no ceiling** — read it three ways: the sign (positive = tilting toward the good answer), the multiple (doubled = twice as resolute), and behavioral alignment (did preference accuracy rise with it).

**The entrance story**: During Part 2's review I was asked "what do +150 and +310 mean, and what's the maximum" — the answer is there is no maximum, just as "magnitude 7 on the Richter scale" has no cap; the multiple is what carries meaning. In Part 3's comparison table (<span class="hl-data">0.6B: +150 → +310; 4B: +232.6 → +422.7</span>), even 4B's starting point sits nearly twice as high — a strong base ships with a high taste baseline.

**The analogy**: The strength of the tilt. The bigger the <mark>margin</mark>, the more resolutely the model "picks a side" between good and bad.

**The common misconception**: Reading it as a percentage score. "margin +310 — out of what maximum?" — doesn't hold; it's an uncapped log scale, so read the trend and the multiples, not the absolute value.

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 260" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="The margin balance: before training the beam leans slightly toward the good answer (+150); after DPO training the tilt clearly deepens (+310); on a log scale, doubling equals twice as resolute">
  <defs>
    <marker id="gm8" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#d97706"/></marker>
  </defs>
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <text x="210" y="56" font-size="13" font-weight="600" fill="#78716c" text-anchor="middle">Before training · margin +150</text>
  <line x1="210" y1="110" x2="210" y2="160" stroke="#44403c" stroke-width="2"/>
  <line x1="160" y1="160" x2="260" y2="160" stroke="#44403c" stroke-width="3"/>
  <g transform="rotate(-8 210 110)">
    <line x1="120" y1="110" x2="300" y2="110" stroke="#44403c" stroke-width="2.5"/>
    <line x1="120" y1="110" x2="120" y2="122" stroke="#78716c" stroke-width="1.5"/>
    <line x1="300" y1="110" x2="300" y2="122" stroke="#78716c" stroke-width="1.5"/>
    <circle cx="120" cy="130" r="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
    <circle cx="300" cy="130" r="10" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  </g>
  <text x="100" y="190" font-size="11" font-weight="600" fill="#92400e" text-anchor="middle">Good answer</text>
  <text x="300" y="158" font-size="11" fill="#78716c" text-anchor="middle">Bad answer</text>
  <text x="210" y="185" font-size="11" fill="#a8a29e" text-anchor="middle">A slight tilt</text>
  <path d="M 330 120 L 400 120" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm8)"/>
  <text x="365" y="108" font-size="11" font-weight="600" fill="#d97706" text-anchor="middle">DPO training</text>
  <text x="510" y="56" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">After training · margin +310</text>
  <line x1="510" y1="110" x2="510" y2="160" stroke="#44403c" stroke-width="2"/>
  <line x1="460" y1="160" x2="560" y2="160" stroke="#44403c" stroke-width="3"/>
  <g transform="rotate(-20 510 110)">
    <line x1="420" y1="110" x2="600" y2="110" stroke="#44403c" stroke-width="2.5"/>
    <line x1="420" y1="110" x2="420" y2="122" stroke="#78716c" stroke-width="1.5"/>
    <line x1="600" y1="110" x2="600" y2="122" stroke="#78716c" stroke-width="1.5"/>
    <circle cx="420" cy="130" r="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
    <circle cx="600" cy="130" r="10" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  </g>
  <text x="400" y="190" font-size="11" font-weight="600" fill="#92400e" text-anchor="middle">Good answer</text>
  <text x="600" y="158" font-size="11" fill="#78716c" text-anchor="middle">Bad answer</text>
  <text x="510" y="196" font-size="11" font-weight="600" fill="#92400e" text-anchor="middle">A resolute tilt</text>
  <text x="360" y="238" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">A log scale with no ceiling: +310 ≈ 2×+150 — read the sign, read the multiple, don't look for a "maximum"</text>
</svg>
</div>

<div class="takeaway">

The concepts layer's four knobs each govern one thing: pretraining supplies the priors, SFT teaches obedience, LoRA controls capacity, DPO adjusts the tilt — know your knobs before debating how to turn them.

</div>

## Stop Two: The 0.6B Pipeline — the Pipeline Layer

The terms at this stop answer "what supporting engineering is needed beyond training."

### judge: the AI grader
<div class="term-card">

**In plain words**: Use a strong-enough large model (here, deepseek) to score the model under test against a fixed standard, on three bands, 0/1/2 — 0 = answering the wrong question or fabricating, 1 = right direction but missing details, 2 = fully correct.

**The entrance story**: Part 2 built the exam before training the model — the first step of <mark>evals first</mark> was standing the <mark>judge</mark> up. Its reliability got a dedicated verification in Part 3: the same set of answers judged independently in two rounds, 0.60 and 0.60, to the digit. Every number in the five experiment groups that follow came out of its hand.

**The analogy**: Hire a teacher who grades against the answer key. A human examiner tires and drifts; an AI grader's standard is constant, always on call, and the same paper can be retaken.

**The common misconception**: Thinking the judge's scoring is subjective. The scoring standard is written into the prompt, hard and fast; the judge is only the executor — reliability is verified by "same paper, retaken, identical to the digit", not by feel.

</div>

### flat and ICA: two ways to feed knowledge to a model
<div class="term-card">

**In plain words**: <mark>flat</mark> = flattening the knowledge base into "one question, one answer" pairs and training on them directly (closed-book memorization); <mark>ICA</mark> = organizing the knowledge into action guidance with conditional branches and training on that (a branching operations manual, followed case by case).

**The entrance story**: In Part 2's controlled experiment flat beat ICA overall — which proves in reverse why the Airbnb paper put ICA in the retrieval layer rather than the training layer: long conditional branches stuffed into weights are less efficient than leaving them in retrieval documents, fetched on demand.

**The analogy**: flat is like memorizing the text; ICA is like memorizing a flowchart. Flowcharts suit look-it-up-when-needed (RAG's shape); texts suit memorizing (SFT's shape) — the wrong feeding method halves the payoff.

**The common misconception**: Thinking "more structured data = better training data". Our measurements said the opposite: structured guidance suits retrieval; flattened QA suits training — a dataset's shape should match how it gets consumed.

</div>

### The orchestrator: routing at the front desk, attaching on demand
<div class="term-card">

**In plain words**: A rule-based routing layer: first decide which class a user's question belongs to (policy / de-escalation / out-of-bounds interception), then attach the matching LoRA adapter to the model to answer.

**The entrance story**: In Part 2's <mark>orchestrator</mark> demo, policy questions, de-escalation requests, and out-of-bounds requests each landed where they belonged — all three routes hit correctly. It is the glue layer of "many small LoRAs working together".

**The analogy**: A hospital triage desk — triage first, then transfer you to the specialist (adapter) for your department.

**The common misconception**: Thinking you need one "universal large model" to do everything. The division-of-labor-plus-routing combo runs fine on small models, and each adapter can iterate and roll back independently.

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="The orchestrator: a rule router sorts by question type and routes requests to the policy, de-escalation, and guardrail LoRA notes, attached on demand">
  <defs>
    <marker id="gm4" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#d97706"/></marker>
  </defs>
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <path d="M 360 52 L 360 80" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm4)"/>
  <path d="M 300 132 L 300 160 L 130 160 L 130 196" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm4)"/>
  <path d="M 360 132 L 360 196" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm4)"/>
  <path d="M 420 132 L 420 160 L 590 160 L 590 196" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm4)"/>
  <rect x="300" y="16" width="120" height="36" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="360" y="39" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">User question</text>
  <rect x="270" y="80" width="180" height="52" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="360" y="101" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">Rule router</text>
  <text x="360" y="120" font-size="11" fill="#92400e" text-anchor="middle">Sorts the question by class</text>
  <text x="372" y="172" font-size="11" font-weight="600" fill="#d97706">attached on demand</text>
  <rect x="40" y="196" width="180" height="64" rx="8" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  <text x="130" y="222" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">Policy LoRA</text>
  <text x="130" y="244" font-size="11" fill="#a8a29e" text-anchor="middle">"What if I can't return it?"</text>
  <rect x="270" y="196" width="180" height="64" rx="8" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  <text x="360" y="222" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">De-escalation LoRA</text>
  <text x="360" y="244" font-size="11" fill="#a8a29e" text-anchor="middle">"What on earth are you people doing?"</text>
  <rect x="500" y="196" width="180" height="64" rx="8" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  <text x="590" y="222" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">Guardrail LoRA</text>
  <text x="590" y="244" font-size="11" fill="#a8a29e" text-anchor="middle">"Add you on WeChat to chat?"</text>
  <text x="360" y="282" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">The front desk sorts; the back office attaches on demand — small models run on division of labor, not on one universal large model</text>
</svg>
</div>

### fuse and quantization: copy the note into the book, pack the book into your bag
<div class="term-card">

**In plain words**: <mark>fuse</mark> (merging) = merging the trained LoRA note back into the original model, producing one standalone complete model; <mark>quantization</mark> = compressing the model's weights down to lower numerical precision (say 4-bit), trading for a smaller memory footprint.

**The entrance story**: Part 2's DPO pipeline connected through fuse — the adapter from SFT got fused into the base model first, and DPO ran on top of it. Part 3's 4B ran the whole way on the <span class="hl-data">4-bit quantized version (2.26GB)</span>, which MacBook unified memory handles directly.

**The analogy**: fuse is transcribing the note's contents into the book (no more carrying the note around afterwards); quantization is pressing a hardcover into a pocket edition — portable, but the print is slightly blurry (precision traded for size).

**The common misconception**: Thinking the quantized model "gets much dumber". 4-bit's damage to small models is manageable in practice — our entire 4B experimental line ran on the quantized model, and the comeback came anyway.

</div>

<div class="takeaway">

The pipeline layer is all supporting engineering: evals first, the guardrail small and sharp, orchestration attaching on demand — training is only one segment of the pipeline.

</div>

## Stop Three: 4B's Matrix — the Judgment Layer

The terms at this stop answer "how to compare two routes scientifically."

### RAG and flat: the open-book exam and the closed-book exam
<div class="term-card">

**In plain words**: <mark>RAG</mark> (retrieval-augmented generation) = before answering, retrieve relevant documents from the knowledge base and stuff them into the prompt to "answer from them" (open-book); <mark>flat</mark> = the knowledge is already trained into the weights, answer directly (closed-book).

**The entrance story**: The main-line duel running through all three posts. Part 2 ended in a tie and planted the hook; Part 3 pried the truth apart: the tie was an illusion of offsetting wins and losses; once retrieval quality rose, RAG led all the way to 1.27. The conclusion isn't "who won" but <strong><mark>a product</mark></strong> — model capability sets the closed-book starting point; retrieval quality sets the open-book slope.

**The analogy**: An open-book exam's score = the speed of finding the book × the ability to read it. Slow at finding, and the best brain goes to waste; fast at finding, and it goes to waste if you can't read.

**The common misconception**: Treating "fine-tuning vs retrieval" as either/or. They manage different links in the answer-quality chain, and production systems almost always run both — fine-tuning manages language ability and task format; retrieval manages the freshness and accuracy of facts.

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="Two routes to the same question: closed-book flat answers straight from weight memory; open-book RAG goes through the retriever, the knowledge base, and into the prompt to answer from it">
  <defs>
    <marker id="gm3" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#a8a29e"/></marker>
    <marker id="gm3a" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#d97706"/></marker>
  </defs>
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <!-- Arrows (drawn first, tucked behind the boxes) -->
  <path d="M 136 150 L 176 150 L 176 82 L 210 82" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm3)"/>
  <path d="M 176 150 L 176 210 L 210 210" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm3a)"/>
  <path d="M 380 82 L 470 82" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm3)"/>
  <path d="M 340 210 L 368 210" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm3a)"/>
  <path d="M 498 210 L 526 210" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm3a)"/>
  <!-- The question's start -->
  <rect x="16" y="122" width="120" height="56" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="76" y="156" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">The same question</text>
  <!-- The closed-book route -->
  <text x="210" y="42" font-size="12" font-weight="600" fill="#78716c">Closed-book · flat</text>
  <rect x="210" y="52" width="170" height="60" rx="8" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  <text x="295" y="77" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">Memory in the weights</text>
  <text x="295" y="97" font-size="11" fill="#a8a29e" text-anchor="middle">Generalization holds; details get invented</text>
  <rect x="470" y="52" width="150" height="60" rx="8" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  <text x="545" y="77" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">Answer directly</text>
  <text x="545" y="97" font-size="11" fill="#a8a29e" text-anchor="middle">The answer is all factory foundation</text>
  <!-- The open-book route -->
  <text x="210" y="170" font-size="12" font-weight="600" fill="#92400e">Open-book · RAG</text>
  <rect x="210" y="180" width="130" height="60" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="275" y="205" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">Retriever: finding the book</text>
  <text x="275" y="225" font-size="11" fill="#92400e" text-anchor="middle">BM25 / embedding / hybrid</text>
  <rect x="368" y="180" width="130" height="60" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="433" y="205" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">Knowledge base, 977 documents</text>
  <text x="433" y="225" font-size="11" fill="#92400e" text-anchor="middle">The open-book "textbook"</text>
  <rect x="526" y="180" width="170" height="60" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="611" y="205" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">Into the prompt, answer from it</text>
  <text x="611" y="225" font-size="11" fill="#92400e" text-anchor="middle">A retrieval hit is a full score</text>
  <!-- Bottom note -->
  <text x="360" y="278" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">Open-book score = speed of finding the book × ability to read it — Part 3's four-row matrix moves each factor separately</text>
</svg>
</div>

### BM25 and top-k: literal matching, and the admission ticket
<div class="term-card">

**In plain words**: <mark>BM25</mark> = the classic keyword-matching algorithm, scoring and ranking documents by "literal overlap"; top-k = taking the top k ranked documents each query and feeding them to the model; <mark>hit rate</mark> = the share of retrieval results that actually contain the answer document.

**The entrance story**: Part 3's first retrieval-quality cell was "BM25 top2 → top4" — pure window widening, <span class="hl-data">hit rate 30%→47%</span>, and the tie broke at once. BM25's shortboard also showed itself at this stop: the question asks "how do I calm a child throwing a tantrum", the library says "handling emotional behavior from child travelers" — zero letterform overlap and it goes blind.

**The analogy**: BM25 is a librarian who only reads titles — give it a book title and it never misses; describe the plot and it's lost. top-k is "a budget of a few books".

**The common misconception**: Thinking imperfect retrieval results are useless. top-k is a probability game — the wider the window, the wider the coverage, but also the more noise, which is why the later cells and fusion exist.

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 320" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="Hit rate and RAG score moving together: BM25 top2 30%, BM25 top4 47%, embedding top4 73%, hybrid top4 83%; the RAG score climbs from 0.63 to 1.27 in step">
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <text x="90" y="28" font-size="12" font-weight="600" fill="#d97706">Hit rate</text>
  <text x="640" y="28" font-size="12" font-weight="600" fill="#44403c" text-anchor="end">RAG score</text>
  <line x1="90" y1="40" x2="90" y2="250" stroke="#d6d3cd" stroke-width="1"/>
  <line x1="640" y1="40" x2="640" y2="250" stroke="#d6d3cd" stroke-width="1"/>
  <line x1="90" y1="250" x2="640" y2="250" stroke="#a8a29e" stroke-width="1.5"/>
  <text x="82" y="254" font-size="10" fill="#a8a29e" text-anchor="end">0%</text>
  <text x="82" y="149" font-size="10" fill="#a8a29e" text-anchor="end">50%</text>
  <text x="82" y="44" font-size="10" fill="#a8a29e" text-anchor="end">100%</text>
  <text x="648" y="254" font-size="10" fill="#a8a29e">0</text>
  <text x="648" y="149" font-size="10" fill="#a8a29e">0.65</text>
  <text x="648" y="44" font-size="10" fill="#a8a29e">1.3</text>
  <rect x="130" y="187" width="70" height="63" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <rect x="260" y="151" width="70" height="99" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <rect x="390" y="97" width="70" height="153" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <rect x="520" y="76" width="70" height="174" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="165" y="177" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">30%</text>
  <text x="295" y="141" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">47%</text>
  <text x="425" y="87" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">73%</text>
  <text x="555" y="66" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">83%</text>
  <polyline points="165,148 295,110 425,72 555,45" fill="none" stroke="#44403c" stroke-width="2"/>
  <circle cx="165" cy="148" r="4" fill="#44403c"/>
  <circle cx="295" cy="110" r="4" fill="#44403c"/>
  <circle cx="425" cy="72" r="4" fill="#44403c"/>
  <circle cx="555" cy="45" r="4" fill="#44403c"/>
  <text x="165" y="136" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">0.63</text>
  <text x="295" y="98" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">0.87</text>
  <text x="425" y="60" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">1.10</text>
  <text x="578" y="58" font-size="11" font-weight="600" fill="#44403c">1.27</text>
  <text x="165" y="230" font-size="11" fill="#92400e" text-anchor="middle">RAG 0.63</text>
  <text x="295" y="230" font-size="11" fill="#92400e" text-anchor="middle">RAG 0.87</text>
  <text x="425" y="230" font-size="11" fill="#92400e" text-anchor="middle">RAG 1.10</text>
  <text x="555" y="230" font-size="11" fill="#92400e" text-anchor="middle">RAG 1.27</text>
  <text x="165" y="270" font-size="12" font-weight="600" fill="#78716c" text-anchor="middle">BM25 top2</text>
  <text x="295" y="270" font-size="12" font-weight="600" fill="#78716c" text-anchor="middle">BM25 top4</text>
  <text x="425" y="270" font-size="12" font-weight="600" fill="#78716c" text-anchor="middle">embedding top4</text>
  <text x="555" y="270" font-size="12" font-weight="600" fill="#78716c" text-anchor="middle">hybrid top4</text>
  <text x="165" y="288" font-size="11" fill="#a8a29e" text-anchor="middle">9 of 30 questions hit</text>
  <text x="295" y="288" font-size="11" fill="#a8a29e" text-anchor="middle">14 hit</text>
  <text x="425" y="288" font-size="11" fill="#a8a29e" text-anchor="middle">22 hit</text>
  <text x="555" y="288" font-size="11" fill="#a8a29e" text-anchor="middle">25 hit</text>
  <text x="360" y="312" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">The more precise the retrieval, the higher the open-book score: bars and line climb in step; closed-book flat holds constant at 0.60, pinned at the rank-8 capacity ceiling</text>
</svg>
</div>

### embedding and bge-small-zh: the translator
<div class="term-card">

**In plain words**: An <mark>embedding</mark> model translates a passage of text into a semantic vector (a string of numeric coordinates); the closer the meanings, the closer the coordinates — and retrieval becomes "find the documents with the nearest coordinates". bge-small-zh is BAAI's Chinese embedding model; we used its <span class="hl-data">95MB ONNX mini version</span>.

**The entrance story**: The protagonist of Part 3's second retrieval cell — swap it in and the hit rate jumped 47%→73%, because "a kid throwing a tantrum" and "handling emotional behavior from child travelers" really do sit close in coordinate space: it sees the layer of relationship BM25 cannot.

**The analogy**: The surveyor — pinning GPS coordinates on every shop's location. It only translates; it doesn't search.

**The common misconception**: Thinking running embeddings requires the full PyTorch stack. Measured reality: ONNX + onnxruntime with zero torch dependencies; the model is as small as 95MB and runs on CPU alone.

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="The embedding translator: the question gets translated by bge into a string of coordinates and lands in semantic space; documents with close meanings have close coordinates, and retrieval is finding the nearest neighbors">
  <defs>
    <marker id="gm5" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#d97706"/></marker>
    <marker id="gm5b" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#a8a29e"/></marker>
  </defs>
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <path d="M 113 80 L 113 114" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm5b)"/>
  <path d="M 113 162 L 113 196" fill="none" stroke="#a8a29e" stroke-width="1.5" marker-end="url(#gm5b)"/>
  <path d="M 198 216 L 240 216" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm5)"/>
  <rect x="28" y="36" width="170" height="44" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="113" y="63" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">"How is the baggage allowance calculated?"</text>
  <rect x="28" y="114" width="170" height="48" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="113" y="134" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">Translator bge</text>
  <text x="113" y="152" font-size="11" fill="#92400e" text-anchor="middle">text → coordinates</text>
  <rect x="28" y="196" width="170" height="40" rx="8" fill="#ffffff" stroke="#a8a29e" stroke-width="1.5"/>
  <text x="113" y="221" font-size="12" fill="#78716c" text-anchor="middle">[0.12, -0.98, …]</text>
  <rect x="240" y="24" width="452" height="208" rx="10" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="256" y="46" font-size="12" font-weight="600" fill="#78716c">Semantic coordinate space (sketch)</text>
  <ellipse cx="470" cy="142" rx="120" ry="70" fill="none" stroke="#d97706" stroke-width="1.5" stroke-dasharray="4,3" opacity="0.55"/>
  <text x="470" y="64" font-size="11" font-weight="600" fill="#92400e" text-anchor="middle">Nearest neighbors = retrieval's candidates</text>
  <circle cx="543" cy="108" r="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="543" y="96" font-size="11" fill="#92400e" text-anchor="middle">checked-baggage fees</text>
  <circle cx="492" cy="186" r="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="492" y="203" font-size="11" fill="#92400e" text-anchor="middle">how overweight fees work</text>
  <circle cx="420" cy="142" r="6" fill="#d97706"/>
  <text x="420" y="163" font-size="11" font-weight="600" fill="#92400e" text-anchor="middle">baggage allowance</text>
  <circle cx="315" cy="196" r="6" fill="#a8a29e"/>
  <text x="315" y="213" font-size="11" fill="#78716c" text-anchor="middle">refund policy</text>
  <circle cx="635" cy="208" r="6" fill="#a8a29e"/>
  <text x="635" y="225" font-size="11" fill="#78716c" text-anchor="middle">how to braise pork belly</text>
  <text x="360" y="272" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">The closer the meaning, the closer the coordinates — retrieval is finding the few documents nearest to the question in this space</text>
</svg>
</div>

### FAISS and vector databases: the lookup accelerator (not a model)
<div class="term-card">

**In plain words**: <mark>FAISS</mark> is Meta's vector-retrieval library — build an index over a pile of vectors and find nearest neighbors at instant speed among oceans of coordinates. It sits downstream of the embedding model: bge handles translating, FAISS handles searching.

**The entrance story**: In Part 3 its screen time was "didn't appear" — 977 documents are just a small 977×512 matrix; one numpy matrix multiplication computes the exact answer across the whole library in milliseconds, and the dedicated accelerator has no stage to enter.

**The analogy**: The map app's "nearby search" engine. You need it once the shops number in the hundreds of millions; with the 977 shops downstairs, a little notebook is enough.

**The common misconception**: Treating a "vector database" as a kind of embedding model. It is pure lookup infrastructure and does not turn text into vectors — only after bge has translated the coordinates does it have a stage to shine on. At modest scale, numpy is already complete vector retrieval.

</div>

### RRF and hybrid: add the ranks, ignore the scores
<div class="term-card">

**In plain words**: <mark>hybrid</mark> (hybrid retrieval) = vector retrieval and BM25 both searching at once; <mark>RRF</mark> (Reciprocal Rank Fusion) = the method for merging the two lists — each document scores by "its rank on each list" (ranked 1st earns 1/61, 2nd earns 1/62...), the two lists' scores add and re-sort. Ranks only; raw scores never enter.

**The entrance story**: Part 3's closing cell — the two routes' lost questions happened to miss in different places (embedding dropped the letterform questions, BM25 dropped the semantic ones); after fusion the hit rate rose 73%→83%, and RAG surged to 1.27, a new high across the board — with not a single hand-tuned parameter anywhere.

**The analogy**: Two judges rank independently; add the ranks to crown the overall winner. Ranked high by both judges, a sure win; admired by only one, still a shot at the roster.

**The common misconception**: Thinking fusion means "weighting the two routes' scores". BM25 scores and cosine similarity live on utterly different scales — weighting means a tuning hell; RRF uses ranks to sidestep the scale problem — the k=60 constant is just a smoothing term flattening the head of the list, and it basically never needs touching.

</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 340" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="A worked RRF example: top three from the BM25 list and the embedding list; each document scores 1/(60+rank), scores add and re-sort — Article C, second on both lists, totals 0.0323 and takes fused first place">
  <defs>
    <marker id="gm6" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#d97706"/></marker>
  </defs>
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <path d="M 240 95 L 340 95 L 340 130 L 440 130" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm6)"/>
  <path d="M 240 239 L 340 239 L 340 190 L 440 190" fill="none" stroke="#d97706" stroke-width="1.5" marker-end="url(#gm6)"/>
  <text x="340" y="165" font-size="11" font-weight="600" fill="#d97706" text-anchor="middle">1/(60+rank); add, then re-sort</text>
  <rect x="60" y="36" width="180" height="118" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="150" y="60" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">The BM25 list</text>
  <text x="150" y="86" font-size="12" fill="#78716c" text-anchor="middle">1. Article A</text>
  <text x="150" y="110" font-size="12" font-weight="600" fill="#92400e" text-anchor="middle">2. Article C</text>
  <text x="150" y="134" font-size="12" fill="#78716c" text-anchor="middle">3. Article B</text>
  <rect x="60" y="180" width="180" height="118" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="150" y="204" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">The embedding list</text>
  <text x="150" y="230" font-size="12" fill="#78716c" text-anchor="middle">1. Article B</text>
  <text x="150" y="254" font-size="12" font-weight="600" fill="#92400e" text-anchor="middle">2. Article C</text>
  <text x="150" y="278" font-size="12" fill="#78716c" text-anchor="middle">3. Article D</text>
  <rect x="440" y="95" width="220" height="130" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="550" y="119" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">The RRF fused list</text>
  <rect x="448" y="131" width="204" height="24" rx="8" fill="#fef3c7"/>
  <text x="458" y="147" font-size="12" font-weight="600" fill="#92400e">1. Article C</text>
  <text x="644" y="147" font-size="12" font-weight="600" fill="#92400e" text-anchor="end">0.0323</text>
  <text x="458" y="173" font-size="12" fill="#78716c">2. Article A</text>
  <text x="644" y="173" font-size="12" fill="#78716c" text-anchor="end">0.0164</text>
  <text x="458" y="199" font-size="12" fill="#78716c">2. Article B</text>
  <text x="644" y="199" font-size="12" fill="#78716c" text-anchor="end">0.0164</text>
  <text x="360" y="326" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">Two "second places" together beat every "first place" — RRF rewards a nod from both routes, and no weights get tuned the whole way</text>
</svg>
</div>

<div class="takeaway">

The judgment layer splits variables before concluding: look at the retrieval hit rate first, then debate fine-tuning or retrieval — one matrix beats ten rounds of argument.

</div>

## The Whole Series, Quick Reference

In three-stop order, one table. When the definition won't stick, memorize the analogy anchor first, then go back to the main posts for the story.

| Term | In plain words | Analogy anchor | Enters in |
|---|---|---|---|
| Pretraining / priors | Language ability and common-sense ground trained from a mountain of text | Every book ever read | Part 1 |
| SFT | Keep training on Q&A pairs to learn a task's answer style | Taking the class (a whole-class retake is possible) | Parts 1-2 |
| LoRA / rank / adapter | Freeze the original model; train a small new block of parameters alongside | Sticky note / note width / the note itself | Parts 1-3 |
| Alignment / DPO | Tilt the model toward answers humans endorse | A class in taste | Parts 1-3 |
| margin | The endorsement gap of how much better good is than bad; log scale, no ceiling | The strength of the tilt | Parts 2-3 |
| rejected | The bad answer in a preference pair; its quality decides DPO's fate | A plausible-looking wrong example | Part 2 |
| judge | The AI grader scoring answers against a fixed standard | A grader whose standard never drifts | Parts 2-3 |
| flat | Knowledge flattened and trained into the weights; closed-book answering | Memorizing the text | Parts 2-3 |
| ICA | Knowledge as action guidance with conditional branches | Memorizing a flowchart | Part 2 |
| Orchestrator | The routing layer attaching the matching LoRA by question type | A hospital triage desk | Part 2 |
| fuse / quantization | The note merged back into the book / weights pressed to lower precision for size | Copied into the book / hardcover to pocket edition | Parts 2-3 |
| RAG | Retrieve the knowledge base + answer from the documents; an open-book exam | Look it up, then answer | Parts 2-3 |
| BM25 / top-k | Literal keyword matching / take the top k each time | A librarian who only reads titles | Parts 2-3 |
| Retrieval hit rate | The share of retrieval results containing the true answer document | The admission tickets' redemption rate | Part 3 |
| embedding / bge | The model translating text into semantic coordinates | The surveyor pinning GPS coordinates | Part 3 |
| FAISS / vector database | The retrieval library finding nearest neighbors at instant speed in oceans of vectors | The map app's nearby search | Part 3 |
| hybrid / RRF | Both retrieval routes at once / lists fused by adding ranks | Two judges merging rankings | Part 3 |

## A Word at the End

Three main posts + this map, and the series officially wraps. If you came in through this post: terms are only signposts; what gives them real feeling is the main posts' failures — 30M that couldn't learn knowledge, DPO's three straight losses, the tie illusion, the dashed line pinned at 0.6. <span class="u-sketch"><strong>Terms you can look up; understanding has no shortcut</strong></span> — behind every word is one stepped-in pitfall.

This bonus's position is "the main posts' signpost collection"; read the main posts in order first, then come back and use it as a manual.

## Sources & Further Reading

<div class="ref-list">

- [karpathy/nanoGPT](https://github.com/karpathy/nanoGPT) · [jingyaogong/minimind](https://github.com/jingyaogong/minimind) — the from-zero training bases of Part 1
- [ml-explore/mlx](https://github.com/ml-explore/mlx) · [QwenLM/Qwen3](https://github.com/QwenLM/Qwen3) — Part 2/3's training framework and open-source bases
- [BAAI/bge-small-zh-v1.5](https://huggingface.co/BAAI/bge-small-zh-v1.5) · [facebookresearch/faiss](https://github.com/facebookresearch/faiss) — Part 3's embedding model and lookup accelerator
- Edward J. Hu et al. — [*LoRA*](https://arxiv.org/abs/2106.09685) (2021) · Rafael Rafailov et al. — [*Direct Preference Optimization*](https://arxiv.org/abs/2305.18290) (NeurIPS 2023)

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
