---
title: "Hands-On MLE 1: 30M From Scratch"
pubDate: 2026-11-30T09:00:00
cover: /covers/blog-hands-on-mle-01.jpg
figure: turntable
tags: [MLE, pretraining, LoRA, NanoGPT, hands-on]
summary: "I trained a 30M-parameter model from zero: it learned to talk like me and nothing else, a failure worth more than any success. Part 1 of the series steps in every pitfall — pretraining, SFT, LoRA, DPO — on the smallest possible model."
seoDescription: "A 30M model learned my tone and zero knowledge — a failure worth more than success. Pretraining, SFT, LoRA, DPO: every pitfall, stepped in."
translatedFrom: /blog/hands-on-mle-01/
---

<!-- Opening -->

I set myself a hands-on machine-learning-engineering (MLE) project: train a customer-support model that can look up the manual and answer real customer questions. The whole series is three parts — Part 1 trains a minimal model from zero and steps in every pitfall along the way; Part 2 swaps in a real open-source model and fine-tunes it; Part 3 settles the fine-tuning-versus-retrieval debate with a single exam.

This part starts at 30M parameters. For scale: <span class="hl-data">GPT-3 has 175 billion parameters</span> — my model is about one six-thousandth of that, and one training run finishes in about two hours. In the end it learned to talk like me and took on no knowledge at all — and I later found that **understanding why it couldn't learn was worth more than ten tutorials run end to end**.

## What Pretraining Is: Guess the Next Word

A large model's power comes from a game so plain it's almost boring: **cover the next word in a sentence and make the model guess it**. "The weather today is really" — guess "nice". "The bright moon before my bed" — guess "light" (the opening of a Tang poem every Chinese schoolkid memorizes). Play this game for hundreds of thousands of rounds over a mountain of text, and the model absorbs the statistics of language: which words tend to appear together, how sentences chain, how facts get stated.

The scorecard for guessing is called <strong><mark>loss</mark></strong>: the more spectacularly the model guesses wrong, the higher the loss. Training is just driving that number down. I warmed up with Karpathy's nanoGPT teaching project — training a 10.65M-parameter model from zero on the complete works of Shakespeare, with a vocabulary of just 65 characters. A 20-step smoke run took loss from 4.28 down to 2.77: the curve was moving, the pipeline was alive.

The whole process is one loop:

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:680px" viewBox="0 0 680 300" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Training loop diagram: corpus, guess the next word, compute loss, update parameters — four nodes cycling clockwise">
  <rect width="680" height="300" fill="#faf9f6" rx="10"/>
  <defs>
    <marker id="arr" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="340" y="52" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">The training loop: GPT's entire secret</text>
  <!-- Four nodes clockwise: top=corpus right=guess next word bottom=compute loss left=update parameters -->
  <g font-family="sans-serif">
    <rect x="255" y="80" width="170" height="44" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="340" y="107" text-anchor="middle" font-size="15" fill="#44403c">(1) A batch of text</text>
    <rect x="470" y="150" width="180" height="44" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="560" y="177" text-anchor="middle" font-size="15" fill="#44403c">(2) Guess the next word</text>
    <rect x="255" y="222" width="170" height="44" rx="8" fill="#f0f9f1" stroke="#44403c" stroke-width="1.2"/>
    <text x="340" y="249" text-anchor="middle" font-size="15" fill="#44403c">(3) Compute the loss</text>
    <rect x="16" y="150" width="208" height="44" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.4"/>
    <text x="120" y="177" text-anchor="middle" font-size="14" fill="#92400e" font-weight="bold">(4) Nudge params toward right</text>
    <!-- Arrows, clockwise -->
    <path d="M 425 102 L 558 148" fill="none" stroke="#78716c" stroke-width="1.3" marker-end="url(#arr)"/>
    <path d="M 558 196 L 427 242" fill="none" stroke="#78716c" stroke-width="1.3" marker-end="url(#arr)"/>
    <path d="M 253 242 L 122 196" fill="none" stroke="#78716c" stroke-width="1.3" marker-end="url(#arr)"/>
    <path d="M 122 148 L 253 102" fill="none" stroke="#78716c" stroke-width="1.3" marker-end="url(#arr)"/>
    <text x="340" y="150" text-anchor="middle" font-size="12" fill="#78716c">Loop a few hundred thousand times</text>
    <text x="340" y="170" text-anchor="middle" font-size="12" fill="#78716c">= training</text>
  </g>
</svg>
</div>
</div>

There is no deeper magic. "<mark>Pretraining</mark>" means spinning the loop above across a mountain of text for hundreds of thousands of rounds, until it condenses into a set of parameters that knows the rules of language inside out.

## Hands On: Training 30M From Zero

Warm-up over; time for the real specimen. Using the open-source minimind project as my frame, I built a 30M-parameter Transformer from zero: hidden dimension 512, 8 layers stacked. The whole run happened on one MacBook Pro (M5 Pro chip), no cloud GPUs rented — Apple silicon's unified memory handles a model this size comfortably; in fp16 mixed precision a step took 0.2 seconds, one epoch (a complete pass over the corpus) was about 40,000 steps, a little over two hours. Kick it off at midnight, wake up to a trained model; the electricity bill is negligible.

When pretraining finished I eagerly chatted with it, and earned the project's first important insight:

<span class="u-sketch"><strong>It can talk — but does it know anything? No. It knows nothing.</strong></span>

It could emit grammatical, correctly punctuated Chinese sentences and continue whatever you fed it with convincing aplomb. But ask it any factual question and it started hallucinating fluently. This isn't a bug — it's what pretraining fundamentally is: <span class="hl-data">39,695 loop rounds</span> were enough to learn what Chinese sentences look like, nowhere near enough to memorize any fact. <span class="u-sketch"><strong>Pretraining teaches language, not knowledge</strong></span> — a 30M brain can't hold it, the same way you can't expect a kid who has only learned phonics to discuss corporate law.

<div class="takeaway">

Pretraining teaches language, not knowledge. Nearly 40,000 loop rounds are enough to learn how to speak, nowhere near enough to learn what to say — no amount of training time fills in a missing prior foundation.

</div>

## Fine-Tuning It: Instruction Following Lights Up

The next step is everyone's second act in this industry: **<mark>supervised fine-tuning (SFT)</mark>** — keep training on a batch of instruction-plus-reference-answer pairs, teaching the model to understand what people want and deliver it in format. minimind ships with 900,000 Chinese instruction samples; a full run takes 9 hours, so I randomly sampled 50,000, finished in 40 minutes, and watched loss converge from 2.06.

I graded the result with an 8-question automated test, and the split was crisp:

- **Instruction following lit up**: ask it to introduce its strengths, explain a concept, or write a bit of code, and format, tone, and task type were all right — an obedient little assistant;
- **Facts were still mush**: ask for concrete knowledge and it fabricated as usual.

At the 30M scale this is the normal ceiling, but it cleanly sliced the model's "ability" into three layers: **language** (from pretraining), **obedience** (from SFT), **knowledge** (from no one). How do you supply the third layer? Which brings in the protagonist of this whole piece.

<div class="takeaway">

One fine-tune sliced ability into three layers: language (from pretraining), obedience (from SFT), knowledge (from no one). Three different layers, three completely different fixes.

</div>

## The Real Project: Teaching It Support

The assignment: teach this model to answer customer-support questions. I scraped 990 real help articles from the Airbnb Help Center (public, well-structured, covering everything from order cancellation to refund policy) and processed them into policy Q&A pairs as teaching material.

For the training method I picked **<mark>LoRA</mark>**, the de facto standard of low-cost fine-tuning, and a clever idea: **freeze every parameter of the original model and train only a small "patch" alongside it** — usually a few percent of the original parameter count — which stacks on at inference time.

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:680px" viewBox="0 0 680 270" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="LoRA diagram: sticky notes beside a frozen book, stacking on at inference time">
  <rect width="680" height="270" fill="#faf9f6" rx="10"/>
  <defs>
    <marker id="arr2" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <g font-family="sans-serif">
    <!-- Left: the frozen book -->
    <rect x="70" y="60" width="150" height="120" rx="6" fill="#e7e5e4" stroke="#44403c" stroke-width="1.4"/>
    <rect x="82" y="60" width="10" height="120" fill="#d6d3cd" stroke="#44403c" stroke-width="1"/>
    <line x1="110" y1="85" x2="200" y2="85" stroke="#a8a29e" stroke-width="1"/>
    <line x1="110" y1="105" x2="200" y2="105" stroke="#a8a29e" stroke-width="1"/>
    <line x1="110" y1="125" x2="200" y2="125" stroke="#a8a29e" stroke-width="1"/>
    <line x1="110" y1="145" x2="200" y2="145" stroke="#a8a29e" stroke-width="1"/>
    <text x="145" y="170" text-anchor="middle" font-size="13" fill="#44403c" font-weight="bold">Original model (frozen)</text>
    <text x="145" y="205" text-anchor="middle" font-size="12" fill="#78716c">30M parameters, none move ❄</text>
    <!-- Right: the sticky note -->
    <g transform="rotate(-4 480 90)">
      <rect x="410" y="62" width="150" height="72" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="1.4"/>
      <path d="M 540 62 L 560 42 L 560 82 Z" fill="#fde68a" stroke="#d97706" stroke-width="1.2"/>
    </g>
    <text x="485" y="100" text-anchor="middle" font-size="14" fill="#92400e" font-weight="bold">LoRA patch</text>
    <text x="485" y="122" text-anchor="middle" font-size="12" fill="#92400e">Only this bit is trained</text>
    <text x="485" y="158" text-anchor="middle" font-size="12" fill="#78716c">A few percent of the original parameters</text>
    <!-- Bottom: stacking on at inference -->
    <path d="M 70 150 L 40 150 L 40 232 L 465 232" fill="none" stroke="#78716c" stroke-width="1.3" marker-end="url(#arr2)"/>
    <path d="M 485 166 L 485 232 L 500 232" fill="none" stroke="#78716c" stroke-width="1.3"/>
    <rect x="505" y="212" width="150" height="40" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.2"/>
    <text x="580" y="237" text-anchor="middle" font-size="13" fill="#44403c">Stacks on at inference</text>
    <text x="340" y="34" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">LoRA: the textbook can't be reprinted, but sticky notes are allowed</text>
  </g>
</svg>
</div>
</div>

Why do it this way? Because full fine-tuning (retraining all 30M parameters) tends to wash away the language ability pretraining worked so hard for, while LoRA only jots cheat notes in the margin and the foundation stays intact. Patch size is controlled by a knob called <strong><mark>rank</mark></strong> — the bigger the rank, the bigger the sticky note, the more it can hold.

The experiments were properly designed: first suspect the note was too small, then scale capacity up and try again:

| Experiment | Setup | Result |
|---|---|---|
| Full policy set × rank 16 | 6 epochs | ❌ Learned the support **tone**, couldn't answer knowledge |
| Full policy set × rank 64 | 6 epochs (4x capacity) | ❌ Same, ruling out "the note was too small" |
| Refund-only, 835 entries × rank 64 | Narrow scope, 8 epochs | ❌ Answers missed the questions |

Three losses in a row, and uniform ones: <span class="u-sketch"><strong>every time it learned to talk like a support agent, and not one fact stuck.</strong></span>

## Why It Failed: Sticky Notes on Thin Air

Looking at that table, you probably have several objections forming already. Let me pre-answer them:

**"Did the knowledge data get truncated?"** No. The <span class="hl-data">5,349 support QA pairs</span> in the three losses ran on the full set; the "50,000 sampled" happened only in the earlier SFT stage, on different data (900,000 general-instruction samples, for obedience).

**"Does feeding SFT only 50,000 samples drag LoRA down?"** What SFT passes to LoRA is only "format ability" (understanding questions, answering in Q&A posture), and that gate had already cleared — instruction following was fully lit. The harder evidence comes in the next post: the Qwen3 control never touched our SFT data and still learned the knowledge by just attaching a LoRA. The variable can be skipped entirely and the result still holds, so it's not on the causal chain.

**"rank is clear — what about alpha?"** Good question. alpha is the scaling factor on LoRA's output; think of it as the sticky note's "volume". This project's framework defaults alpha to equal rank, so the scaling factor is always 1 — which actually makes the table cleaner: between rank 16 and 64 the only variable is note size. As for whether volume suffices: the model nailed the support tone, and tone is precisely what LoRA's output drives — the volume knob works fine; crank it all you want and it won't conjure concepts the brain doesn't contain.

Objections pre-answered, one root cause remains — and the moment it clicked, I felt those three rounds of training had paid for themselves:

<span class="u-sketch"><strong>"Tone" and "knowledge" live on completely different layers inside a model.</strong></span>

- Tone is a **<mark>low-dimensional statistical pattern</mark>**: word habits, sentence lengths, levels of politeness — moving these takes only a gentle push on the output distribution, exactly what a small LoRA patch is good at;
- Knowledge needs a **<mark>prior foundation</mark>**: the fact "refunds take 30 days" hangs on concepts like "refund", "order", "payment". The model has to have seen thousands of usages of those concepts during pretraining before it has hooks to hang details on.

And my 30M model was pretrained from zero: its entire life experience is the training corpus, and its brain has no foundation for the concept "refund" at all. Sticking a LoRA note at this point is like handing a kid who has only learned phonics a sheet of "corporate law highlights" — <span class="u-sketch"><strong>the note isn't too small; the page is still blank. LoRA is fine-tuning, not injection.</strong></span>

The conclusion also explains the industry's choices: why did Airbnb and OpenAI both build support AI on <mark>retrieval augmentation</mark> (RAG, an open-book exam) instead of training knowledge into the weights? Because pouring knowledge into weights presupposes a model with enough conceptual priors to serve as foundation. When the foundation is missing, keeping the manual open beside you and flipping as you answer beats rote memorization by miles. This thread gets a quantitative payoff in Part 3, with one matrix.

<div class="takeaway">

LoRA is fine-tuning, not injection: tone is a low-dimensional statistical pattern a small note can move; knowledge needs a prior foundation, and a blank page holds no sticky notes.

</div>

## DPO Can't Save It Either

Fine-tuning failed — what about switching to an alignment algorithm? **<mark>DPO</mark>** (Direct Preference Optimization) is the fashionable idea: feed the model pairs of good and bad answers so it learns to prefer the good one — it doesn't change what the model knows, only how it prefers to speak.

I prepared three learning rates, conservative to aggressive. All dead:

- lr 4e-8: no change at all after training;
- lr 1e-6: trained the model into ruin — it forgot even how to introduce itself and collapsed into parroting;
- lr 1e-7: parroted the same way.

Post-mortem: the problem was in the "bad answers" I supplied. Bad answers generated by the 30M model itself were pure gibberish, and <span class="u-sketch"><strong>a control group made entirely of gibberish carries no signal</strong></span> — the model never needs a "preference"; avoiding at random is enough, so it learns no meaningful distinction. DPO teaches a preference in manner of speaking, which presupposes the model can already speak well.

While we're here, let me lay the alignment paradigm's foundation bare: pretraining shows the model what good and bad answers **look like**, but never trains it to **prefer the good** — in pretraining's objective everything is text, with no good or bad. What DPO, KTO and their kin do is not teach new abilities; they adjust the tilt between good and bad on top of abilities the model already has as candidates. <span class="u-sketch">What isn't in the candidate space, no alignment algorithm can conjure.</span> The 30M candidate space didn't even contain a passable answer, so alignment had nothing to push on.

Plant a hook here: the same DPO algorithm, the same 300 pairs, moved onto the next post's protagonist Qwen3, pushed preference accuracy <span class="hl-data">from 53% to 97%</span> in 200 training steps. **The algorithm didn't change; the brain underneath did — a brain that already spoke human.**

<div class="takeaway">

Alignment algorithms adjust the tilt among existing candidates; they don't teach new abilities. What isn't in the candidate space, no alignment algorithm can conjure.

</div>

## What the Failure Bought

Looking back, the 30M "failure line" bought three insights money can't buy:

<span class="u-sketch"><strong>One: pretraining supplies the priors; fine-tuning only reshapes.</strong></span> Language comes from pretraining, obedience from SFT, and knowledge — knowledge cannot be "given" at all; it can only be built on conceptual foundations the model already has. When picking a model, check whether its priors are sufficient first — not the parameter count, not the tutorial hype.

<span class="u-sketch"><strong>Two: classify your failures — wrong route, or not enough scale?</strong></span> This post's failure was actually a "double weak": pretraining from zero (a route extreme) plus 30M (a scale extreme), two variables tangled together. Which one was the main cause? Unanswerable at the time — the answer waits for Part 3, where a four-row matrix pulls "scale" and "retrieval quality" apart. <span class="u-sketch"><strong>When you fail, first ask whether your variables are separated — that matters more than rushing to swap approaches.</strong></span>

<span class="u-sketch"><strong>Three: for systemic problems, stop tuning knobs at the wrong layer.</strong></span> This one cost four hours. On another experimental line (a poem-continuation model trained from zero on the nanoGPT framework), loss would always suddenly climb mid-run until it hit nan (numeric overflow). First I suspected the learning rate; changed it. Then batch size; changed it. Dropout, model size, warmup steps... five rounds, all useless. The truth: nanoGPT's adaptation path on Apple silicon runs on the bf16 precision format, and this hardware stack's bf16 numeric implementation has a bug — switch to fp32 and it converges steadily, only 30% slower. (Amusingly, the 30M main line ran straight through on fp16: fp16 breaks in the supporting components, bf16 breaks in the numeric implementation — one pit per branch, same chip.)

<div style="margin:1.5rem 0; padding:1rem 1.25rem; background:#fffbeb; border-left:3px solid #d97706; border-radius:12px; font-size:0.95em">
<strong>Pitfall card · loss climbing to nan mid-run</strong><br>
Symptom: 250–500 steps after warmup ends, loss climbs monotonically, irreversibly.<br>
Wrong turns: lr / batch / dropout / model size / warmup length, five rounds of changes, all useless — because every knob sat on top of a broken precision format.<br>
Fix: run one <strong>single-variable discriminating experiment</strong> (same machine, same data, same recipe; swap only the precision format) — case closed in one blow.<br>
Lesson: when no hyperparameter saves you, suspect the experimental platform itself.
</div>

## Coming Next

The 30M run's value was stepping in every pit and splitting the concepts clean. But it's a practice "idea-validation machine"; a model that can actually work needs the real thing underneath. The next post's protagonist is Qwen3 (Alibaba's open-source, genuinely pretrained model — priors included). We stick notes on it: policy answers, de-escalation, safety guardrails — three LoRAs trained in one go — then finish the story of that "53% to 97%" DPO comeback, and answer the question Part 1 left open: **after training, how do you objectively know whether the model actually learned anything?**

## Sources & Further Reading

<div class="ref-list">

- [karpathy/nanoGPT](https://github.com/karpathy/nanoGPT) — the teaching project for the Shakespeare warm-up
- [jingyaogong/minimind](https://github.com/jingyaogong/minimind) — the framework base for training 30M from zero
- Rafael Rafailov et al. — [*Direct Preference Optimization*](https://arxiv.org/abs/2305.18290) (NeurIPS 2023)
- Edward J. Hu et al. — [*LoRA: Low-Rank Adaptation of Large Language Models*](https://arxiv.org/abs/2106.09685) (2021)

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
