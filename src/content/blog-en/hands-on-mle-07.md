---
title: "Hands-On MLE 7: Closing the Books"
pubDate: 2026-12-02T10:00:00
cover: /covers/blog-hands-on-mle-07.jpg
figure: hub
tags: [MLE, productionization, evaluation, RAG, hands-on]
summary: "Four debts from Part 6, all settled here: six runs, four gate blocks, 18 distorted phrasings, four pipeline states, 208 answers — and an unexpected verdict."
seoDescription: "The four debts from Part 6, settled: six runs, four gate blocks, the eval set's optimistic bias, a minimal policy-update loop, 1.4% hallucinated citations."
translatedFrom: /blog/hands-on-mle-07/
---

## It Starts with a Tab

Part 6's ending hung four debts: two fixable failures still awaiting construction, why simulated users distort, how to adjudicate responsibility for fabricated policy, and how to build the policy-update pipeline. This post finishes all of them — more than finishes: each one is accepted against the rules Part 6 laid down. Changes must pass the gate (a layer average dropping more than <span class="hl-data">0.34</span> is a FAIL; any new zero-score question is a RED), readings must land on specific questions, and conclusions must point to exact rows.

A quick-read card first, for readers entering from this post: as of Part 6, the experiment bench is a short-rental customer-support RAG — the knowledge base is the ICA structured help entries proposed by the Airbnb team (each carries a number, and the model reports that number whenever it cites an entry), the eval set is 34 questions, the judge scores 0/1/2, and questions split into four layers by the ability they probe — D detail precision, P procedural paths, C policy conditions, H hard-miss residue — each layer with its own noise-band gate. All four debts in this post settle on this one instrument.

First, the ending of the opening debt, because it departed from expectations: <span class="u-sketch"><strong>the fix was found, but it cannot ship</strong></span>. Six runs of iteration and four gate blocks bought one verdict — this debt's final home is not on the pipeline side but the KB side. That verdict is worth more than "fixed"; the story starts at the root cause.

## Battle One: Settling the "Fixable" Debt

### The Root Cause and the Ledger

Part 6's experiment four classified v1's four zero-score questions into two diseases: **<mark>the led-astray type</mark>** (v1-4 property filtering, v1-12 local regulations — the correct document sits right there in the recalled top-4 context, but a thematically similar other document ranks first, and generation gets led astray) and **<mark>the missed-recall type</mark>** (v1-2 changing a reservation, v1-9 shortening a monthly stay — the correct document drops out of the context entirely). The shared root cause of both is the wording trap: the generic verbs of colloquial customer phrasing collide with the intent wording of the KB documents — the document says "editing local regulations," the customer asks "how do I fix wrong content."

The "fixable" classification came from the variant probe: ask the same thing in different words (v2b, v2d) and retrieval instantly hits the correct document, answers scoring full marks. The knowledge is in the library; only the phrasing was leading it astray. So battle seven's construction target is very concrete: **find a fix that cashes the source questions from 0 up to 2 while the sentinel holds the other 32 questions regression-free**.

### Fix One: Let the LLM Rerank (Four Runs, All Dead)

The most direct fix: widen the retrieval pool from 4 documents to 12, let Qwen3-4B act as the reranker, and pick 4 by intent fit to enter the context. The four-run iteration table:

| Run | Fix | Result | Gate |
|---|---|---|---|
| run1 | Rerun the pipeline as-is | Layer readings all in-band, but single-question scores wobble 1↔2 | (control run) |
| run2 | Rerank v1 | Two parsing bugs, all 34 questions fall back | (invalid run) |
| run3 | Rerank, IDs only, no content | Reranker ranks blind, invents ICA clauses | P -0.47 FAIL, zero 4→9 RED |
| run4 | Rerank, fed intent descriptions | Trap question fixed, another batch collapses | C -0.71 FAIL, zero 4→8 RED |

run1 was an accidental but important control: not one line of pipeline code changed, yet the judge's readings still drifted — the same set of answers can grade a band apart across two scorings. This set the yardstick for every reading that follows: <span class="u-sketch"><strong>±1 band on a single question is grading noise; a layer average moving within ±0.34 counts as unmoved</strong></span>.

run3's death carried the most teaching value: I gave the reranker a candidate list of document numbers with no content, and the model ranked blind off "document 4130, document 4280" — the generated answers began citing clauses that don't exist. <span class="u-sketch"><strong>The fix itself introduced new fabrication.</strong></span> run4 fed intent descriptions and the wording trap was fixed (v1-9 0→2), but the C layer collapsed by 0.71 — the reranker gets itchy fingers even on trap-free questions, reordering, and every reorder breaks one. The net verdict of four runs: <span class="u-sketch"><strong>a 4B reranker has a negative net effect</strong></span>.

### Fix Two: Detour into Query Rewriting (run5 — First All-Green, but Zero Goes Red)

Reranking picks within the retrieval results; the alternative is changing things before retrieval — rewrite the colloquial phrasing into a retrieval-friendly query, retrieve on that, and generate from the customer's original words. run5's readings were the first all-green layer readings across the six runs: <span class="hl-data">D +0.14 / P -0.20 / C -0.14 / H +0.20</span>, all in-band; global average 1.29→1.24. Three of the four source questions cashed in: v1-9 0→2, v1-12 0→2, v1-4 0→1.

But the gate blocked it: zero-score questions 4→5. The new zero is v2-9 — the monthly-stay-shortening variant, a baseline 1 that rewriting dragged to 0. Look at the rewrites of these two questions, the most revealing pair of the whole post:

| Question | Customer phrasing | Rewriter output | Top retrieval hit | Score |
|---|---|---|---|---|
| v1-9 | Want to shorten a monthly stay to within 27 nights — what happens? | How to shorten the rental term in a tenancy contract | hits the right document | 0→**2** |
| v2-9 | Shortening a monthly stay to 20 nights midway — how much rent do I pay? | Rent settlement · early termination of monthly stay · 20-night cost calculation | led astray | 1→**0** |

The same "shortening a monthly stay" scenario, two phrasings, and the rewriter produces rewrites pointing in two directions — one toward "shorten the rental term," one toward "early termination." The rewriter is itself a small LLM guessing "what is the customer really asking," and getting it right or wrong is entirely its own judgment. The price of fixing the wording trap is <span class="u-sketch"><strong>swapping one uncontrollable (the customer's phrasing) for two not-quite-controllable ones (the customer's phrasing plus the rewriter's guess)</strong></span>.

### Fix Three: Dual-Route Fusion (run6 — the Gate's Fourth Block)

The symptom-matched closing fix: the original query on one route, the rewritten query on another, retrieve on both and fuse the top 4 — a runaway rewrite gets diluted by the original route's rankings. run6's readings verified the design intent: v2-9's top retrieval hit moved from the misleading document back to the correct one. But the generation side leaked points elsewhere: 4 questions that had scored 1 fell to 0 (answer details shift with the context combination), zero 4→6, the gate's fourth RED.

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 330" role="img" aria-label="Six-run iteration table: run3 and run4 layer averages FAIL, run5 and run6 zero red, the gate blocked four times">
  <rect width="720" height="330" rx="10" fill="#faf9f6"/>
  <text x="360" y="34" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">Six runs: four gate blocks (layer drop over 0.34 FAIL · a new zero RED)</text>
  <rect x="60" y="52" width="26" height="34" rx="8" fill="#a8a29e"/>
  <text x="98" y="66" font-size="11.5" font-weight="600" fill="#44403c">run1 · rerun as-is</text>
  <text x="98" y="80" font-size="10.5" fill="#78716c">the judge noise band, empirically: the same answer grades 1↔2</text>
  <text x="640" y="73" font-size="11" fill="#78716c" text-anchor="end">control</text>
  <rect x="60" y="94" width="26" height="34" rx="8" fill="#a8a29e"/>
  <text x="98" y="108" font-size="11.5" font-weight="600" fill="#44403c">run2 · rerank v1</text>
  <text x="98" y="122" font-size="10.5" fill="#78716c">two parsing bugs, 34/34 fall back — an invalid run</text>
  <text x="640" y="115" font-size="11" fill="#78716c" text-anchor="end">voided</text>
  <rect x="60" y="136" width="26" height="34" rx="8" fill="#9a3412"/>
  <text x="98" y="150" font-size="11.5" font-weight="600" fill="#44403c">run3 · rerank, IDs only</text>
  <text x="98" y="164" font-size="10.5" fill="#78716c">the reranker ranks blind; answers invent ICA clauses</text>
  <text x="640" y="157" font-size="11" font-weight="600" fill="#9a3412" text-anchor="end">P -0.47 FAIL · zero 4→9 RED</text>
  <rect x="60" y="178" width="26" height="34" rx="8" fill="#9a3412"/>
  <text x="98" y="192" font-size="11.5" font-weight="600" fill="#44403c">run4 · rerank, fed intent descriptions</text>
  <text x="98" y="206" font-size="10.5" fill="#78716c">fixed the trap question, collapsed another batch (whack-a-mole)</text>
  <text x="640" y="199" font-size="11" font-weight="600" fill="#9a3412" text-anchor="end">C -0.71 FAIL · zero 4→8 RED</text>
  <rect x="60" y="220" width="26" height="34" rx="8" fill="#b45309"/>
  <text x="98" y="234" font-size="11.5" font-weight="600" fill="#44403c">run5 · query rewriting</text>
  <text x="98" y="248" font-size="10.5" fill="#78716c">all four layers in-band for the first time; 3/4 source questions cashed; v2-9 led astray</text>
  <text x="640" y="241" font-size="11" font-weight="600" fill="#b45309" text-anchor="end">layers all OK · zero 4→5 RED</text>
  <rect x="60" y="262" width="26" height="34" rx="8" fill="#9a3412"/>
  <text x="98" y="276" font-size="11.5" font-weight="600" fill="#44403c">run6 · dual-route fusion</text>
  <text x="98" y="290" font-size="10.5" fill="#78716c">v2-9's retrieval repaired, 4 questions leak points elsewhere — the cost moved house</text>
  <text x="640" y="283" font-size="11" font-weight="600" fill="#9a3412" text-anchor="end">layers all OK · zero 4→6 RED</text>
  <text x="360" y="316" font-size="11" fill="#78716c" text-anchor="middle">not one run passed the gate: run3/run4 would make production worse; run5/run6's repair power is real, and so is its cost</text>
</svg>
</div>

### Reconciling the Account

The final reconciliation of the six runs against Part 6's bill:

| Debt | Part 6's charge | Part 7's outcome |
|---|---|---|
| v2b source question (property filtering) | 0, fixable | 0→1, half cashed |
| v2d source question (local regulations) | 0, fixable | 0→2, fully cashed |
| v2c source question (monthly stay shortened) | 0, classified "structural" | 0→2, **the structural classification overturned** |
| v2a source question (changing a reservation) | 0, partially improved | still 0 |
| The sentinel | the other 32 questions hold | not held (zero 4→5/6); the gate blocked the fix |

Two sentences summarize. The first is the unexpected gain: the v2c source question was fixed from 0 to 2 by query rewriting — the rewritten phrasing hit the correct document Part 6 never found (the 30-day room-price rule after a change). Part 6's "<mark>KB hard miss</mark>" verdict came too early: the knowledge is in the library — two generations of phrasings simply failed to dredge it out. <span class="u-sketch">Fixable and structural are properties of the phrasing, not of the question</span> — the same scenario, asked a different way, can move between the two realms. The variant probe measures whether a phrasing is fixable, not whether a question is.

The second sentence is the collection verdict: the fix (query rewriting) has real repair power (3/4 source questions improved, all four layers in-band), but the sentinel cannot hold — in every version, some question slides from "partly right" to "utterly wrong." By Part 6's red line, it cannot ship. This debt's home is not on the pipeline side: covering colloquial phrasings with the KB documents' intent wording is content engineering; adding an uncontrollable black-box guesser to the pipeline is trading an old risk for a new one. <span class="u-sketch"><strong>The fixable debt's conclusion: this is not how it should be fixed.</strong></span>

<div class="takeaway">

A fix having repair power is not the same as being shippable — what the gate blocks is not failure but trading an old risk for a new one; the fixable debt finally gets booked to content engineering on the KB side.

</div>

## Deep Water One: Why Simulated Users Distort

Part 5 cited Lyft's lesson: their simulated users were too polite, inflating the deflection rate. Part 6's judge calibration took human grading as the ground truth, while simulated users have no human truth at all — this post quantifies it from another angle: <span class="u-sketch"><strong>the eval set itself is distorted</strong></span>. The 30 quiz questions are all phrased by me — grammatically complete, information up front, no emotion — that's the <mark>examiner's phrasing</mark>, not the user's.

Run the experiment against Lyft's grain, only reversed: take 6 baseline full-mark questions (steady ones the rag route scores 2 on) and use the local 4B to rewrite their phrasings into three classes of distortion — **over-polite verbosity** (winding build-up, same information), **broken colloquial** (scrambled word order, words dropped wherever possible, typos included), **mixed Chinese-English** (key nouns swapped to English) — 18 distorted variants in total, retaking the same pipeline against the same reference answers. Baseline average <span class="hl-data">1.83</span>; three classes, three fates:

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 230" role="img" aria-label="Readings for three classes of distorted phrasing: polite inflates 1.83 to 2.00, broken holds at 1.83, mixed collapses 1.83 to 0.50">
  <rect width="720" height="230" rx="10" fill="#faf9f6"/>
  <text x="360" y="34" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">18 distorted phrasings retake 6 full-mark questions (baseline average 1.83)</text>
  <line x1="605" y1="50" x2="605" y2="192" stroke="#a8a29e" stroke-width="1" stroke-dasharray="4,3"/>
  <text x="605" y="46" font-size="10" fill="#78716c" text-anchor="middle">baseline 1.83</text>
  <rect x="120" y="58" width="460" height="30" rx="8" fill="#44403c"/>
  <text x="130" y="77" font-size="11" font-weight="600" fill="#faf9f6">polite — over-polite</text>
  <text x="588" y="77" font-size="11" font-weight="600" fill="#44403c" text-anchor="end">2.00 (+0.17)</text>
  <rect x="120" y="106" width="420" height="30" rx="8" fill="#78716c"/>
  <text x="130" y="125" font-size="11" font-weight="600" fill="#faf9f6">broken — broken colloquial</text>
  <text x="548" y="125" font-size="11" fill="#44403c">1.83 (±0.00)</text>
  <rect x="120" y="154" width="115" height="30" rx="8" fill="#9a3412"/>
  <text x="130" y="173" font-size="11" font-weight="600" fill="#faf9f6">mixed</text>
  <text x="245" y="173" font-size="11" fill="#9a3412">0.50 (-1.33) retrieval cut off, 3 questions straight to 0</text>
  <text x="360" y="212" font-size="11" fill="#78716c" text-anchor="middle">politeness inflates scores · broken words do no harm · mixed language collapses — the optimistic bias has a direction</text>
</svg>
</div>

Three readings, three lessons. **polite +0.17**: the over-polite phrasings all scored full marks — Lyft's "inflation" reproduced precisely on my eval set: <span class="u-sketch">bias the eval set toward politeness and the readings bias toward optimism</span>. **broken ±0.00**: scrambled order, typos, information moved to the end — completely unharmed; hybrid retrieval is unexpectedly robust to broken words, so this class of distortion is not worth simulating. **mixed -1.33**: collapse. And the collapse mechanism is more interesting than the number: I told the rewriter "key nouns in English," and it executed as **entire sentences in English** ("I booked a rental in Maine, why do I have to pay extra tax?") — the Chinese-language KB went blind to English queries, and everything came back "no relevant information, escalating to a human." The failure mode was at least safe (nothing fabricated), but deflection went straight to zero.

The conclusions come in two layers. Layer one for the eval set: the quiz's 1.83 (a full-mark subset here) is the score of "ideal phrasings"; the total average across the 18 distorted retakes falls to <span class="hl-data">1.44</span> — **<mark>the optimistic bias</mark> has a direction**. Politeness leans optimistic, mixed language leans collapse; when building a simulated user you have to sample both ends — sampling only the middle "normal phrasing" yields the least accurate readings. Layer two for the simulator itself: I said "mixed Chinese-English," and the 4B simulator executed it as "entire English sentences" — the distortion got amplified downstream into a different distortion. This is the same theme reprised as battle one's query-rewriter fork (v1-9 fixed, v2-9 led astray): **every small LLM you add to the pipeline is one more uncontrollable source**.

<div class="term-card">

**The term, in plain words: optimistic bias**

Eval scores are not unbiased estimates of live performance — whatever phrasings the eval set uses is exactly the skill being measured. A self-written exam is easiest for its own author, so scores run naturally high; that cushion of headroom is the optimistic bias. Its most dangerous property is directionality: polite phrasings inflate scores, mixed language cuts off retrieval, and testing only "normal phrasing" hides both extreme ends of the bias. Lyft's lesson (simulated users too polite, deflection inflated) is exactly its accident form.

</div>

<div class="takeaway">

Whatever phrasings the eval set uses is the skill it measures — the polite end inflates, the mixed end collapses; sampling only the middle hides both extreme ends of the bias.

</div>

## Deep Water Two: The Minimal Closed Loop for Policy Updates

Part 6's freshness experiment left an ugly reading: silently updating the KB (changing numbers, no version marking) while the eval refs go out of sync dropped the treatment group <span class="hl-data">1.33→0.67</span> — failure shifting from the safe shape of "can't retrieve → suggest contacting a human" to the unsafe shape of "retrieved → confidently outputting wrong numbers." The question Part 7 must answer: **a policy updates at midnight — what is the minimum that must happen before things blow up?**

Split the states fully and there are four (the first two ran in Part 6; the last two ran in this post):

| State | KB | Eval ref | Treatment reading | Notes |
|---|---|---|---|---|
| 1 baseline | old numbers | old refs | 1.33 | from Part 6 |
| 2 stale ground truth | new numbers | old refs | **0.67** | Part 6: KB and eval out of sync |
| 3 the trio | new numbers | **new refs** | **1.67** | this post: document edit + re-embedding + ref sync |
| 4 pipeline update | new numbers + version block | new refs | 1.33, disclosed 2/3 | this post: state 3 + change metadata in the document header |

State 3's reading is this debt's correct answer: <span class="hl-data">0.67 → 1.67</span>, pulling ground-truth staleness fully back — <span class="u-sketch">stale ground truth is an eval-governance problem, not a model problem</span>. Sync the eval refs whenever the KB updates and the reading returns above baseline. The trio (document edit, re-embedding, ref sync) is the minimal closed loop for a policy-update pipeline; Vodafone's knowledge-graph CI/CD is the heavyweight version of the same, and on one machine it is exactly these three steps.

State 4 is the single-variable control: its only difference from state 3 is one extra line of change metadata in the document header ("[Policy update effective 2026-12-02] The tax rate in this entry has been raised... answer with this entry's current numbers"). The results have two faces. Good face: in 2 of 3 questions the answers proactively disclosed to the user that "the policy changed" — users no longer watch numbers change with no explanation. Bad face: one question's judge rationale reads "**fabricated a 2026 tax-rate increase and a waiver of the exemption right**" — handed change metadata, the 4B model improvises a narrative, and the price of disclosure is new fabrication. The average 1.67→1.33 sits inside the noise band, too weak for a strong conclusion, but the direction is worth writing down: <span class="u-sketch"><strong>feed a small model metadata and the metadata must be short and imperative — otherwise it writes the announcement for you.</strong></span>

<div class="term-card">

**The term, in plain words: ground truth staleness**

A reference answer (the ground truth) has a shelf life. The KB updates and the eval set's refs don't follow: the more correctly the model answers, the harder it gets docked — Part 6's 1.33→0.67 wasn't the model getting dumber, it was the ruler expiring. It mirrors "stale knowledge": stale knowledge is the KB lagging reality (an unsafe failure), stale ground truth is the eval lagging the KB (distorted readings). The governance move is identical: when change happens, three places must sync — the document, the embeddings, the eval refs.

</div>

<div class="takeaway">

The minimal closed loop for a policy update is the trio: document edit, re-embedding, eval ref sync — sync all three and stale ground truth pulls back; keep metadata short and imperative.

</div>

## Deep Water Three: Who Carries the Blame for Fabrication

The hook Part 6 planted: when v2c someday moves from 1 to 2, either the KB gained a document or the model is fabricating — adjudicating that either/or takes a sentinel. Battle one's run3 happened to deliver the live case: with the reranker ranking blind, answers began citing clauses like ICA 544 and ICA 1370, and the judge scored 0 with the note "cited clauses that don't exist."

First, the cost of the judge catching fabrication: semantic judgment, pay-per-call, nondeterministic (the same answer can grade a band apart across two scorings). Could a cheaper sentinel be built? One was — <mark>citation check</mark>: scan every ICA number appearing in an answer; a number absent from that question's retrieval context is a "<mark>hallucinated citation</mark>." A set-membership lookup settles it instantly — free, deterministic, explainable.

Scanned all 208 answers on hand (the six-run backup chain, 34 questions ×6, plus the 4 variant-baseline questions). The reading: <strong><span class="hl-data">3 answers carried hallucinated citations (1.4%)</span></strong>, in two shapes — "piggyback" ("based on the knowledge of ICA 987 **and ICA 12**," a real document citing alongside a ghost, two cases) and "fallback" (politely closing with "for other questions see ICA 206," pointing at a document that doesn't exist, one case).

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 250" role="img" aria-label="Two sentinel layers against fabrication plus human adjudication: the citation-check layer blocks ghost numbers, the judge layer blocks real numbers with made-up content, humans assign accountability with both layers' evidence">
  <rect width="720" height="250" rx="10" fill="#faf9f6"/>
  <text x="360" y="34" font-size="12" font-weight="600" fill="#44403c" text-anchor="middle">Two sentinel layers against fabrication (measured on 208 answers)</text>
  <rect x="60" y="52" width="600" height="52" rx="6" fill="#ffffff" stroke="#44403c"/>
  <text x="80" y="73" font-size="12" font-weight="600" fill="#44403c">Layer one · citation check</text>
  <text x="80" y="92" font-size="11" fill="#78716c">Is every ICA number in the answer present in that question's context? A set-membership lookup settles it</text>
  <text x="640" y="73" font-size="11" fill="#44403c" text-anchor="end">free · deterministic</text>
  <text x="640" y="92" font-size="11" fill="#9a3412" text-anchor="end">catches: ghost numbers, 1.4% (piggyback / fallback)</text>
  <rect x="60" y="118" width="600" height="52" rx="6" fill="#ffffff" stroke="#44403c"/>
  <text x="80" y="139" font-size="12" font-weight="600" fill="#44403c">Layer two · the judge's semantic grading</text>
  <text x="80" y="158" font-size="11" fill="#78716c">Answer content checked against the KB and reference answers — catches "the number is real, the clause content is invented"</text>
  <text x="640" y="139" font-size="11" fill="#44403c" text-anchor="end">pay-per-call · nondeterministic</text>
  <text x="640" y="158" font-size="11" fill="#9a3412" text-anchor="end">catches: real number, invented content (run3 proven)</text>
  <rect x="60" y="184" width="600" height="40" rx="6" fill="#f5f5f4" stroke="#d6d3cd"/>
  <text x="80" y="208" font-size="12" font-weight="600" fill="#44403c">Layer three · humans</text>
  <text x="300" y="208" font-size="11" fill="#78716c">assign accountability with both sentinels' evidence: model fabrication, or a missing KB document</text>
  <text x="640" y="208" font-size="11" fill="#44403c" text-anchor="end">automate up to attribution</text>
</svg>
</div>

But this sentinel has one blind spot it cannot catch, and it is exactly run3's original case: rerunning the check, ICA 544 and ICA 1370 **were both** in that question's retrieval context — the judge's "fabrication" wasn't a fabricated number but **a real number carrying invented content** (544 contains no such C1 scenario as claimed, 1370 has no 72-hour deadline). <span class="u-sketch">Citation check catches "ghost numbers"; it cannot catch "real numbers, invented content."</span>

So the final answer on dividing responsibility is two sentinel layers, complementary not interchangeable: the **citation-check layer** (free, deterministic) blocks ghost numbers, the **judge layer** (pay-per-call, nondeterministic) blocks content fabrication, and only above both sits the human. The 1.4% ghost rate says citation check is worth keeping resident as the first gate; run3's counterexample says it must never be the only gate. As for adjudicating "the model fabricated" versus "the KB lacks a document," the flow is: sentinels block first, the judge attributes, and finally a human assigns accountability with both layers' evidence — <span class="u-sketch">automate up to attribution; accountability stays human</span>.

<div class="term-card">

**The term, in plain words: the hallucinated citation**

An answer cites a clause number that does not exist anywhere in the retrieval context. Two shapes: piggyback ("based on ICA 987 and ICA 12," a ghost document mixed in behind real ones to make the citations look thorough) and fallback (politely closing with "for other questions see ICA 206," pointing at a document that doesn't exist). Catching it costs nearly nothing — extract the numbers from the answer, set-compare against the documents that retrieval actually hit, and any miss is a ghost. But remember what it cannot catch: a number that really exists carrying invented content ("real number, invented content") — that takes the semantic layer.

</div>

<div class="takeaway">

The free sentinel blocks numbers, the paid judge blocks content, humans assign accountability with both layers' evidence — automate up to attribution; accountability stays human.

</div>

## Closing: Three Receipts on the Table

All four debts settled in full; the final reading for each:

| Debt | Receipt |
|---|---|
| Fixable failures | Six runs + four gate blocks: the fix has repair power but cannot hold the sentinel; the debt is booked to the KB side; the unexpected verdict — fixable and structural are properties of the phrasing |
| Simulated-user distortion | 18 distorted phrasings retaking 6 full-mark questions: 1.83→1.44; polite +0.17 inflated, broken ±0.00 unharmed, mixed -1.33 collapsed — the optimistic bias has a direction |
| Policy-update pipeline | Four-state comparison: the trio pulled stale ground truth back (0.67→1.67); the version block bought 2/3 disclosures and one new fabrication |
| Fabrication accountability | 208 answers, 1.4% hallucinated citations; citation check blocks numbers, the judge blocks content, humans assign accountability |

Part 6 ended by saying the evaluation layer has "an instrument, readings, gates, a flywheel." After this post, the instrument gains a layer of operating rules around it: <span class="u-sketch">fixes must pass the gate, eval sets must be guarded against narcissism, updates need the trio, fabrication gets layered interception</span>.

Look at the four debts again and all four verdicts point to the same place: the fixable debt lands on phrasing (how humans ask), the distortion debt on eval-set design (how humans write questions), the ground-truth debt on governance process (how humans manage truth), the fabrication debt on accountability (how humans carry the blame) — <span class="u-sketch">the pipeline only executes; writing questions, managing truth, and assigning accountability all live outside the pipeline</span>. Model and retrieval are the instrument; what actually separates skill levels is the human system the instrument runs on.

With this, the series has run from the 30M concept model to three deep-water zones, and the "hands-on" portion of MLE closes here — what remains (expanding the H layer, real-ticket reflux, online A/B) is the operations-side long run; new readings, new posts.

## Sources & Further Reading

<div class="ref-list">

- LangChain — [*How Lyft Ships LLM Features*](https://blog.langchain.dev/devx-customer-stories-lyft/) (2025) — the simulated-user calibration lesson: too-polite simulators inflate deflection; Deep Water One here is its local reproduction
- DoorDash — [*A Simulation and Evaluation Flywheel to Develop LLM Chatbots at Scale*](https://careersatdoordash.com/blog/doordash-simulation-evaluation-flywheel-to-develop-llm-chatbots-at-scale/) (2026-01) — the original source on judge calibration and the simulated-eval flywheel
- Vodafone — knowledge-graph CI/CD practice (cited in Part 5) — the heavyweight version of running policy changes through a release pipeline; Deep Water Two here is its single-machine minimal loop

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

</div>
