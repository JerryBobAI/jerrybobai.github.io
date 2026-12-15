---
title: "Hands-On MLE 8: Stumping the KB"
pubDate: 2026-12-07T09:00
cover: /covers/blog-hands-on-mle-08.jpg
figure: sieve
tags: [MLE, RAG, evaluation, LLM]
summary: "12 hard questions attempted, only 2 truly hard: growing an eval set doesn't produce hard questions — it exposes the instrument's problems, layer by layer."
seoDescription: "12 hard questions attempted, only 2 truly hard — eval-set growth exposes the instrument's problems layer by layer. The full H-layer expansion experiment."
translatedFrom: /blog/hands-on-mle-08/
---

A quick orientation for readers entering here: as of Part 7, the experiment bench is a short-rental customer-support RAG — a knowledge base of 977 ICA structured help entries (each carries a number, and the model reports that number whenever it cites an entry), an eval set of 34 questions, a judge scoring 0/1/2, and questions split into four layers by the ability they probe: D detail precision, P procedural paths, C policy conditions, H hard-miss residue (questions the knowledge base genuinely cannot answer). Each layer has a baseline and a 0.34 noise band; only a drop past the baseline and beyond the noise band counts as a true regression. Every debt in this post settles on this instrument.

Part 7 closed by declaring the hands-on run finished — the remaining debts (H-layer expansion, real-ticket reflux, online A/B) were an operations-side long run to be written when new readings came in. This post is the first reading that long run brought back. The starting point is a loose end from Part 6 when the eval layer was built: the H layer held only 4 questions. With 4 questions, one band of judge grading jitter (1/3 of a point) swings the layer reading by 0.25 — <span class="u-sketch"><strong>H-layer readings are barely trustworthy</strong></span>. The battle itself was simple: expand H from 4 questions to 12 and let the layer reading stand firm.

Instead, the battle produced a string of readings nobody had planned.

## 1. Writing Questions Is Harder Than It Looks: Twelve Candidates, Two Truly Hard

Where do H-layer questions come from? The existing 4 are all "change-and-exception scenarios" — guest already booked, host edits the listing's contents; full refund because the place doesn't match the photos; shortening a monthly stay; payment card cancelled. Following that family tree I drafted 12 candidates in one go: flight losses after a host cancellation, locked out on arrival, asked to switch listings, wrong dates booked, cleaning-fee refunds, deposit held without evidence, early checkout, double booking, kicked out mid-stay, misleading description, typhoon making the place unlivable, undisclosed cameras.

Twelve scenarios, all of which I assumed "the knowledge base shouldn't be able to answer."

Then each question went through <span class="u-sketch">negative validation</span> — before labeling it H, first prove the knowledge base truly cannot answer it. Three procedures:

<div class="term-card">

**Negative validation**: run a question that "looks like a hard miss" through the existing retrieval first, confirm the knowledge base cannot supply the ammunition, and only then assign the layer. The cautionary tale is a pit Part 6 stepped in: the first layering run had 11 questions fall to a script's fallback default, producing a fake distribution — a classification layer must be genuinely covered, never "looks about right."

</div>

Procedure one is the **retrieval probe**: run all 12 candidates through the existing hybrid retrieval (vector + BM25 dual routes, RRF fusing the two rankings) and see what the top4 dredges back. Procedure two is the <mark>positive control</mark>: run the known 4 H questions through the same probe and record their hit patterns as the benchmark. That pattern is highly consistent: the top4 are all **nearby documents from the same topic domain** — for the "edit the reservation contents" question, what came back were itinerary changes, removing a guest, major-disruption cancellations, all neighbors in the "change" domain, with the target clause absent from every one. Judgment now has a hard standard: if a new question's probe **dredges back the target clause itself** (for the "locked out" question, the top3 were all dedicated articles on check-in and door access), the knowledge base can answer — pass; <span class="u-sketch">only when the **top4 is packed with same-topic neighbors and the target clause is missing** does the pattern match the positive control and qualify for procedure three</span>. Procedure three is **full-text adjudication**: borderline questions don't get settled by the probe — grep the KB's full text for keywords, then read the hit documents' entry-level content.

Three procedures run, the 12 candidates' destinations:

<div class="fig-scroll">
<svg style="min-width:860px" viewBox="0 0 860 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Negative validation funnel" style="width:100%;height:auto;background:#faf9f6;border-radius:10px;shape-rendering:geometricPrecision">
  <rect x="0.5" y="0.5" width="859" height="299" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" rx="10"/>
  <text x="30" y="40" font-size="16" font-weight="600" fill="#44403c">Negative validation, three procedures: where the 12 candidates landed</text>
  <rect x="200" y="56" width="460" height="34" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" rx="6"/>
  <text x="430" y="78" font-size="13" fill="#44403c" text-anchor="middle" font-weight="600">12 candidate questions (all "look like" hard misses)</text>
  <path d="M 320 96 L 280 130 L 340 130 L 340 96 Z" fill="#d6d3cd"/>
  <path d="M 430 96 L 430 130 L 430 130 L 430 96 Z" fill="#d6d3cd"/>
  <path d="M 540 96 L 520 130 L 580 130 L 580 96 Z" fill="#d6d3cd"/>
  <text x="90" y="118" font-size="10.5" fill="#78716c">(1) Retrieval probe</text>
  <text x="90" y="132" font-size="10.5" fill="#78716c">(run through hybrid retrieval)</text>
  <text x="640" y="118" font-size="10.5" fill="#78716c">(2) Positive control</text>
  <text x="640" y="132" font-size="10.5" fill="#78716c">(pattern-checked against the known 4 H questions)</text>
  <rect x="200" y="136" width="460" height="30" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" rx="6"/>
  <text x="430" y="156" font-size="12" fill="#44403c" text-anchor="middle">(3) Full-text adjudication (grep the KB + read each rule)</text>
  <path d="M 250 172 L 250 210 L 200 210 L 200 226" fill="none" stroke="#d6d3cd" stroke-width="1.5"/>
  <path d="M 430 172 L 430 226" fill="none" stroke="#d6d3cd" stroke-width="1.5"/>
  <path d="M 610 172 L 610 210 L 660 210 L 660 226" fill="none" stroke="#d6d3cd" stroke-width="1.5"/>
  <rect x="120" y="226" width="160" height="46" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" rx="8"/>
  <text x="200" y="246" font-size="13" fill="#7e4630" text-anchor="middle" font-weight="600">2 true hard misses (H)</text>
  <text x="200" y="264" font-size="10" fill="#7e4630" text-anchor="middle">flight losses · kicked out mid-stay</text>
  <rect x="350" y="226" width="160" height="46" fill="#f2e7d2" rx="8"/>
  <text x="430" y="246" font-size="13" fill="#7e4630" text-anchor="middle" font-weight="600">7 policy questions (C)</text>
  <text x="430" y="264" font-size="10" fill="#7e4630" text-anchor="middle">includes 3 live retrieval-failure specimens</text>
  <rect x="580" y="226" width="160" height="46" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" rx="8"/>
  <text x="660" y="246" font-size="13" fill="#44403c" text-anchor="middle" font-weight="600">3 procedural questions (P)</text>
  <text x="660" y="264" font-size="10" fill="#78716c" text-anchor="middle">door access · switching listings · wrong dates</text>
  <text x="30" y="292" font-size="11" fill="#78716c">10/12 answered by the knowledge base — question-writing measures the KB's coverage</text>
</svg>
</div>

| Destination | Count | Examples |
|---|---|---|
| True H (no KB clause) | **2** | who pays chained flight losses; the already-paid costs beyond the remaining rent after being kicked out mid-stay |
| C (a policy rule exists) | 7 | deposits require evidence; early-checkout refunds; typhoons count as major disruption events |
| P (a dedicated article exists) | 3 | locked out? check the check-in guide first; wrong dates — contact the host immediately |

<span class="hl-data">Only 2 of the 12 are true hard misses — 17%</span>. The remaining ten were all answered by the knowledge base.

The two true hard misses share one more trait: <span class="u-sketch"><strong>both ask about money beyond the platform's boundary</strong></span>. Flight losses are the airline side's money; the KB's policy documents stop at "the consequences of a host cancellation," and not one says who covers consequential losses off-platform. The kicked-out-mid-stay question asks how costs already paid beyond the remaining rent get settled, and policy is equally silent. Look back at the ten that got answered: all variants of standard on-platform procedures — door access has the check-in guide, wrong dates have the changes article, refunds have the cancellation policy. Aim the question-writing searchlight inside platform procedures and no matter how you vary it you get C and P; <mark>aim outside the boundary of policy coverage, and true H shows up</mark>. That is the most valuable criterion this question-writing battle taught.

<div class="takeaway">To write hard exam questions you must first get past the knowledge base — the question-writing process measures not the model but the KB's coverage.</div>

The most valuable finds inside that 17% are three "<mark>live specimens</mark>": deposits held without evidence, early checkout, misleading description — negative validation found the knowledge base **plainly has** the matching rules (the deposit rule sits right in the payment-transparency policy: a host withholding a deposit must provide a written explanation and evidence), yet the probe's top4 fished back not one of them. The knowledge is in the library; retrieval cannot reach it. These three questions became this post's most important experimental material.

## 2. The New Baseline: the C Layer Collapses

The 12 questions entered the set per their adjudications: eval set 34→46 questions. Rerun the baseline (the retrieval-augmented rag route plus the bare-model flat control); the four layer readings:

| Layer | Questions | Old baseline | New reading | Change |
|---|---|---|---|---|
| D detail | 7 | 1.29 | 1.29 | unmoved (no questions added) |
| P procedural | 18 | 1.33 | 1.33 | flat |
| C policy | 14 | 1.43 | **0.93** | **-0.50, collapsed** |
| H hard miss | 7 | 0.75 | 0.71 | in-band |

Global average 1.109; the flat control on the new 12 questions managed only <span class="hl-data">0.25</span> — the bare model genuinely cannot answer these scenarios.

P steady, H moving slightly in-band — only C collapsed. Pull it apart: the 7 newly added C questions averaged just <span class="hl-data">0.43</span> (4 of the 7 scored 0), dragging the old C questions' 1.43 down to 0.93. And in the old baseline C had been the highest layer on the board — policy-condition questions have structured rule text, so a retrieval hit answers well.

The collapse splits into three causes. The three live specimens (knowledge in the library, top4 can't fish it) scored 0/1/0. For double booking — should the host cooperate with the cancellation — the correct clause requires combining two documents (the consequences of a host's last-minute cancellation + the guest cancellation refund rules), and the model failed to assemble them. The most wronged is the cleaning-fee question: the probe plainly fished back the cleaning-fee refund article, yet in the official baseline run it fell out of the top4.

That last cause is not the model's problem but the instrument's — this post's biggest surprise, saved for Section 5. First back to the three live specimens: the knowledge is in the library and retrieval cannot reach it — how far out of reach, exactly?

## 3. Retrieval Failure Is a Gradient

I dissected the three live specimens: locating the target document's position at every stage of the retrieval pipeline. The targets: the deposit policy (the payment-transparency article), the cancellation refund rules, and the description-mismatch policy.

<div class="fig-scroll">
<svg style="min-width:860px" viewBox="0 0 860 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Retrieval-failure gradient, three depths" style="width:100%;height:auto;background:#faf9f6;border-radius:10px;shape-rendering:geometricPrecision">
  <rect x="0.5" y="0.5" width="859" height="329" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" rx="10"/>
  <text x="30" y="42" font-size="16" font-weight="600" fill="#44403c">Three live specimens, stuck at three depths</text>
  <text x="30" y="62" font-size="11" fill="#78716c">The target document's position at each stage of the retrieval pipeline (977-document KB)</text>
  <text x="60" y="98" font-size="12" fill="#44403c" font-weight="600">Deposit policy</text>
  <rect x="170" y="84" width="620" height="22" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" rx="6"/>
  <rect x="170" y="84" width="86" height="22" fill="#f2e7d2" rx="6"/>
  <text x="176" y="99" font-size="10" fill="#7e4630">vector route: missed</text>
  <rect x="262" y="84" width="120" height="22" fill="#f2e7d2" rx="6"/>
  <text x="268" y="99" font-size="10" fill="#7e4630">BM25 route: ranked 6 ✓</text>
  <text x="392" y="99" font-size="10" fill="#78716c">ranked 12 after fusion — squeaked into the rerank pool; the reranker didn't pick it</text>
  <text x="60" y="148" font-size="12" fill="#44403c" font-weight="600">Cancellation refund rules</text>
  <rect x="170" y="134" width="620" height="22" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" rx="6"/>
  <rect x="170" y="134" width="230" height="22" fill="#f2e7d2" rx="6"/>
  <text x="176" y="149" font-size="10" fill="#7e4630">vector route: missed | BM25 route: missed</text>
  <text x="408" y="149" font-size="10" fill="#78716c">ranked 16 after fusion — out of the pool; rerank never sees it</text>
  <text x="60" y="198" font-size="12" fill="#44403c" font-weight="600">Description-mismatch policy</text>
  <rect x="170" y="184" width="620" height="22" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" rx="6"/>
  <rect x="170" y="184" width="330" height="22" fill="#f2e7d2" rx="6"/>
  <text x="176" y="199" font-size="10" fill="#7e4630">vector route: missed | BM25 route: missed</text>
  <text x="508" y="199" font-size="10" fill="#78716c">missed across the entire fused top24</text>
  <rect x="30" y="232" width="800" height="1" fill="#d6d3cd"/>
  <text x="30" y="262" font-size="12" fill="#44403c" font-weight="600">How to read it</text>
  <text x="30" y="286" font-size="11.5" fill="#44403c">All are "knowledge in the library," yet some are stuck at the rerank layer (borderline, one reranker whim away), some at the recall layer</text>
  <text x="30" y="306" font-size="11.5" fill="#44403c">(out of the pool, rerank powerless), and some missed by both routes (utterly unreachable).</text>
</svg>
</div>

<span class="u-sketch">"Knowledge in the library" is not the same as "retrieval can reach it" — and the ways of not reaching it are not one but a gradient</span>: squeaking in, just missing the pool, missed by both routes. Part 7 split failure into "fixable" and "structural"; this post drills that classification one level deeper: <mark>retrieval failure itself divides further — ranking-layer failure and recall-layer failure have different root causes and different prescriptions</mark>.

<div class="term-card">

**Recall failure vs ranking failure**: <mark>recall failure</mark> = the target document never entered the candidate pool at all (widening the window won't fish it out; you need a different retriever or more knowledge); <mark>ranking failure</mark> = the document entered the pool but ranks low (the rerank layer has a chance to save it). How to tell them apart: check the target document's exact position in the fused pool — this time the deposit document ranked 12th, the refund document 16th, and the description-mismatch document beyond 24th; three questions, three depths.

</div>

## 4. Rerank Only Saves the Borderline Ones

Since failure comes in gradient layers, take Part 7's built rerank layer (fusion pool widened to top12, the 4B model picking 4 by intent) and run a control experiment on the three live specimens:

| Live specimen | Baseline rag | After rerank | The target document's fate |
|---|---|---|---|
| Deposit needs evidence | 0 | **1** (+1) | ranked 12, in the pool — the reranker didn't pick it |
| Early checkout | 1 | **0** (-1) | ranked 16, out of the pool |
| Misleading description | 0 | 0 | missed across the entire top24 |

For the deposit question's gained point I checked which documents rerank hit — not the deposit policy but "how to handle a damage compensation request after guest damage" and "the host property-protection deposit." <mark>The score rose without curing the root</mark>: from the damage-compensation procedure the model assembled a partial clause — "holding a deposit requires damage evidence" — and the judge gave 1, but the precise rule text (written explanation + evidence + a 7-day refund deadline) still never entered the context. The early-checkout question fared worse: the document rerank swapped in dragged the previously half-right answer astray, 1→0.

The one-line conclusion: <span class="u-sketch">the rerank layer saves only the borderline; it cannot save the out-of-pool</span>. Saving out-of-pool questions takes widening the recall window (top12→top24, doubling the latency cost) or fixing the retriever at the source — no longer pipeline tuning but knowledge-base content engineering. Part 7's closing verdict said "the debt's home is on the KB side"; this post re-verifies it with three live specimens.

## 5. The Instrument Drifts Too

The cleaning-fee question's 0 deserves its own paragraph. When the negative-validation probe ran, the cleaning-fee refund article sat solidly in the top4; when the official baseline ran, it fell out of the top4, and the model could only answer "we suggest contacting customer support" — 0.

Same question, same retriever, two runs — different retrieval results. Tracing the root: BM25 scoring iterates over the set of query terms and sums as it goes, and a set's iteration order differs across processes (Python's hash randomization). Change the summation order of floating-point numbers and a few documents' scores flip in the third or fourth decimal; flip the ranking and borderline documents drift in and out.

In other words, <mark>this instrument's retrieval layer carries built-in cross-process noise</mark> — any document stuck at the ranking edge drifts in or out of a run by luck. The cleaning-fee article was this run's victim; next time it might be another question. It didn't contaminate this post's conclusions (baseline and control ran in the same process, self-consistent), but <span class="u-sketch">every reading at a "borderline" position must be read against this backdrop</span>. The fix is easy (sort before iterating); the cost is rerunning the 46-question baseline — that debt is booked in the experiment ledger, no rush.

<div class="takeaway">Run evals long enough and you learn: the instrument errs just like the system under test — and the instrument's errors look almost exactly like the system's.</div>

## 6. Growing an Eval Set: What Actually Grows

Time to settle. The battle's original target was "expand the H layer to 12 questions." The tally:

- **H layer 4→7 questions** (2 true hard misses entered, plus 1 question added to the bank earlier but never tagged with a layer, now tagged and rejoining); layer-average jitter drops from 0.25 to <span class="hl-data">0.143</span> — the reading isn't fully planted yet, but far more believable than before
- **C layer 7→14**, P layer 12→18 — the other two layers bulked up along the way
- **New baseline**: D 1.29 / P 1.33 / C 0.93 / H 0.71, global 1.109
- **Three live retrieval-failure specimens**: a full dissection of "retrieval failure is a gradient"
- **One instrument defect**: retrieval drift, logged for repair

The target wasn't met, but the output exceeds it. Looking back, <span class="u-sketch">the true yield of growing an eval set is not the new questions but the way mining them and running baselines shines a light through the instrument's problems, layer by layer</span>: the KB's coverage (ten candidates answered), the depth of retrieval recall (borderline / out-of-pool / all-miss), the rerank layer's capability boundary (it saves the borderline), the instrument's own noise (retrieval drift). None of these layers was what we set out to measure; each is worth more than what we set out to measure.

<div class="takeaway">Hard questions aren't written into being; they're measured into being — the process of writing 12 hard questions measured the KB's boundary, the retriever's gradient, and the instrument's own shadow.</div>

This post opens no new debts. The source-level rescue of the two out-of-pool specimens (KB content engineering + retriever rework) and the retrieval-drift fix stay logged in the experiment ledger — whenever we circle back to repair them, the ledger will be there. The series has walked from the 30M concepts layer to here, and the settleable debts are settled: the capability inventory complete, the production paperwork complete, the eval gates complete, the numbers turned from "other people's" into "my own." This thread is closed.

## Sources & Further Reading

<div class="ref-list">

- Airbnb — ICA structured knowledge entries (cited in Part 2) — the entire corpus of this post's knowledge base and probe, 977 entries
- Part 6, "Numbers of My Own" — the four-layer split and the 0.34 noise-band gate
- Part 7, "Closing the Books" — the rerank layer (run2-run4) and the "debt's home is on the KB side" ruling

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
| 7 | [Deep-water construction](/en/blog/hands-on-mle-07/) | All debts settled: six runs, four gate blocks; distortion in three shapes; the pipeline in four states; 1.4% hallucinated citations |
| **8** | **Eval-set growth** | **12 hard questions set, only 2 survived; retrieval failure is a gradient** |

</div>
