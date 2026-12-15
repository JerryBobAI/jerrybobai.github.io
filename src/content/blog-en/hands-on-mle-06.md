---
title: "Hands-On MLE 6: Numbers of My Own"
pubDate: 2026-12-02T09:00:00
cover: /covers/blog-hands-on-mle-06.jpg
figure: cabinet
tags: [MLE, production, evaluation, RAG, hands-on]
summary: "Part 5 borrowed other people's maps; this one is all hands-on — blind judge calibration, a layered eval gate, a failure-trace flywheel: four sets of my own numbers. Methodology is only a map; your system's numbers have to be stepped out by hand."
seoDescription: "Others' methodology is only a map: judge calibration, layered gates, stale-knowledge injection, a failure-trace flywheel — four sets of my own numbers."
translatedFrom: /blog/hands-on-mle-06/
---

## Why Evaluation First

Part 5's four deep-water questions — what makes a judge credible, why simulated users distort, what to do when policy updates at midnight, who answers for a fabricated policy — all had other people's answers: how DoorDash calibrates a judge, how some company manages knowledge freshness. Others' methodology is only a map, and a map can't step your numbers out for you. This post builds the evaluation-related parts by hand on <span class="hl-data">[llm-training-lab](https://github.com/JerryBobAI/llm-training-lab)</span>: what the judge is worth, why numbers carry information only at layer granularity, what stale-knowledge injection does, and how failure cases flow back into the eval set. Four sets of my own numbers, each with the engineering pits of its experiment scripts attached.

## Experiment 1: What Is the Judge Worth?

My judge is deepseek-chat grading on a 2/1/0 rubric: 2 = every key point covered with no errors; 1 = some points covered, or vague but directionally right; 0 = factual errors, fabrication, or answering the wrong question. Part 3 used it to settle the LoRA-versus-RAG accounting. Part 5 cited DoorDash's calibration protocol — the problem: <span class="u-sketch"><strong>my judge has never been calibrated</strong></span>.

<span class="u-sketch">Calibration needs two things: a source of ground truth, and an agreement reading</span>. No ready-made ground truth exists — a rubric is prose, and a different grader might differ by half a band — so I made "human grading" the truth: I re-labeled everything myself, independently, against the same rubric (consistent with the series' framing: the judge's grading is automation; the human is the scale's owner). The method is the dumbest possible double-blind regrade: 60 scoring records (30 questions × the flat/rag tracks), shuffled, with track origin and the judge's score hidden; I re-labeled each entry looking only at "question, reference answer, candidate answer"; then the judge's scores were revealed and compared pairwise — agreements recorded as agreements, disagreements logged by how many bands apart they fell (on the 2/1/0 three-band scale: off by 1 band, or off by 2).

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 170" role="img" aria-label="Double-blind calibration readings: exact agreement 85%, within ±1 band 100%, kappa 0.766, neutral in strictness">
  <rect width="720" height="170" rx="10" fill="#faf9f6"/>
  <text x="360" y="38" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">Double-blind calibration readings (60 scoring records)</text>
  <rect x="60" y="56" width="180" height="84" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="150" y="98" font-size="20" font-weight="600" fill="#44403c" text-anchor="middle">85%</text>
  <text x="150" y="120" font-size="10" fill="#78716c" text-anchor="middle">Exact agreement 51/60</text>
  <rect x="270" y="56" width="180" height="84" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="360" y="98" font-size="20" font-weight="600" fill="#44403c" text-anchor="middle">100%</text>
  <text x="360" y="120" font-size="10" fill="#78716c" text-anchor="middle">Agreement within ±1 band</text>
  <rect x="480" y="56" width="180" height="84" rx="8" fill="#fef3c7" stroke="#d97706"/>
  <text x="570" y="98" font-size="20" font-weight="600" fill="#92400e" text-anchor="middle">0.766</text>
  <text x="570" y="120" font-size="10" fill="#92400e" text-anchor="middle">kappa (substantial)</text>
</svg>
</div>

Readings: exact agreement <span class="hl-data">51/60 = 85%</span>, 100% within ±1 band, Cohen's kappa <span class="hl-data">0.766</span> (substantial). Neutral in strictness — human average 0.95, judge average 0.93; the judge has no systematic harshness or leniency. No track favoritism either (87% agreement on the flat track, 83% on rag).

85% sounds good enough, but on a three-band scale that number isn't that hard: the rubric has only 2/1/0 — grade as sloppily as you like, and two raters guessing blindly still land near fifty percent agreement. The real question is "how much of this 85% beats luck" — which is exactly why the kappa card below exists. The 100% within ±1 band is the other, more practical reading: not one of the 9 disagreements strayed past 1 band, and this reading later became the gate's tolerance directly.

The 9 disagreements spread in both directions and fall into two nameable bias patterns. The judge has "<mark>strictness creep</mark>" — docking a band whenever the answer contains reasonable content beyond the reference, even when the new content is correct; I have "<mark>core exemption</mark>" — letting edge flaws slide when the core points are right, including one wrong date. Not one of the 9 disagreements exceeds 1 band: my judge agrees with me completely on "direction calls", and every disagreement lives on the edge of "docking severity".

The gate's tolerance is measured from here, in a three-link derivation: (1) the judge's maximum error = 1 band — never once in 60 records did a 2-band gap appear; (2) fold "1 band" onto what the gate actually monitors (the layer average) — the P layer has 12 questions, so even if 4 questions in one layer were all judged 1 band off, the average would wobble only 4/12 ≈ 0.33; (3) take the noise band as <span class="hl-data">0.34 points</span>: <span class="u-sketch">a layer average falling more than 0.34 might not be grading noise, and is worth an alert</span>.

<div class="term-card">

**Term in plain words: Cohen's kappa**

Two raters' agreement can come purely from luck — say grading only ever gives 0 or 2: even grading blind lands half right. Kappa deducts the "luck floor" and measures **agreement beyond chance**: 0 is pure luck, 1 is perfect agreement. In the conventional interpretation bands, 0.61 to 0.80 is called substantial — my 0.766 sits in the upper part of it, meaning this judge's "direction calls" are fit for duty, but "docking severity" needs a ±1-band tolerance.

</div>

<div class="takeaway">

Calibration isn't a ritual; it sets the gate's tolerance — the noise band isn't a hand-waved 0.1; it's 0.34, measured from 60 double-blind scoring records.

</div>

## Experiment 2: One Total Score Is a Liar

<span class="u-sketch">With a credible measuring instrument in hand, step two is splitting one total score into readings that carry information</span>. I divided the 30 questions into four layers by "the system capability being probed":

- **D, detail precision** — place names, fee figures; the layer most sensitive to retrieval
- **P, procedure paths** — steps, settings
- **C, policy conditions** — conditions, exceptions, boundaries
- **H, hard-gap residue** — change-and-exception scenarios the KB doesn't cover

One real question per layer, to feel what a "layer" is:

| Layer | Real question (verbatim from the v1 eval set) | What it probes |
|---|---|---|
| D | Booking a room in Burlington — are the taxes different from everywhere else? | The exact figure of the 2-9% city tax — one percentage point off is a 0 |
| P | I want to book a hotel on Airbnb — how do I search so I only see hotels? | Reciting the filter's operating steps |
| C | Does a short-term rental in Valencia of more than 10 days still count as tourist lodging? | Conditional judgment on a policy boundary |
| H | What happens if I want to shorten a monthly stay to within 27 nights? | The KB only has the "≥28 nights" rule; shortening is a hard gap |

(Keep this table in mind: the D-layer Burlington tax question is Experiment 3's injection target; the P-layer hotel-filter question is Experiment 4's source question — one of the four zero-score questions.)

The layered baseline speaks immediately: D at 1.29 is nearly double flat (the model answering straight from parameters, no retrieval — Part 3's control group) at 0.71 — <span class="hl-data">retrieval's gain concentrates in the D layer</span>. P at 1.33 is the steadiest of the four; C at 1.43 is high even without retrieval (model reasoning does much of the work); H at 0.75 is last — knowledge the KB doesn't have, retrieval can't help.

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 220" role="img" aria-label="Four-layer baseline: D detail 1.29, P procedure 1.33, C policy 1.43, H hard gap 0.75 (out of 2), with the D layer highlighted amber for the largest retrieval gain">
  <rect width="720" height="220" rx="10" fill="#faf9f6"/>
  <text x="360" y="34" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">Four-layer baseline (rag, out of 2)</text>
  <rect x="45" y="116" width="90" height="64" fill="#fef3c7" stroke="#d97706"/>
  <rect x="225" y="114" width="90" height="66" fill="#ffffff" stroke="#d6d3cd"/>
  <rect x="405" y="109" width="90" height="71" fill="#ffffff" stroke="#d6d3cd"/>
  <rect x="585" y="142" width="90" height="38" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="90" y="108" font-size="13" font-weight="600" fill="#92400e" text-anchor="middle">1.29</text>
  <text x="270" y="106" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">1.33</text>
  <text x="450" y="101" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">1.43</text>
  <text x="630" y="134" font-size="13" font-weight="600" fill="#44403c" text-anchor="middle">0.75</text>
  <text x="90" y="198" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">D detail precision</text>
  <text x="270" y="198" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">P procedure paths</text>
  <text x="450" y="198" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">C policy conditions</text>
  <text x="630" y="198" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">H hard-gap residue</text>
  <text x="90" y="213" font-size="9.5" fill="#a8a29e" text-anchor="middle">7 questions · largest retrieval gain</text>
  <text x="270" y="213" font-size="9.5" fill="#a8a29e" text-anchor="middle">12 questions · steadiest of the four</text>
  <text x="450" y="213" font-size="9.5" fill="#a8a29e" text-anchor="middle">7 questions · model reasoning leads</text>
  <text x="630" y="213" font-size="9.5" fill="#a8a29e" text-anchor="middle">4 questions · retrieval can't help</text>
</svg>
</div>

The gate logic hangs on layers too: only a fall below baseline past the noise band (0.34 points) counts as a real regression; in-band wobble is grading noise and stays silent. The zero-count (the number of questions scored 0) is a structural metric — <span class="u-sketch">average wobble can be tolerated within the noise band, but one new zero goes red immediately</span>, because dropping from "partially right" to "flat wrong" is rarely jitter; it's structural degradation. I ran the self-test both ways: at baseline all four layers PASS; simulating degradation (two P-layer questions 2→0) flips FAIL/RED instantly.

This section also has a bug worth confessing: in the initial layered labeling only 19 questions were truly labeled; the other 11 fell through to the script's default and became C layer — 3 of them actually belong to P. The fake distribution looked perfectly plausible (C had the most questions, 11, with a middling baseline) and surfaced only on question-by-question review. Lesson: <span class="u-sketch"><strong>a gate's classification layers must be genuinely covered; fallback defaults manufacture plausible-looking fake distributions</strong></span>.

<div class="takeaway">

One total score can only tell you "did it change"; layered readings tell you "which layer changed, which layer to fix" — retrieval's gains eat the D layer; model capability eats the C layer.

</div>

## Experiment 3: Stale Knowledge Is More Dangerous Than Missing Knowledge

Part 5's Deep Water 3 asked "policy updated at midnight — does your bot know?" This post turns it into an experiment. The method is direct: pick the source documents of three D-layer number questions and silently change the numbers (Vermont state tax 9%→11%; Burlington city tax 2-9%→4-12%; Breckenridge license fee $75-175→$90-210), with no version marker attached — exactly like the real world, where policy changed but the knowledge base didn't sync. Then recompute the embeddings of those three documents (the content changed, so the vector coordinates must be recomputed with it, or the retrieval layer effectively never updated), and rerun retrieval and generation; meanwhile hold three same-layer questions with untouched documents as the control group.

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 200" role="img" aria-label="Stale injection comparison: the treated group falls 1.33 to 0.67; the control holds 1.33 to 1.33, unmoved; the treated group flagged amber after injection">
  <rect width="720" height="200" rx="10" fill="#faf9f6"/>
  <text x="360" y="34" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">Before and after stale injection (D layer, 3 questions, out of 2)</text>
  <text x="130" y="78" font-size="11" font-weight="600" fill="#44403c" text-anchor="start">Treated group (documents changed)</text>
  <rect x="130" y="88" width="178" height="22" rx="8" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="318" y="104" font-size="10.5" fill="#78716c">Baseline 1.33</text>
  <rect x="130" y="118" width="90" height="22" rx="8" fill="#fef3c7" stroke="#d97706"/>
  <text x="230" y="134" font-size="10.5" font-weight="600" fill="#92400e">After injection 0.67</text>
  <text x="130" y="164" font-size="11" font-weight="600" fill="#44403c" text-anchor="start">Control group (untouched)</text>
  <rect x="130" y="172" width="178" height="16" rx="8" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="318" y="184" font-size="10.5" fill="#78716c">1.33 → 1.33, not a tremor</text>
</svg>
</div>

Readings: the treated group fell <span class="hl-data">1.33 → 0.67</span>; the control held <span class="hl-data">1.33 → 1.33</span>, not a tremor. Worth more than the averages is the qualitative shift: the judge's attribution changed its disease. Same judge, same question — at baseline it ruled "key points missing" (right direction, numbers incomplete); after injection it ruled "the 4%-12% tax rate contradicts the reference answer; factual error present" — from "incomplete" to "wrong". The model's answer even carried the citation "per ICA 2334" — sourced, cited, well-formatted, and wrong. **Stale knowledge turns failure from "retrieval found nothing → suggest contacting a human" (a safe failure) into "retrieval found it → confidently output wrong numbers" (an unsafe failure)**.

The retrieval layer is zero-aware of stale documents: vectors and BM25 rank it first as usual. <span class="u-sketch">Knowledge freshness is a content-governance problem; retrieval architecture can't solve it</span> — version markers or effective dates need to enter the retrieval protocol. The control's stillness also rules out the confound of "the experiment's own operations causing the wobble". And one counterexample worth keeping: in the treated group, the Breckenridge question held flat (the baseline answer already covered only the management-fee part) — <span class="u-sketch">a stale number can only do damage if the model actually consumes it</span>.

<div class="term-card">

**Term in plain words: confidently wrong**

"Can't answer" and "answers wrong but confidently" are two entirely different failures. With the former, the user knows to push further; with the latter, the user acts on it — in support, a wrong tax rate with a citation attached is far more dangerous than "suggest contacting a human". This post's injection experiment proves it: stale content in the knowledge base pushes the system from the first failure toward the second.

</div>

<div class="takeaway">

Stale knowledge is more dangerous than missing knowledge — missing knowledge is a safe failure (contact a human), stale knowledge is an unsafe failure (confident wrong numbers), and the retrieval architecture is zero-aware of it.

</div>

## Experiment 4: Failure Cases Aren't Garbage; They're Ore

The first three experiments all "measure"; the last one turns evaluation into a closed loop: take the four zero-score questions from the v1 full report and rewrite them, same pattern with the anchor swapped, into 4 variant questions (numbered v2a-d; an anchor is the KB document each question's reference answer is anchored to, and swapping the anchor means setting the same type of question whose answer anchors to a different document; all reference answers are single-sourced from real KB documents), then rerun.

Readings: variant average <span class="hl-data">1.50</span> vs source questions <span class="hl-data">0.25</span>. First, get both numbers' framing straight: the four source questions all scored 0 on the rag track (hence "the four zero-score questions"), but two of them could score 1 on the flat track — 0.25 is the average across both tracks for the four questions. Those two flat 1s are an unremarkable-looking but important detail: without retrieval, the model occasionally stumbles onto part of the answer; with retrieval attached it scores 0 instead — retrieval got dragged off course by v1's phrasing, hit the wrong document, and pulled the model from "guessing part of it" into "confidently wrong". The variant rerun tests the rag track only, and inside 1.50 live two entirely different stories. The full comparison of the four variants:

| ID | Source question (v1, rag score 0) | Variant (same pattern, anchor swapped) | rag score | Verdict |
|---|---|---|---|---|
| v2a | After I edit my listing's services, what happens to guests who already booked? | A guest wants to change dates — how do I handle their request on the dashboard? | 0 → 1 | Fixable (partial gain) |
| v2b | I want to book a hotel on Airbnb — how do I search so I only see hotels? | I want to book a hotel on Airbnb — how do I filter to only ones with a pool? | 0 → 2 | Fixable |
| v2c | What happens if I want to shorten a monthly stay to within 27 nights? | Halfway through a monthly stay, I want to shorten it to 20 nights — how much rent do I pay? | 0 → 1 | Structural |
| v2d | The local regulations written on my listing are wrong — how do I fix them? | The fine amount in my listing's local regulations changed — how do I update it? | 0 → 2 | Fixable |

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 250" role="img" aria-label="Failure-trace flywheel: v1 failure cases rewritten as variant questions; on rerun they split into fixable failures (retrieval phrasing sensitivity, 0 to 2) and structural failures (KB hard gaps, reproduced); new samples flow back into regression set v2">
  <rect width="720" height="250" rx="10" fill="#faf9f6"/>
  <text x="360" y="34" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">Failure-trace flywheel (v1's four zero-score questions → variant average 1.50 vs source 0.25)</text>
  <rect x="40" y="56" width="180" height="56" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="130" y="80" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">v1 failure cases</text>
  <text x="130" y="98" font-size="10" fill="#78716c" text-anchor="middle">A pattern distilled from 4 zero-score questions</text>
  <rect x="270" y="56" width="180" height="56" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="360" y="80" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">Same pattern, anchor swapped</text>
  <text x="360" y="98" font-size="10" fill="#78716c" text-anchor="middle">refs single-sourced from the real KB</text>
  <rect x="500" y="56" width="180" height="56" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="590" y="80" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">Rerun the probe</text>
  <text x="590" y="98" font-size="10" fill="#78716c" text-anchor="middle">Is the failure pattern-level or chance?</text>
  <rect x="110" y="140" width="240" height="56" rx="8" fill="#fef3c7" stroke="#d97706"/>
  <text x="230" y="164" font-size="11" font-weight="600" fill="#92400e" text-anchor="middle">Fixable: retrieval phrasing sensitivity</text>
  <text x="230" y="182" font-size="10" fill="#92400e" text-anchor="middle">2 questions 0 → 2 after rephrasing, 1 question 0 → 1</text>
  <rect x="390" y="140" width="240" height="56" rx="8" fill="#ffffff" stroke="#d6d3cd"/>
  <text x="510" y="164" font-size="11" font-weight="600" fill="#44403c" text-anchor="middle">Structural: KB hard gap</text>
  <text x="510" y="182" font-size="10" fill="#78716c" text-anchor="middle">1 question hits the document yet answers wrong; only new knowledge fixes it</text>
  <text x="360" y="226" font-size="10.5" fill="#78716c" text-anchor="middle">Variants enter regression set v2 (34 questions) with their provenance chains — holding every failure line</text>
</svg>
</div>

- **Two went 0 → 2 after rephrasing** (v2b, v2d): rephrased, retrieval hit the correct document and the answers went full marks instantly — the source questions' failure is diagnosed as "<mark>retrieval phrasing sensitivity</mark>", fixable: the knowledge is in the KB; v1's phrasing just dragged retrieval off it.
- **One structural reproduction** (v2c): it hit the monthly-stay policy document, and the model even quoted the correct rule text, but assembled the conclusion as "rent for the remaining days" (the rule is 30 days after the change) — the "<mark>KB hard-gap</mark>" type fails however you ask the variant; only new knowledge fixes it.
- **One partial gain** (v2a): the core operating steps are right, one official point missing — with the anchor swapped, retrieval hits the correct document, but answer completeness isn't fully repaired. Together with v2c it shows the 1.50 average can't be read at face value: both are "short of 2", but v2a is on the way; v2c is at the wall.

The flywheel's real output is a **<mark>failure taxonomy</mark>**: fixable failures (retrieval layer) versus structural failures (KB layer) — the variant set is the lowest-cost probe for telling them apart. The 4 variant questions, provenance chains attached, entered regression set v2 (34 questions): v1 detects a failure → the failure case is rewritten as a variant → the variant holds that failure line. If any future "retrieval improvement" moves v2c from 1 to 2, either the KB gained a document or the model is fabricating — the variants provide the sentinel.

<div class="term-card">

**Term in plain words: the failure taxonomy (fixable vs structural)**

The same zero score, two diseases: knowledge in the store, phrasing dragging retrieval off it — **fixable** (change the wording, change the retrieval); knowledge not in the store at all — **structural** (only new knowledge fixes it). <span class="u-sketch">Telling them apart isn't guessing; it's re-sitting the failed case once with a swapped anchor — variant right means fixable; variant wrong the same way means structural</span>. 4 variant questions are 4 probes.

</div>

<div class="takeaway">

Failure cases aren't garbage; they're ore — rewrite them as variants and re-sit once, and "fixable retrieval problems" separate from "hard gaps needing knowledge"; every failure deserves a regression sample.

</div>

## Four Sets of Numbers, One Table

| Experiment | Question | Reading | One-line takeaway |
|---|---|---|---|
| Judge calibration | What is my judge worth | 85% agreement / kappa 0.766 | ±1-band noise band = 0.34, wired into the gate's tolerance |
| Layered gate | One total score split into readings | D 1.29 / P 1.33 / C 1.43 / H 0.75 | Retrieval's gain concentrates in D; fallback defaults fake the distribution |
| Freshness | What does stale injection do | Treated 1.33→0.67; control unmoved | Stale knowledge turns safe failure into unsafe failure |
| Flywheel | Failure cases flow back | Variants 1.50 vs source 0.25 | Failures split two ways: fixable at the retrieval layer, KB gaps need knowledge |

## What Didn't Get Done

Three of the four deep-water questions are still untouched. But this isn't a uniform to-do list — each of the three comes with its own hook:

- **The two fixable ones (v2b, v2d) aren't fixed yet** — <span class="u-sketch">"fixable" is a diagnosis, not construction</span>. Which fix to use, whether it cashes in 0 → 2, whether the v2 sentinel holds the other 32 questions regression-free: that's Part 7's first entry in the ledger.
- **Why simulated users distort** (Part 5's Deep Water 2) — it strikes where this post spent the most effort: judge calibration rests on "treating the human as ground truth", while simulated users don't even have a real-human truth to anchor to; this post's method fails outright there.
- **Attributing blame for fabricated policy** — Experiment 4 already planted the seed: if v2c ever moves from 1 to 2, either the KB gained a document or the model is fabricating. Adjudicating that "either, or" is the case Part 7 will try.
- **The policy-update pipeline** — with the freshness experiment's readings, the pipeline now has a target to build toward.

Also: eval set v2 currently stands at 34 questions and is still expanding in the H layer (the change-and-exception scenarios the KB doesn't cover are worth systematically mining from support tickets).

## The Series So Far

Part 1 stepped through training's pits on a 30M model; Part 2 trained the full support skill set; Part 3 settled the fine-tuning-versus-retrieval accounting; Part 4 drew the six-layer map; Part 5 listed the deep-water zones; Part 6 measured the evaluation layer's numbers by hand. The series' next step (Part 7) fights on two fronts: first settle the "fixable" account — the fix, the numbers after fixing, sentinel acceptance; then enter three deep-water zones — simulated users, the policy-update pipeline, fabrication blame. The evaluation layer now has an instrument, readings, a gate, and a flywheel: <span class="u-sketch"><strong>the numbers have provenance; the red lines have grounds</strong></span>.

## Sources & Further Reading

<div class="ref-list">

- McHugh — [*Interrater reliability: the kappa statistic*](https://doi.org/10.11613/bm.2012.031) (2012) — the interpretation band calling kappa 0.61-0.80 substantial
- DoorDash — [*A Simulation and Evaluation Flywheel to Develop LLM Chatbots at Scale*](https://careersatdoordash.com/blog/doordash-simulation-evaluation-flywheel-to-develop-llm-chatbots-at-scale/) (2026-01) — the calibration protocol cited in Part 5; this post's calibration experiment is a local replica of it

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
| 6 | [Evaluation layer](/en/blog/hands-on-mle-06/) | Four sets of my own numbers: calibration, layering, freshness, flywheel |

</div>
