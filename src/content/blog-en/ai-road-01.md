---
title: "Alchemy Road 1: Know Your Model"
pubDate: 2026-12-10T09:01:00
figure: terminal
cover: /covers/blog-ai-road-01.jpg
tags: [alchemy road, AI engineering, LLM, agents]
summary: "Lesson one of the road: no framework installed, an LLM called straight from the browser. Three product-shaped experiments turn temperature and the system prompt from voodoo into production parameters, and two bills make sampling and VRAM an intuition you can compute by hand."
seoDescription: "No framework — call an LLM straight from the browser. Three experiments, two bills: temperature and system prompt become production parameters, by hand."
translatedFrom: /blog/ai-road-01/
---

<!-- Opening -->

Every intro-to-agents tutorial starts the same way: install a framework, and ten lines of code later you have an "agent" that looks ready for orbit by tomorrow. Then production detonates — infinite loops burning money, hallucinated tool calls, a dropped database — and you go back to make up the fundamentals and find the foundation riddled with holes.

The Alchemy Road runs the other way: <strong>lesson one is raw calls, with zero frameworks installed</strong>. Three reasons:

- An agent's core loop is barely a dozen lines. The lines a framework saves you are exactly the lines you need to understand;
- <span class="u-sketch"><strong>The model is just a variable; the framework wrapped around it — the harness — is what decides convergence</strong></span>. That sentence is the axiom of the entire Alchemy Road: reaching for a framework before you understand the model is like firing up the furnace before you understand the heat;
- Raw calls force you to face the three things frameworks hide best: <strong>sampling parameters, context boundaries, and error handling</strong>.

A pitfall from the field notes: the first time I called the API, I set temperature to 0 expecting deterministic output — and the same code still gave different answers on two runs. That's not voodoo; it's the fault of parallel floating-point math (non-determinism within a batch). Understand this one layer and you won't burn a week wondering why the model feels unstable.

## Where Models Come From: One Elephant, Four Cuts

The entire production pipeline of an <mark>LLM</mark>, in four sentences:

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 300" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The four stages of an LLM: pretraining yields the base model, SFT yields the instruct model, RL grows real reasoning, deployment becomes a single call">
  <rect width="760" height="300" fill="#faf9f6" rx="10" shape-rendering="geometricPrecision"/>
  <defs>
    <marker id="arr1" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="380" y="44" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">One elephant, four cuts: from the internet to a single API call</text>
  <g font-family="sans-serif">
    <rect x="30.5" y="70.5" width="165" height="120" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="112" y="98" text-anchor="middle" font-size="15" fill="#44403c" font-weight="bold">① Pretraining</text>
    <text x="112" y="126" text-anchor="middle" font-size="12" fill="#78716c">lossy web compression</text>
    <text x="112" y="146" text-anchor="middle" font-size="12" fill="#78716c">into params (10⁵+ laps)</text>
    <text x="112" y="166" text-anchor="middle" font-size="12" fill="#78716c">guess the next word</text>
    <rect x="215.5" y="70.5" width="165" height="120" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="297" y="98" text-anchor="middle" font-size="15" fill="#44403c" font-weight="bold">② SFT</text>
    <text x="297" y="126" text-anchor="middle" font-size="12" fill="#78716c">millions of quality</text>
    <text x="297" y="146" text-anchor="middle" font-size="12" fill="#78716c">dialogs — the assistant</text>
    <text x="297" y="166" text-anchor="middle" font-size="12" fill="#78716c">persona, by example</text>
    <rect x="400.5" y="70.5" width="165" height="120" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="482" y="98" text-anchor="middle" font-size="15" fill="#44403c" font-weight="bold">③ RL</text>
    <text x="482" y="126" text-anchor="middle" font-size="12" fill="#78716c">domains you can grade</text>
    <text x="482" y="146" text-anchor="middle" font-size="12" fill="#78716c">grow real reasoning;</text>
    <text x="482" y="166" text-anchor="middle" font-size="12" fill="#78716c">no grader: human prefs</text>
    <rect x="585.5" y="70.5" width="165" height="120" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="667" y="98" text-anchor="middle" font-size="15" fill="#44403c" font-weight="bold">④ Deployment</text>
    <text x="667" y="126" text-anchor="middle" font-size="12" fill="#78716c">quantize, cache, route</text>
    <text x="667" y="146" text-anchor="middle" font-size="12" fill="#78716c">hundreds of GB become</text>
    <text x="667" y="166" text-anchor="middle" font-size="12" fill="#78716c">a call you can afford</text>
    <path d="M 196 130 L 214 130" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr1)"/>
    <path d="M 381 130 L 399 130" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr1)"/>
    <path d="M 566 130 L 584 130" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr1)"/>
    <!-- product bar -->
    <rect x="42.5" y="210.5" width="141" height="40" rx="6" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="112" y="229" text-anchor="middle" font-size="12.5" fill="#57534e">base model</text>
    <text x="112" y="244" text-anchor="middle" font-size="10.5" fill="#a8a29e">a continuation simulator</text>
    <rect x="227.5" y="210.5" width="141" height="40" rx="6" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="297" y="229" text-anchor="middle" font-size="12.5" fill="#7e4630" font-weight="bold">instruct model</text>
    <text x="297" y="244" text-anchor="middle" font-size="10.5" fill="#a8a29e">what you call in the API</text>
    <rect x="412.5" y="210.5" width="141" height="40" rx="6" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="482" y="229" text-anchor="middle" font-size="12.5" fill="#57534e">reasoning model</text>
    <text x="482" y="244" text-anchor="middle" font-size="10.5" fill="#a8a29e">math/code, long thinking</text>
    <rect x="597.5" y="210.5" width="141" height="40" rx="6" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="667" y="229" text-anchor="middle" font-size="12.5" fill="#57534e">the live service</text>
    <text x="667" y="244" text-anchor="middle" font-size="10.5" fill="#a8a29e">billed by the token</text>
    <path d="M 112 191 L 112 209" fill="none" stroke="#a8a29e" stroke-width="1" marker-end="url(#arr1)"/>
    <path d="M 297 191 L 297 209" fill="none" stroke="#a8a29e" stroke-width="1" marker-end="url(#arr1)"/>
    <path d="M 482 191 L 482 209" fill="none" stroke="#a8a29e" stroke-width="1" marker-end="url(#arr1)"/>
    <path d="M 667 191 L 667 209" fill="none" stroke="#a8a29e" stroke-width="1" marker-end="url(#arr1)"/>
  </g>
</svg>
</div>
</div>

<strong>Pretraining</strong> compresses the entire internet, lossily, into its parameters; the product is called a <strong><mark>base model</mark></strong> — an "internet token simulator" that won't answer your question, only continue it.

<strong>SFT</strong> (supervised fine-tuning) programs in the "assistant persona" with millions of high-quality example dialogs, and the base model becomes an <strong><mark>instruct model</mark></strong> — the thing you're actually calling through the API.

<strong>RL</strong> grows real reasoning in domains where right and wrong can be graded automatically (math, code); everywhere a grader can't reach, RLHF (training on human feedback) is essentially a compromise — scoring by human preference.

<strong>Deployment</strong> quantizes, caches, and routes — turning hundreds of GB of weights into a single call you can afford.

Why do models hallucinate? Because the training objective is "predict the next token," not "state facts" — what the model learned is <strong>how sentences that sound true are statistically phrased</strong>; a fact-checking mechanism simply does not exist in the objective. This one insight drives an engineering decision: <span class="u-sketch"><strong>you can't cure hallucination by rewriting the prompt; you can only contain it with external verification (retrieval cross-checks, judge scoring)</strong></span>.

<div class="takeaway">Pretraining teaches language, not knowledge — so hallucination isn't a bug, it's the natural product of the training objective. Contain it with external verification, not prompt rewrites.</div>

## Three Levers for "Making the Model Better"

"Make the model better" hides two different problems: a <strong><mark>knowledge gap</mark></strong> (the model doesn't know a fact — your product's prices, last week's meeting notes) and a <strong><mark>behavior gap</mark></strong> (it knows but behaves wrong — ignores your format, tone is off, a specialized skill underperforms). Two gaps, three levers, each covering its own ground:

| Lever | What it covers | The one-line test |
|---|---|---|
| **Prompting** | format, tone, task decomposition, and small skills teachable in one sentence | the default lever — costs only tokens; change the words, change the system |
| **RAG** | knowledge gaps | fresh, auditable, governable — the first choice for knowledge gaps; fine-tuning knowledge in has been disproven in the field |
| **Fine-tuning** | behavior gaps | only worth it for narrow, stable, high-frequency tasks past break-even |

The decision is a <strong>gated sequence</strong>, not a three-way fork. First do the prompting seriously, and validate against a <strong>fixed set of test questions</strong> (fixed, so scores stay comparable across your changes — installment 03's eval set is the formal version of this). Still failing, and the gap is knowledge → bring in RAG. The gap is behavior and all four conditions hold → only then fine-tune. The evidence is brutal: <span class="hl-data">commercial fine-tuning APIs average just 37% generalization on newly injected knowledge, and only 19% on updating existing knowledge</span> — while RAG wins reliably on both old and new knowledge. This sequence is the first axiom running through the whole series: <span class="u-sketch"><strong>exhaust the cheap levers before you touch the expensive one</strong></span>.

## Two Bills: Engineering Intuition for Sampling and VRAM

**The sampling bill.** Temperature is not a "creativity dial" — it's a <strong>distribution sharpener</strong>. As it approaches 0, the model always picks the highest-probability token (<strong><mark>greedy decoding</mark></strong>); raising it gives low-probability words more chances. <mark>top_p</mark> is its complement: rank the candidates by probability, keep only those whose cumulative probability reaches p, and cut the rest. The division of labor in one line: <strong>temperature sets how sharp the distribution is; top_p sets how wide the candidate pool is</strong>. Four rules to remember:

- structured output / code generation: low temperature (0-0.3);
- creative divergence: high temperature (0.7-1.0);
- <strong>don't move both at once</strong> — in production you usually pin top_p and tune only temperature; if you truly must move both, one at a time, or you'll never know which one did what;
- <span class="u-sketch"><strong>retune the optimal temperature whenever you switch models</strong> — how sharply a distribution sharpens is a property of the model itself</span>.

**The VRAM bill** (alchemist's fundamentals — you must be able to do this by hand):

| Scenario | The math | Result |
|---|---|---|
| 7B inference, FP16 | 7×10⁹ parameters × 2 bytes | <span class="hl-data">~14 GB of weights</span> |
| 7B inference, INT4 | 7×10⁹ × 0.5 bytes | ~3.5-4 GB |
| 7B full fine-tuning, FP16 | weights 7×2 + gradients 7×2 + Adam state 7×2×2 | <span class="hl-data">about 56 GB</span> (activations not included) |
| 7B QLoRA fine-tuning | base 7×0.5 ≈ 3.5 GB + a LoRA bypass | about 6 GB, one consumer GPU |
| KV cache | layers × kv heads × head dim × sequence length × batch × bytes | grows linearly with sequence length |

Full fine-tuning is expensive because of the Adam state: for every parameter it keeps two extra running averages — momentum and the second moment. The 56 GB above doesn't even count activations; real mixed-precision runs go higher still.

Three corollaries:

- quantization at inference is nearly free and saves over half the VRAM;
- for training, don't touch full fine-tuning: <span class="hl-data">LoRA (freeze the original model, train only an MB-sized bypass) cuts trainable parameters by roughly 250×</span>;
- <span class="u-sketch">the true cost of long context lives in the KV cache, not the weights — the physical root of this road's claim that "context is the biggest system constraint."</span>

<div class="takeaway">Sampling governs how random the output is; VRAM governs whether the model fits at all. Both must be computable by hand — that's the line between an alchemist and a mere library-gluer.</div>

## Hands-On Milestone M1: Dial In Your First Production Parameters

First click "⚙ Endpoint" on any experiment card below and fill in an endpoint: any OpenAI-compatible one works (local Ollama is the easiest — start it with `OLLAMA_ORIGINS=* ollama serve` to allow cross-origin calls; vLLM / LM Studio / OpenRouter all work), and a native Anthropic API (api.anthropic.com) works too — it's detected automatically. Then click "▶ Run" on each experiment in turn. Your configuration stays in your browser. Experiment 1 starts with a temperature probe to confirm your endpoint actually respects temperature — a few reasoning models lock it, and the parameter goes nowhere. All three experiments are product-shaped tasks — structured extraction, policy Q&A, intent classification — so when you're done you're holding your first production parameters, not three observation worksheets.

<div class="lab">
<div class="lab-head">Experiment 1 · temperature: sweep out your product's production value</div>
<textarea spellcheck="false">// Experiment 1 · same extraction task, sweep temperature — this is a product decision, not curiosity
// Watch: at t=0 the two runs should be identical; the higher the temperature, the more likely you see extra fields, a longer note, drifting wording
// If the JSON at t=1.2 is still valid — your model's format training is solid; older models start falling apart here, and the breaking point is a model property
// The product decision: your backend needs to parse JSON reliably — what temperature do you lock? Sweep it out on your own model
// —— Step 0 · temperature probe: first confirm the endpoint actually respects temperature (a few reasoning models lock it) ——
// Use an open-vocabulary task (animal names) so temperature can spread the answers; "pick a number" distributions are too sharp to move even at high heat
const spread = async (t) => {
  const seen = new Set();
  for (let i = 0; i < 3; i++) {
    seen.add((await llm([{ role: 'user', content: 'Name any animal. Reply with the name only' }], { temperature: t })).trim());
  }
  return seen;
};
const lo = await spread(0);
const hi = await spread(2.0);
console.log('Probe temp=0, three runs: ' + [...lo].join(' / '));
console.log('Probe temp=2.0, three runs: ' + [...hi].join(' / '));
if (hi.size > 1 && hi.size > lo.size) console.log('✓ Temperature works — carry on below');
else console.log('⚠ Both tiers identical → temperature is not taking effect. Check in order: ① if you are behind a relay gateway, switch to the official direct endpoint (gateways often swallow parameters); ② if the model is a reasoning model, switch to a plain chat model (DeepSeek reasoner/R1 and OpenAI o-series silently ignore temperature — sending it does nothing); ③ if neither, retry with Ollama / OpenRouter to cross-check');
const msg = 'Please change my address — order A-20391, ship it to Shanghai instead, phone 13800138000. Urgent';
const ask = 'Extract information from this message, output JSON only: {"order_id":"...","city":"...","phone":"..."}\nMessage: ' + msg;
for (const t of [0.0, 0.7, 1.2]) {
  for (let i = 1; i <= 2; i++) {
    const out = await llm([{ role: 'user', content: ask }], { temperature: t });
    console.log('t=' + t.toFixed(1) + ' run ' + i + ': ' + out.trim().replace(/\s+/g, ' ').slice(0, 90));
  }
}</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 2 · system prompt: policy Q&A and a hallucination test</div>
<textarea spellcheck="false">// Experiment 2 · the system prompt is runtime persona programming — the third case is the point
// No policy: the model improvises and invents a refund policy with a straight face (hallucination in its natural habitat)
// With policy: locked down, answers only per the policy
// The follow-up the policy doesn't cover: does it honestly escalate to a human, or keep making things up? Test exactly like this before launch
console.log('=== no system prompt ===');
console.log(await llm([{ role: 'user', content: 'Customer asks: how long does a refund take to arrive?' }]));
console.log('');
console.log('=== with system prompt (answer per policy only) ===');
console.log(await llm([
  { role: 'system', content: 'You are an e-commerce support agent. Answer only from the <policy> below; for anything the policy does not cover, reply exactly "I need to check this with a human agent."\n<policy>Refunds arrive in 3-5 business days; items with shipping insurance are refunded instantly.</policy>' },
  { role: 'user', content: 'Customer asks: how long does a refund take to arrive?' },
  { role: 'user', content: 'Customer follow-up: I overpaid — can I get the difference back?' },
]));</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 3 · consistency check: low temperature vs high</div>
<textarea spellcheck="false">// Experiment 3 · consistency must be read against temperature — run each tier 5 times for a controlled comparison
// The question is deliberately ambiguous — refund / exchange / talk-to-support are all defensible, so temperature can spread the answers;
// an unambiguous question (peeling paint → refund) has a distribution too sharp to move even at high heat, and the comparison is wasted
// Watch: do the 5 low-temperature answers agree? And the high-temperature ones? Consistency is bought with low temperature, and the price is diversity
// If both tiers still agree — rerun the animal probe from Experiment 1 to confirm temperature works, then try a more ambiguous question
// Don't worship low temperature — the opening showed temp=0 can still differ occasionally; measure it before you trust your model
const q = 'User message: "This thing feels pretty flimsy, what should I do?"\nOutput one word only: refund / exchange / support';
const run5 = async (t) => {
  const seen = {};
  for (let i = 0; i < 5; i++) {
    const r = (await llm([{ role: 'user', content: q }], { temperature: t })).trim();
    seen[r] = (seen[r] || 0) + 1;
  }
  console.log('temp=' + t + ', 5 runs:');
  for (const [ans, n] of Object.entries(seen)) console.log('  ' + ans + ' × ' + n);
};
await run5(0);
await run5(1.0);</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

Three pits every newcomer falls into — cleared in advance:

- in Experiment 2 the model isn't locked down by the system prompt — first check whether your model is an instruct build (base models are nearly immune to system prompts);
- you hit <mark>context length exceeded</mark> — you've run into the context window ceiling; the next post teaches you to manage it, for now just remember the error;
- the experiment keeps failing with 401/404 — check the endpoint path (the Base URL needs `/v1`) and the model name spelling.

### Checkpoint (answer without looking anything up)

1. **What is the KV cache**? Why do longer sequences mean slower inference and climbing VRAM? (the two-bills section)
2. **Before and after SFT**, what is the essential behavioral difference? (the four-cuts section)
3. **The three levers**: your boss says "fine-tune the model so it learns to query our inventory" — where does this request go wrong, and what is the right solution? (a knowledge gap calls for retrieval, not fine-tuning)
4. **The VRAM bill**: roughly how much VRAM for 13B inference at INT4? Full fine-tuning at FP16? (about 7 GB; about 104 GB, same rules as above, activations not included)

## The Crucible: Open Questions and Next Steps

Three open questions to carry into the next post:

- **temperature=0 output still isn't fully deterministic** — so how do you make evals reproducible? That's the lead-in to M3 (evals).
- **is a longer system prompt always better** — compare a 2000-word one against a 100-word one and you'll collide early with the "<mark>attention budget</mark>."
- **add RAG to the inventory Q&A** — how do retrieved fragments get stitched into the prompt? That's the lead-in to M2 (the agent loop's ledger stitching).

### Action List

- run all three experiments end to end and write down the JSON validity rate and the intent consistency at each temperature — whether it breaks or holds, that's your product's first parameter evidence;
- rerun Experiment 1's temperature sweep on a different model and see with your own eyes that "the optimal temperature is a model property";
- then move on to the next post — **the Agent Loop** — and give your raw calls the power to decide their own next step.

## Sources and Further Reading

<div class="ref-list">

- TMLS — *Fine-tuning vs. RAG vs. Prompting* (2025) · [tmls.nyc](https://www.tmls.nyc/research/finetune-vs-rag-vs-prompt) — the three-lever decision framework and the "37%/19%" figures (primary data from Stanford's FineTuneBench)
- Anthropic — *Building Effective Agents* (2024) · [anthropic.com](https://www.anthropic.com/research/building-effective-agents) — the source of the "simple compositions over complex frameworks" stance

</div>
