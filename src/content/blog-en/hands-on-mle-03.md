---
title: "Hands-On MLE 3: Tuning vs Retrieval"
pubDate: 2026-11-30T09:02:00
cover: /covers/blog-hands-on-mle-03.jpg
figure: cabinet
tags: [MLE, RAG, retrieval, LoRA, hands-on]
summary: "The same exam, five experiment groups — model scale and retrieval quality pulled fully apart into one monotonic curve and a quantitative answer: fine-tuning and retrieval are not a pick between two, they multiply."
seoDescription: "Fine-tuning or retrieval? One exam, five experiments, model scale and retrieval quality pulled apart — not a pick but a product, with a quantitative answer."
translatedFrom: /blog/hands-on-mle-03/
---

<!-- Opening -->

This final post settles an argument that had been hanging for a while. The end of Part 2 left an ugly tie on the table: on the same 30-question exam, <span class="hl-data">closed-book fine-tuning (flat LoRA) scored 0.43, and open-book retrieval (RAG) also scored 0.43</span>. The question "which camp is stronger, **fine-tuning or retrieval**" could not be settled at the 0.6B size.

This post ends the argument. The method sounds almost dumb in its simplicity: <span class="u-sketch"><strong>separate the two variables, move them one at a time</strong></span>. First move the model (0.6B swapped for 4B, retrieval untouched), then move retrieval (window doubled, then switched to embedding retrieval, model untouched), and finally combine the two retrieval routes (hybrid). Five experiment groups later, I had a monotonic curve almost too clean to believe, and a conclusion you could paste straight into a report.

## First, Look the Tie in the Eye: Averages Lie

My first reaction to 0.43 vs 0.43 was "the two routes tied" — I nearly wrote exactly that into the retrospective. Luckily I pulled the 30 questions apart and looked at them one by one, and **found a landmine buried under the tie**.

- 6 questions where RAG won big: all of them "what is the tax-back fee rate for city XX" style **<mark>place-name-plus-number detail questions</mark>**. Once retrieval hits the right document, the answer gets copied verbatim and 2 points land in the bag; flat had nothing but guesses, 0 points.
- 10 questions where flat won small: BM25 retrieved off-target, the documents it fished back didn't answer the question, and RAG, confabulating from the wrong document, scored 0; flat leaned on generalization and salvaged 1 point.

One side wins big, the other wins small, and the averages still come out identical. <span class="u-sketch"><strong>The average smears two utterly different failure modes — "full marks when retrieval hits" and "collapse when retrieval misses" — into one number</strong></span>. Make decisions on the mean alone and you conclude "either route will do," when the truth is that each route has its own fatal blind spot on a different class of question.

A word on the judge's reliability, since every number here came out of its hand: I had the grader score the same set of flat answers independently twice — <span class="hl-data">0.60 and 0.60, to the digit</span>. Fixed grading standards plus a re-takeable exam: this evaluation infrastructure got recycled through every one of the five experiment groups that follow.

<div class="takeaway">

Averages lie: pull 0.43 vs 0.43 apart question by question and one side wins big while the other wins small — two utterly different failure modes smeared into one number.

</div>

## First Cut: Swap Only the Model, 0.6B for 4B

The first cut of variable isolation goes at model scale. Qwen3-4B, <span class="hl-data">2.26GB after MLX 4-bit quantization</span> — my MacBook still carries it fine. Training was the same 5,082 policy QA pairs and the same recipe as before, rank 8 / 16 layers / lr 1e-4; 1,500 steps in 25 minutes, loss converging from 5.585 to 1.371.

Retake the same exam, and the result is a little surprising: **<span class="hl-data">flat 0.63, RAG 0.63</span> — still a tie**.

Both 0.63s rose 0.20 over last time, but for completely different reasons — and that is the interesting part:

- **flat's 0.63 is a gain in its own priors**: 4B carries richer conceptual priors, and with the LoRA stuck on top it holds policy details more firmly. But note that it has already pressed against the <mark>capacity ceiling</mark> of the rank-8 sticky note — you'll see below that it never moves again.
- **RAG's 0.63 is a gain in reading comprehension**: the retrieval hit rate didn't budge (still that 30%); the entire gain came from 4B finally being able to read the documents retrieval fetched in — the 0.6B-era loss of "retrieval hits, but the reader can't digest it" got repaired. Yet for the remaining 70% of questions where retrieval never hit, no amount of model strength helps.

<span class="u-sketch"><strong>The same 0.63: one side ran into the sticky-note capacity wall, the other into the retrieval hit-rate wall.</strong></span> The tie stands, but the two walls are now visible — the next cut goes at the retrieval one.

<div class="takeaway">

Swapping the base lifted both sides by 0.20, for entirely different reasons: flat gained on its own priors, RAG gained on readability — from here on, the two walls can be told apart.

</div>

## Second Cut: Retrieval Quality, Raised One Notch at a Time

Before cutting at the retrieval wall, it has to be quantified. I wrote a small script to measure <mark>retrieval hit rate</mark> in isolation: 30 questions, checking one by one whether the documents the retriever fished back included the one that could actually answer. BM25 top2 (taking the top 2 ranked documents each query) hit on only <strong><span class="hl-data">30%</span></strong> — for seven in ten questions, retrieval had already lost before the model said a word.

Now the notching begins. Each notch up, the model stays put; only retrieval moves:

**Notch one: BM25 top2 → top4**. Widening the documents fed to the model from 2 to 4 per query lifted the hit rate from 30% to 47%. That single retrieval-layer change broke the exam tie for the first time: flat 0.60 (stone still, within noise), RAG **0.87** — a bigger jump than the 4B upgrade itself (+0.20). The separation begins.

**Notch two: BM25 → embedding retrieval**. BM25's weakness is that it reads only letterforms: the question asks "how do I calm a child throwing a tantrum," the knowledge base says "handling emotional behavior from child travelers," zero overlap on the page — and it goes blind. Switch to embedding retrieval: turn every document and every question into a semantic vector, and match by "does the meaning sit close" rather than "do the words look alike." This notch lifted the hit rate from 47% straight to <strong><span class="hl-data">73%</span></strong>, and RAG surged to <strong><span class="hl-data">1.10</span></strong>.

One implementation detail worth telling: embedding retrieval sounds like it demands a pile of deep-learning infrastructure, but this project ran with **zero torch dependencies** — a 95MB bge-small-zh embedding model (ONNX format) plus onnxruntime; each of the 977 documents gets embedded once and stored to disk, and every query afterwards is a single matrix multiplication. At 977 documents, dedicated vector-search libraries like FAISS never get called to the stage — and note it is not a model but a lookup accelerator: embedding models like bge handle "translating text into coordinates," FAISS handles "finding nearest neighbors in an ocean of coordinates at instant speed," and at 977 documents numpy computes the exact answer across the whole library in milliseconds — an accelerator with nothing to accelerate. <span class="u-sketch"><strong>Don't let the phrase "vector database" intimidate you; first look at how big your library is.</strong></span>

**Notch three: top4 → top6**. Two more documents in the window, hit rate 73% → 80%, RAG 1.23. The first hints of diminishing returns — most of the two added documents answer no new questions; they just run along.

At this point, line up the five rounds of data and the matrix speaks for itself — every notch retrieval climbs, RAG climbs with it, and flat never budges:

| Setup | Retrieval hit rate | flat (closed-book) | RAG (open-book) |
|---|---|---|---|
| 0.6B + BM25 top2 | 30% | 0.43 | 0.43 |
| 4B + BM25 top2 | 30% | 0.63 | 0.63 |
| 4B + BM25 top4 | 47% | 0.60 | 0.87 |
| 4B + embedding top4 | 73% | 0.60 | 1.10 |
| 4B + embedding top6 | 80% | 0.60 | 1.23 |

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 320" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="Monotonic curve of retrieval hit rate against exam score: RAG climbs with the hit rate, flat stays constant">
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <!-- Axes -->
  <line x1="90" y1="250" x2="660" y2="250" stroke="#44403c" stroke-width="1.5"/>
  <line x1="90" y1="250" x2="90" y2="40" stroke="#44403c" stroke-width="1.5"/>
  <!-- y-axis ticks -->
  <g font-size="11" fill="#78716c">
    <text x="82" y="254" text-anchor="end">0</text>
    <text x="82" y="184" text-anchor="end">0.5</text>
    <text x="82" y="114" text-anchor="end">1.0</text>
    <text x="82" y="44" text-anchor="end">1.5</text>
  </g>
  <g stroke="#e7e5e4" stroke-width="1">
    <line x1="90" y1="180" x2="660" y2="180"/>
    <line x1="90" y1="110" x2="660" y2="110"/>
    <line x1="90" y1="40" x2="660" y2="40"/>
  </g>
  <!-- x-axis labels: the four hit rates -->
  <g font-size="11" fill="#78716c" text-anchor="middle">
    <text x="150" y="270">30%</text>
    <text x="270" y="270">47%</text>
    <text x="390" y="270">73%</text>
    <text x="510" y="270">83%</text>
  </g>
  <text x="375" y="298" font-size="12" fill="#78716c" text-anchor="middle">Retrieval hit rate (30% → 47% → 73% → 83%)</text>
  <!-- The flat constant line -->
  <line x1="150" y1="166" x2="510" y2="166" stroke="#a8a29e" stroke-width="2" stroke-dasharray="5,4"/>
  <g font-size="12" fill="#a8a29e">
    <text x="525" y="162">flat</text>
    <text x="525" y="178">constant at ~0.6</text>
  </g>
  <!-- The RAG monotonic climb -->
  <polyline points="150,166 270,124 390,80 510,53" fill="none" stroke="#d97706" stroke-width="2.5"/>
  <g fill="#d97706">
    <circle cx="150" cy="166" r="4"/>
    <circle cx="270" cy="124" r="4"/>
    <circle cx="390" cy="80" r="4"/>
    <circle cx="510" cy="53" r="4"/>
  </g>
  <g font-size="12" fill="#d97706" font-weight="600">
    <text x="150" y="152" text-anchor="middle">0.63</text>
    <text x="270" y="110" text-anchor="middle">0.87</text>
    <text x="390" y="66" text-anchor="middle">1.10</text>
    <text x="510" y="40" text-anchor="middle">1.27</text>
  </g>
  <g font-size="12" fill="#d97706">
    <text x="525" y="57">RAG</text>
    <text x="525" y="73">monotonic climb</text>
  </g>
</svg>
</div>

This chart is the hinge of the whole post: **the RAG score is a function of the hit rate — every notch the hit rate climbs, it climbs with it, from 0.63 all the way to 1.27; and flat's dashed line never moves from start to finish, pinned near 0.6**. It jumped once when the base became 4B (0.43→0.63) and after that never stirred again — the rank-8 LoRA sticky note is full, and full is full. The two variables' contributions get pulled completely apart on this chart: <span class="u-sketch"><strong>model capability sets flat's starting point; retrieval quality sets RAG's slope</strong></span>.

Attentive readers may have noticed that the chart's last point (83%, 1.27) has not yet appeared in the table — that's the final act of the retrieval story: fusing the two retrieval routes. As the headliner it earns its own section.

## So — Fine-Tuning or Retrieval?

First, compress the five rounds into one conclusion: **"fine-tuning vs retrieval" is a pseudo-question — the two manage different links in the chain that produces answer quality, and the real relationship is <mark>multiplicative</mark>, not a pick between two**.

- <span class="u-sketch"><strong>Fine-tuning manages "reading well and answering in voice"</strong></span>: in the 4B round, flat and RAG each gained 0.20 — the model got stronger, and both routes benefited at once. It decides how much you can squeeze out of a document once you hold it, and whether you can generalize well enough to fall back on when there is no document.
- <span class="u-sketch"><strong>Retrieval manages "getting hold of what should be gotten"</strong></span>: at a 30% hit rate, even a 4B has readable material for only 30% of the questions; lift it to 73% and the same 4B instantly gains 0.47. It decides whether a question gets an admission ticket at all.

Think back to the Airbnb paper from Part 2 — it said "RAG beats baking knowledge into the weights," we followed it, reproduced the tie, and doubted the conclusion. Only with this matrix in hand does the premise under which the paper holds become visible: **they ran a production-grade retriever**. In systems where the hit rate already sits at eight or nine out of ten, retrieval really is the first choice; if your retriever scores 30, fix retrieval first, then debate routes. Whether someone else's conclusion carries its premises matters more than the conclusion itself.

One counterintuitive takeaway deserves a footing of its own: **flat's constant 0.6 dashed line is the most informative failure in the entire experiment**. It proves the capacity of a rank-8 LoRA is a real, hard ceiling no base model can punch through. Breaking it means raising the rank, and raising the rank drifts you toward full fine-tuning's cost curve... In the knowledge-injection scenario, fine-tuning's economics are born worse than retrieval's. That is worth far more than "RAG won," because it explains **why it won**.

<div class="takeaway">

"Fine-tuning vs retrieval" is a pseudo-question: model capability sets flat's starting point, retrieval quality sets RAG's slope — the answer is a product, not a pick. Whether a conclusion carries its premises matters more than the conclusion itself.

</div>

## The Last Notch: Two Retrieval Librarians on One Stage

Embedding retrieval is not the endpoint. Look at the questions it still drops and they share one trait: all of them are **change/exception scenarios** — "full refund for a listing that doesn't match the photos," "identity changes," "bank card cancellation." The keywords in the query ("full refund," "cancellation") don't line up with the knowledge base article titles' wording, and even semantic retrieval drifts.

But this is exactly BM25's home turf: it understands no semantics, yet it is near-obsessive about **exact matches on the page** — if the characters of "cancellation" appear in some document, it finds that document every single time. In other words, the two routes' dropped questions happen to be disjoint: the lexical questions embedding misses, BM25 fishes back; the semantic questions BM25 misses, embedding catches cleanly. **They are not rivals; they are complements.**

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, sans-serif" role="img" aria-label="Hybrid retrieval: embeddings and BM25 each produce a ranked list, fused and re-ranked by RRF">
  <rect width="100%" height="100%" fill="#faf9f6" rx="10"/>
  <defs>
    <marker id="arr3" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
    <marker id="arr4" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#d97706"/>
    </marker>
  </defs>
  <!-- Left: embedding retrieval -->
  <rect x="50" y="40" width="200" height="86" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="150" y="66" font-size="14" font-weight="600" fill="#44403c" text-anchor="middle">Embedding retrieval</text>
  <text x="150" y="88" font-size="12" fill="#78716c" text-anchor="middle">finds by meaning · semantic pairing</text>
  <text x="150" y="110" font-size="11" fill="#d97706" text-anchor="middle">Catches: tantrum → child emotions</text>
  <!-- Right: BM25 -->
  <rect x="470" y="40" width="200" height="86" rx="8" fill="#ffffff" stroke="#44403c" stroke-width="1.5"/>
  <text x="570" y="66" font-size="14" font-weight="600" fill="#44403c" text-anchor="middle">BM25</text>
  <text x="570" y="88" font-size="12" fill="#78716c" text-anchor="middle">finds by spelling · exact match</text>
  <text x="570" y="110" font-size="11" fill="#d97706" text-anchor="middle">Catches: cancel → cancellation flow</text>
  <!-- Merge arrows: the lines enter the top of the RRF box at two separate points -->
  <path d="M 150 126 L 150 158 L 330 158 L 330 172" fill="none" stroke="#78716c" stroke-width="1.5" marker-end="url(#arr3)"/>
  <path d="M 570 126 L 570 158 L 390 158 L 390 172" fill="none" stroke="#78716c" stroke-width="1.5" marker-end="url(#arr3)"/>
  <!-- The RRF fusion box -->
  <rect x="270" y="172" width="180" height="56" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
  <text x="360" y="196" font-size="14" font-weight="600" fill="#92400e" text-anchor="middle">RRF fusion</text>
  <text x="360" y="215" font-size="11" fill="#92400e" text-anchor="middle">high on both lists → ranked higher</text>
  <!-- Output arrow -->
  <line x1="360" y1="228" x2="360" y2="248" stroke="#d97706" stroke-width="1.5" marker-end="url(#arr4)"/>
  <!-- Output -->
  <text x="360" y="272" font-size="12" fill="#44403c" text-anchor="middle">Fused top4 — hit rate 73% → 83%, not one parameter to tune</text>
  <!-- Side note -->
  <text x="360" y="30" font-size="11" fill="#a8a29e" text-anchor="middle">Two librarians: one knows what you want, one remembers which row holds the book</text>
</svg>
</div>

The fusion runs on <mark>RRF</mark> (Reciprocal Rank Fusion), which sounds arcane and works by an earthy recipe: let embedding retrieval and BM25 each produce a ranked list, then score by "reciprocal rank" — a document ranked 1st on either list earns 1/61 of a point, 2nd earns 1/62; add the two lists' scores together and re-sort. **A document that ranks high on both lists sits firmly at the top; one that shows up on only a single list still has a shot at staying on the roster**. Not a single hand-tuned weight in the whole process — which is exactly why it beats "take a weighted average of the two scores": the performance is free, and no tuning debt comes with it.

Retake the same exam: hit rate at top4 rose from 73% to <strong><span class="hl-data">83%</span></strong> (top6 rose to 87%, with nothing lost at the top), and RAG surged to <strong><span class="hl-data">1.27</span></strong> — a new high across the board, and it did so with a smaller window than embedding top6 (top4), so the value for money is actually better. Zero-score questions dropped from 5 to 4.

**Those remaining 4 zero-score questions are beyond the combined reach of both retrievers** — open them up and every one is the handling procedure for a "change/exception scenario"; the answer simply is not in the knowledge base. This is where retrieval repair ends: a retriever can only fish up what the library holds, and for what it doesn't, not even the gods can help. The right home for these 4 questions is not retrieval optimization but knowledge base operations — time to go ask the business owners to write the missing documents. <span class="u-sketch">Knowing where to stop and knowing how to continue are the same ability.</span>

<div class="takeaway">

A retriever can only fish up what the library holds: the zero-score questions belong not to retrieval optimization but to knowledge base operations — go ask the business owners to write the missing documents.

</div>

## A Footnote on the Way Out: Does DPO Still Work at 4B

Retrieval is wrapped up; on the way back I re-verified Part 2's other thread — DPO — on 4B as well. Zero code changes (the script was parameterized last time; swap the model path and run), the same 300 preference pairs reused, 200 steps in 283 seconds, with the results set next to Part 2's:

| Model | Preference accuracy (before → after) | Preference margin (before → after) |
|---|---|---|
| 0.6B (Part 2) | 53% → 97% | +150 → +310 |
| **4B (this post)** | 90% → **100%** | +232.6 → **+422.7** |

Put the two rows side by side and the pattern surfaces: <span class="u-sketch"><strong>the stronger the base, the higher the preference baseline</strong></span> — 0.6B shipped with a coin-flip sense of "good answer versus bad," while 4B ships with 90% judgment built in; even the margin starts nearly twice as high. So DPO's role at 4B has changed: not a comeback but **chewing through the last stretch of gristle** (90%→100%), grinding "mostly right" into "says it, does it." On the other flank, the division of labor — SFT shapes knowledge, DPO shapes the manner of speaking — reproduced unchanged at 4B: polish the speaking all you like, factual precision still leans on retrieval as the safety net. That is the boomerang Part 2 threw, and this post catches it with a matrix.

## Series Finale: The Three Parts, Read Together

By now, each part has turned in its assignment:

| Part | Model | What it teaches | The most valuable moment |
|---|---|---|---|
| 1 | 30M | Concepts: pretraining, SFT, LoRA, DPO — and **why priors matter** | Seeing fine-tuning's boundary only after three straight defeats |
| 2 | 0.6B | Process: evaluation first, multi-LoRA, orchestration, DPO | The hand-written DPO loop, 53%→97% |
| 3 | 4B | Judgment: variable isolation, the product relation, **knowing where to stop** | The flat dashed line pinned at 0.6 |

The stack keeps swelling across the three parts (30M → 0.6B → 4B), but the real takeaway is not that the models got bigger — it is <span class="u-sketch"><strong>every failure shrinks the search space of the next attempt</strong></span>: Part 1 taught "fine-tuning is futile without priors," Part 2 taught "DPO is sensitive to rejected-pair quality," Part 3 taught "averages lie, and retrieval carries premises." Every row in this catalog of pitfalls eliminates one direction the next time a new problem shows up — that is the entire meaning of the words "Hands-On MLE": not finished learning, but begun.

The usual accounting of spend and division of labor: every experiment ran on this MacBook, without one cent of GPU bill — the 4B quantized package is 2.26GB, the longest training run took 25 minutes, and evaluation was that 30-question exam retaken over and over. The code, the debugging, and the pit-stepping were still all closed-loop by AI; my work remained the same three things: asking the right question at kickoff, reading the report after the run, and pressing on the key turning points in the retrospective — plus writing this series for you to read. With three parts done, the most honest summary is: <span class="u-sketch"><strong>I have not become someone who can implement DPO from scratch, but I have become someone who can accept a DPO project</strong></span>. In an age when AI has driven the cost of "typing" toward zero, the latter may be the position most people should train for.

The series pauses here. The next stop is not chosen yet — maybe wiring these models into a real product and stirring, maybe a fresh topic to run alongside. If there's something you want to see, write in or say so in the comments.

## Sources & Further Reading

<div class="ref-list">

- [BAAI/bge-small-zh-v1.5](https://huggingface.co/BAAI/bge-small-zh-v1.5) — the Chinese embedding model (ONNX, 95MB)
- [facebookresearch/faiss](https://github.com/facebookresearch/faiss) — a vector lookup accelerator (not needed at this project's 977-document scale)
- G. V. Cormack et al. — [*Reciprocal Rank Fusion Outperforms Condorcet and Individual Rank Learning Methods*](https://dl.acm.org/doi/10.1145/1571941.1571949) (SIGIR 2009)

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
