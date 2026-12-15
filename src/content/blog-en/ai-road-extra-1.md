---
title: "Alchemy Road Extra: Build-vs-Buy Map"
pubDate: 2026-12-11T22:30:00
figure: stack
cover: /covers/blog-ai-road-extra-1.jpg
tags: [alchemy road, AI engineering, LLM, agents, build-vs-buy]
summary: "Every station left one rent-or-build decision behind; the bonus installment lays all twelve out as an 11-layer build-vs-buy map: what to rent (products named), what to build, when to switch sides — plus the two layers you always build."
seoDescription: "Rent or build? Twelve stations of decisions in one 11-layer build-vs-buy map: what to rent (named), two always-build layers, three switching signals."
translatedFrom: /blog/ai-road-extra-1/
---

<!-- Opening: the map narrative -->

Twelve stations walked; looking back, every one of them left behind a decision of the same shape: write the M2 loop yourself or adopt a framework; nobody writes the M3 eval set for you; whether M6's memory needs a vector store; whether M11's full duplex is worth building yourself. Each decision was made in passing at the time, scattered across twelve installments — the bonus installment lays them out as one map: <mark>eleven layers, three cells each — what to rent (named down to the product), what to build (and how small to keep it), and when to switch sides</mark>. The map serves exactly one thing: when you assemble a Personal Agent for your own use from zero, you check the cells before starting each layer instead of agonizing over every one anew. For how far each of the twelve stations took its layer, see the construction blueprint in [the Episode 00 opener](/en/blog/ai-road-00/).

First the governing principles, then the table.

## The governing principles: one framework, one acceptance bar, one general rule

### The decision framework: at each layer, ask where your differentiation lives

For every layer's rent-or-build call, ask one question first: <strong>does this layer hold any of your differentiation?</strong> If not — rent, and rent under two disciplines: <span class="u-sketch">never lock in your data and interfaces (an export path must survive), and never stack things you cannot change on a rented product's critical path</span>. If yes — build, and <mark>build only the minimal core</mark>: your differentiation is usually one eval set, one scheme of authorization granularity, a few business tool functions — not an entire platform. The enterprise survey cuts an agent platform into thirteen modules across three layers (entrance / core / governance); that is the full picture, and a personal agent is two orders of magnitude smaller — copying the whole picture is over-engineering. Only the layer where your differentiation lives is worth breaking ground on.

### The acceptance bar: the four inequalities

Whether a choice is right is decided not by how pretty the architecture diagram looks but by whether the four inequalities hold: a correct model answer ≠ a successfully executed task; a successful tool call ≠ consistent business state; a completed workflow ≠ the expected business outcome; a returned Success ≠ the task actually done. Any product at any layer that "guarantees success" on your behalf, when you cannot say how it cross-checks these four — that guarantee is marketing copy. <span class="u-sketch"><strong>Treat the four inequalities as litmus paper when choosing: a component that will not help you cross-check false successes is only gilding your execution-layer metrics, and not one of them will hold when a boundary fails</strong></span>.

### The general rule: tailor to risk and scale; you do not need the full deployment

A personal agent is not a shrunken enterprise platform; it is a different thing: concurrency is 1 (you), the budget is whatever you can stomach, and the responsibility is all yours. Of the thirteen modules, the entrance layer can keep a single channel and the governance layer can be as thin as one authorization table. <mark>The one thing you cannot cut is acceptance</mark>: the smaller the scale, the fewer people are watching your boundaries for you.

## The master table: 11 layers × three cells

| Layer | What to rent (named) | What to build | When to switch sides |
| --- | --- | --- | --- |
| Model | a frontier API (Claude / GPT); local open weights via Ollama or vLLM | build nothing. Just set the experiment spec: fixed conventions for temperature, tokens, context budget (M1) | your data cannot leave the building; the bill outgrows GPU depreciation; the task is fixed and high-volume |
| Agent loop | LangGraph and the agent abstractions in the official SDKs | the 50-line while loop (M2) — bare hands first, frameworks later | migrate to a framework when the loop grows a state graph, checkpoints, or human interrupts |
| Evals | an LLM judge, rented as referee only | the eval set + the grading script (M3) — your own questions, written by you | always build (expanded below) |
| Retrieval | managed RAG (retrieval built in by model vendors), LlamaIndex | start with full-text grep — no rush to a vector store (M4) | recall quality becomes the bottleneck and you need hybrid retrieval + reranking |
| Tools | ready-made servers from the MCP ecosystem | your own business tool functions, interfaces written from the model's view (M5) | an internal system has no ready MCP server — wrap a thin one yourself |
| Memory | structured Markdown + keyword search — good enough into the thousands of entries | manage in-session state yourself; write cross-session memory to files (M6) | tens of thousands of entries and a proven need for semantic retrieval — then bring in a vector store |
| Guardrails | nothing off the shelf — granularity follows the business | the three permission tiers + object-level authorization (M7 / M12) | always build (expanded below) |
| Runtime | managed agent platforms (Managed Agents types), cloud functions | one machine + cron + the night-watchman loop (M8) | you need elastic concurrency or multi-tenancy, or downtime is unacceptable |
| Observability | OpenTelemetry + managed LLM observability (Langfuse / LangSmith types) | structured logs + the four curves (M9) | multiple agents running concurrently, traces crossing services — then go further |
| Multi-device | platform bot APIs (Telegram / Feishu / WeChat) | a thin channel-normalizing adapter + credentials never on the device (M10) | more than three devices and push strategies diverging |
| Voice | rent the cascade (Deepgram + LLM + ElevenLabs types); a tenant for full duplex (GPT-Live-type APIs) | endpointing tuning + productizing the three jobs of barge-in (M11) | voice becomes the core experience and tuning tops out |

The two most conspicuous cells in the table say "always build" — here is why, one by one.

## The two layers you always build

### Evals: nothing to rent, because the test-taker cannot write the exam

The rented forms of the eval layer come in exactly two kinds: an LLM as judge, and the platform's built-in benchmark. The former can referee but cannot set the syllabus — a judge scores only "is this answer good" and answers to no one for "what counts as right in your business"; the latter is someone else's exam, and however high it scores, the result has nothing to do with you. <mark>The eval set is, at bottom, the formalization of "what counts as right in your business", and that is something only you can do</mark> — 30 questions you wrote yourself + one grading script; the M3 card is the whole thing. It is <span class="u-sketch">three assets at once: a regression net for changes, a ruler for picking models, and an asset when you switch sides</span> (every notch stronger the models get, one rerun of the eval set tells you whether to switch).

### Guardrails: nothing to rent, because granularity follows the business

The rental market for guardrails looks lively — content filtering, prompt-injection detection, compliance review, all rentable. But not one of them governs the class of face-plant in Episode 12's retrospective (the recipient granularity error). The core of a guardrail is not "detecting bad content"; it is <mark>"in your business, which actions go through the confirm tier, and which field a human must actually read when confirming"</mark> — <span class="u-sketch">authorization granularity grows out of the structure of your business</span>. A rented product cannot reach your address book and does not know what "a new recipient" means to you. Of the three states — capability / permission / approval — rented products at best take over detection at the capability layer; permission and approval are forever a table of yours.

## The three signals for switching sides

Renting is not a life sentence. In its managed-agents architecture discussion, Anthropic offered a judgment: <span class="u-sketch"><strong>a harness (the runtime framework) encodes assumptions about what the model cannot yet do, and those assumptions expire as models get stronger</strong></span> — the planning and validation a framework does on the model's behalf today, the next model generation internalizes, and the framework becomes dead weight. That sentence turns "switching sides" from voodoo into signal listening. Three signals suffice:

1. **The bill signal**: the slope of the rented cost curve crosses the fixed cost of building (API bill vs. GPU depreciation; hosting fees vs. one machine). M9's cost curves exist for exactly this signal.
2. **The bottleneck signal**: the rented product becomes the quality or latency bottleneck, and its abstraction layer blocks your tuning (M11's endpointing hides deep inside rented configuration).
3. **The expired-assumption signal**: the model gets strong enough to do itself what the rented product did for it — the framework's "guardrails" start slowing down the real ones.

Whichever signal lights up, <span class="u-sketch">rerun the eval set before you move: switching sides is the eval set's best use, and the only thing that can prove the switch was right</span>.

## The minimum viable checklist: what to ship in week one

If you started from zero today, you would follow the five engineering-order rules (spec before loop, evals before optimization, retrieval before generation, guardrails before autonomy, logs before concurrency), and week one ships exactly five things:

1. **M1's spec**: one call wrapper with fixed temperature and token conventions — the control baseline for every experiment after
2. **M2's 50-line loop**: written bare-handed, no framework — you need to feel once, with your own hands, how a tool call turns
3. **M3's eval set**: 30 questions + a grading script — locking every change down from week one
4. **M7's authorization table**: the three permission tiers — starting with "confirm" as the only concept is fine
5. **M9's structured logs**: even print-to-file — the data source for the four curves starts accumulating on day one

Rent all six remaining layers, until a signal lights up. <span class="u-sketch"><strong>Week one's output is not features; it is foundations: one spec, one exam, one authorization table, a pile of logs — all four are build layers, and the only things that follow you when you switch sides</strong></span>.

## Five self-check questions before you choose

The bonus installment has no experiment cards; in their place, five questions to ask yourself before you build (if you cannot answer one, do that layer's homework first):

1. Is this layer's differentiation yours? If not, which exit does the rented product lock shut?
2. How does this component help you cross-check the four inequalities? No answer — treat its "guarantee" as marketing copy.
3. If you build, which files are the minimal core? More than five files — cut to five or fewer first.
4. What is your switch-sides signal, and who is watching for it? No answer — your observability layer is not built yet.
5. Will the rented product make you walk every pitfall this layer already taught across the twelve stations? (Yes = rent wasted; no = rent well spent)

## Sources and further reading

<div class="ref-list">

- Ethan Enyu (resharing) — *Enterprise Agent Platform Architecture: Thirteen Modules and Four Inequalities* (in Chinese) · [x.com](https://x.com/UPing123zzz/status/2120885287442415671) — the three-layer picture, the four inequalities, the three states of capability / permission / approval (2026)
- Tw93 — *The Agent You Don't Know* (in Chinese) · [x.com](https://x.com/HiTw93/status/2034627967926825175) — the four layers of memory, "into the thousands, structured Markdown + keyword search is enough", the five engineering-order rules, the eight anti-patterns (2026)
- Anthropic — *Scaling Managed Agents: Decoupling the brain from the hands* · [anthropic.com](https://www.anthropic.com/engineering/managed-agents) — the harness-assumption-expiry argument and the brain-hands split (2026)
- Alex Xu — *GPT-Live: The Official Engineering Teardown* · [x.com](https://x.com/alexxubyte/status/2102421991240401113) — the three architecture generations and the cascade / full-duplex trade-off (2026-09)
- Parth — *The 800ms Problem* (in Chinese) · [x.com](https://x.com/parthdot404/status/2129816182115221571) — endpointing latency and the production tuning conventions for full duplex (2026)

</div>
