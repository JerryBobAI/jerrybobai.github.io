---
title: "Alchemy Road 4: Retrieve Then Answer"
pubDate: 2026-12-10T09:04:00
figure: loupe
cover: /covers/blog-ai-road-04.jpg
tags: [alchemy road, AI engineering, LLM, RAG, retrieval]
summary: "Lesson four: plug your knowledge base in from outside the model. Ten lines of retrieval plus one splice, and the agent looks before it answers — every answer with a source, every question fetched right before it is answered right."
seoDescription: "RAG is ten lines of retrieval plus one splice? Let the agent look before it answers — every answer carries its source: pull right first, then answer right."
translatedFrom: /blog/ai-road-04/
---

<!-- Opening: the alchemy narrative -->

Last episode you built a ruler for the little agent in your hand. This one opens with a crash that ruler once measured for me: I organized every product document at my company into hundreds of bullet points and stuffed the lot into the system prompt, feeling very much like I was building an "all-knowing assistant." The eval set told another story — ask about details buried deep in the docs and the model started skimming, cross-reading, answering the wrong question; push further and it hit <mark>context length exceeded</mark> outright. <span class="u-sketch">The more I stuffed in, the worse it answered.</span>

Later I split the documents into small passages and spliced in only the two or three most relevant ones per question — the scores came right back. That move is this episode's protagonist: <strong><mark>retrieval-augmented generation</mark></strong> (RAG — first look up the relevant passages from your own material, then have the model answer based on them). The disease it treats is specific: <mark>the model has never seen your material</mark> — Episode 01 covered this: a knowledge gap gets retrieval, and fine-tuning knowledge in has been disproven in the field.

But first carry away this episode's most expensive lesson — the number-one RAG incident in production: <strong><span class="u-sketch">bad RAG is worse than no RAG</span></strong>. With no RAG, users know the model doesn't know, and go look it up themselves; feed retrieval the wrong passage and the model will answer wrong, confidently, on the strength of bad sources — a few answers like that drive users back to manual search, and <strong><mark>trust does not come back</mark></strong>: users never return to check whether your system got better later.

## The theory map: wiring look-it-up into the pipeline

First, a piece of groundwork. The standard RAG pipeline is five steps:

- **Chunking** — cut documents into small passages (<mark>chunks</mark>) of at most a few hundred characters; the unit retrieval operates on;
- **Indexing** — compute a "content fingerprint" for every chunk, so retrieval can compare quickly later;
- **Retrieval** — a user question arrives; score it against every chunk's fingerprint and take the top few;
- **Assembly** — wrap the selected passages in a tag (say <code>&lt;sources&gt;</code>) and splice them into the prompt;
- **Generation** — <span class="u-sketch">the model answers from the material alone, so the answer carries its source naturally</span>.

How is retrieval's "relevance" computed? This episode's Experiment 2 scores it the bluntest possible way — literal overlap. It runs, and it is the starting point for understanding retrieval, but the production ladder climbs three rungs above it: <strong>BM25</strong> (the old warhorse of keyword search: scores by term frequency and term rarity, far steadier than verbatim overlap), <strong>embedding retrieval</strong> (turn text into vectors and measure similarity by vector distance — a question worded differently from the material still matches; the Experiment 3 crash is one it would not take), and <strong>rerank</strong> (re-sorting: a cheap retriever rough-selects a few dozen candidates, then a stronger model ranks them finely and you keep the best few). <span class="u-sketch">Lexical is fast but takes words literally; semantic is flexible but pricey and slow</span> — production commonly runs <strong><mark>hybrid retrieval</mark></strong>: BM25 and vector search each nominate a batch of candidates, fuse the rankings, each covering the other's blind spots. The advanced ladder unfolds in M5.

Now the question you cannot dodge: windows are at a million tokens — why not just stuff everything in? <strong>For a small knowledge base, stuffing really is the right call</strong> — Anthropic drew an honest boundary: <span class="hl-data">with all your material inside 200k tokens (about five hundred pages)</span>, full-text stuffing with caching is the first choice — lower latency, lower cost, no RAG needed at all. RAG is for the "won't fit" case. <span class="u-sketch">Forcing RAG onto a case that fits is textbook over-engineering</span>. When it won't fit, stuffing carries three bills you cannot pay:

- **Money** — every call resends the entire material; token cost climbs linearly with corpus size;
- **Attention** — Episode 01 covered <mark>context rot</mark>: <span class="u-sketch">the more tokens, the thinner the model's attention on any one of them</span> — skimming and cross-reading come from exactly here;
- **Freshness** — change one policy and you re-edit the entire giant prompt; when you can't face that, it stays stale forever.

Of the five pipeline steps, the one most likely to break is <strong>chunking</strong>. Cut badly and a chunk goes "<mark>locally fluent, globally meaningless</mark>": Anthropic's textbook example — a chunk holding only "revenue grew 3% quarter over quarter," naming no company, no quarter; <span class="u-sketch">retrieval struggles to match it, and even when retrieved, the model dare not use it</span>. Missing the mark and fetching the wrong chunk are both symptoms of this; this episode's Experiment 3 makes you crash into it once, then repair it with your own hands.

Cut it wrong — how to repair? Three layers, cheapest first:

- **Don't cut carelessly in the first place** — cut on semantic boundaries (sections, paragraphs), not hard character counts; write "document title > section path" into every chunk as metadata. This makes chunks less orphaned, but a chunk still cannot know what the parts left out said — treats the symptom;
- **Give every chunk its context (the cure)** — Anthropic's Contextual Retrieval: after chunking, have the model read the whole document and write each chunk a 50-100 token scene-setter ("this passage is from the vacation section of the employee handbook; it grants 5 days after one full year"), prepended before the chunk enters the store. <span class="hl-data">Retrieval failure rate fell 5.7%→3.7%, down to 2.9% with BM25 hybrid retrieval added, down to 1.9% with rerank — three steps of pressure relief at the cost of a one-time preprocessing pass</span>;
- **Retrieve small, assemble big (small-to-big)** — the hit is a small chunk, but what gets spliced to the model carries its parent chunk or its neighbors: <span class="u-sketch">small chunks buy retrieval precision, big ones buy context completeness</span>.

<span class="u-sketch">1+2 is the default; 3 depends on the scenario</span>.

And there is Episode 03's legacy to spend: a RAG system must answer <strong>two different questions</strong> — <strong><mark>did we fetch right</mark></strong> (retrieval hit rate: did the passage that should be found make the top few) and <strong><mark>did we answer right</mark></strong> (answer quality given the passages). Score the two separately: an answer is wrong — first check whether the right passage never got fetched (retrieval's fault) or it got fetched and the answer still went wrong (the model's fault). Merge them into one score and you cannot even tell which layer broke.

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 300" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Minimal RAG pipeline: a user question first goes through retrieval, which picks the two or three most relevant chunks from the knowledge base, they are spliced into a sources section inside the prompt, and the model answers from the sources only, citing them; the control — full stuffing — sends the entire knowledge base into the prompt, expensive in both tokens and attention">
  <rect width="760" height="300" fill="#faf9f6" rx="10" shape-rendering="geometricPrecision"/>
  <defs>
    <marker id="arr4" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="380" y="42" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">Minimal RAG: retrieve first, answer second</text>
  <g font-family="sans-serif">
    <rect x="30.5" y="90.5" width="110" height="52" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="85" y="113" text-anchor="middle" font-size="14" fill="#44403c">User question</text>
    <text x="85" y="131" text-anchor="middle" font-size="10.5" fill="#a8a29e">how many vacation days?</text>
    <rect x="185.5" y="90.5" width="130" height="52" rx="8" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="250" y="113" text-anchor="middle" font-size="14" fill="#7e4630" font-weight="bold">Retrieve</text>
    <text x="250" y="131" text-anchor="middle" font-size="10.5" fill="#a1705a">top 2 by relevance only</text>
    <rect x="360.5" y="90.5" width="120" height="52" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="420" y="113" text-anchor="middle" font-size="14" fill="#44403c">Assemble</text>
    <text x="420" y="131" text-anchor="middle" font-size="10.5" fill="#a8a29e">wrapped in a sources tag</text>
    <rect x="525.5" y="90.5" width="115" height="52" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="583" y="113" text-anchor="middle" font-size="14" fill="#44403c">Model answers</text>
    <text x="583" y="131" text-anchor="middle" font-size="10.5" fill="#a8a29e">from the sources only</text>
    <path d="M 141 116 L 184 116" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr4)"/>
    <path d="M 316 116 L 359 116" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr4)"/>
    <path d="M 481 116 L 524 116" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr4)"/>
    <rect x="60.5" y="185.5" width="180" height="52" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="150" y="208" text-anchor="middle" font-size="14" fill="#44403c">Knowledge base</text>
    <text x="150" y="226" text-anchor="middle" font-size="10.5" fill="#a8a29e">material cut into chunks</text>
    <path d="M 150 184 L 215 155 L 240 144" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="3 3" marker-end="url(#arr4)"/>
    <text x="233" y="172" font-size="10.5" fill="#a8a29e">matched chunk by chunk</text>
    <rect x="300.5" y="185.5" width="220" height="52" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="410" y="208" text-anchor="middle" font-size="14" fill="#57534e">Control: stuff it all in</text>
    <text x="410" y="226" text-anchor="middle" font-size="10.5" fill="#a8a29e">whole corpus resent every call — tokens and attention both costly</text>
    <text x="380" y="284" text-anchor="middle" font-size="12.5" fill="#78716c">Answers carry sources: the model answers only from retrieved passages and can name the one it relied on</text>
  </g>
</svg>
</div>
</div>

<div class="takeaway">RAG = chunk + retrieve + assemble + generate — carry only the few most relevant passages each time; a small knowledge base gets the full text, retrieval enters only when it won't fit; answers must carry sources, and "fetched right but answered wrong" gets scored separately.</div>

## Hands-on milestone M4: give a real set of material its retrieval layer

The experiments run on a fictional but true-to-life "employee handbook" — ten policies, one or two sentences each, built into the experiment code. Run the three experiments and you are holding a minimal RAG pipeline that can answer handbook questions; swap in your own notes or company docs and it is the first version of your knowledge-base Q&A. The endpoint reuses the previous episodes' configuration (⚙ fill it once, works site-wide).

<div class="lab">
<div class="lab-head">Experiment 1 · The knowledge gap: ask bare and it invents; stuff it all and it answers, at a price</div>
<textarea spellcheck="false">// Experiment 1 · Same three questions: bare ask (no sources) vs all-in (all ten entries into the prompt)
// Watch a: asked bare, does the model admit it does not know, or confidently make it up (check the output against the handbook's ground truth)
// Watch b: does the all-in version answer right? And the token bill at the end — ten entries are this small; what about ten thousand?
const KB = [
  '[Vacation] One full year of service earns 5 paid vacation days; three years earns 10, capped at 15.',
  '[Probation] Probation lasts three months; pass the review and you convert to full-time.',
  '[Reimbursement] Monthly reimbursements land within 15 business days of submission.',
  '[Sick leave] Sick leave requires a doctor\'s note; 10 paid sick days per year.',
  '[Comp time] Weekday overtime earns 1:1 comp time; weekend overtime 1:1.5.',
  '[Probation vacation] Employees on probation get no vacation days; accrual starts after conversion, based on years of service.',
  '[Insurance] Social insurance and housing fund follow the Beijing standard; the fund rate is 12%.',
  '[Remote work] Up to 2 remote-work days per week, approved one day in advance.',
  '[Checkup] One annual health checkup; two years of service adds a dental item.',
  '[Resignation] Submit notice 30 days ahead; handover lasts at most 15 days.',
];
const QS = [
  { q: 'How long is probation?', key: 'three months' },
  { q: 'An employee just past two years of service — how many vacation days?', key: '5 days' },
  { q: 'How many remote-work days can I apply for per week?', key: '2 days' },
];
const sysAll = 'You are the employee-handbook assistant. Answer only from the <Handbook> below; if it is not in the handbook, say you do not know.\n<Handbook>\n' + KB.join('\n') + '\n</Handbook>';
// Strip ** bold markers before printing — models love markdown, and the lab output area does not render it, so the asterisks would show raw
for (const item of QS) {
  const bare = await llm([{ role: 'user', content: 'Answer from the employee handbook: ' + item.q + ' (if you do not know, say so — do not make it up)' }], { temperature: 0 });
  const full = await llm([
    { role: 'system', content: sysAll },
    { role: 'user', content: item.q },
  ], { temperature: 0 });
  console.log('Q: ' + item.q + ' (ground truth should contain "' + item.key + '")');
  console.log('  Bare ask: ' + bare.replace(/\*\*/g, '').trim().slice(0, 60) + '  ← check it against the truth yourself: does it really know your policy, or is it guessing?');
  console.log('  All-in: ' + full.replace(/\*\*/g, '').trim().slice(0, 60) + (full.includes(item.key) ? '  ✓ contains the ground-truth word' : '  ✗ wrong'));
}
console.log('Token bill: the handbook is about ' + KB.join(' ').split(/\s+/).length + ' words — the all-in version resends all of it for every question; now imagine ten thousand entries.');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 2 · Minimal RAG: ten lines of retrieval, the 2 most relevant entries only</div>
<textarea spellcheck="false">// Experiment 2 · Retrieval: score by "how many of the question's content words appear verbatim in each entry", take the top 2 and assemble
// (the English twin of the original's Chinese character-bigram count — same point: a lexical matcher only sees literal overlap)
// Watch: which 2 entries does each question hit? Fetched right? Do answers carry sources? How much does the token bill save vs all-in?
// Some noise in the second hit (e.g. the probation-vacation entry trailing the vacation question) is normal — lexical matching cannot tell who is truly relevant;
// K is a trade-off: too small and chunks get missed, too large and noise slips in while tokens burn — set K with an eval set, not by gut
const KB = [
  '[Vacation] One full year of service earns 5 paid vacation days; three years earns 10, capped at 15.',
  '[Probation] Probation lasts three months; pass the review and you convert to full-time.',
  '[Reimbursement] Monthly reimbursements land within 15 business days of submission.',
  '[Sick leave] Sick leave requires a doctor\'s note; 10 paid sick days per year.',
  '[Comp time] Weekday overtime earns 1:1 comp time; weekend overtime 1:1.5.',
  '[Probation vacation] Employees on probation get no vacation days; accrual starts after conversion, based on years of service.',
  '[Insurance] Social insurance and housing fund follow the Beijing standard; the fund rate is 12%.',
  '[Remote work] Up to 2 remote-work days per week, approved one day in advance.',
  '[Checkup] One annual health checkup; two years of service adds a dental item.',
  '[Resignation] Submit notice 30 days ahead; handover lasts at most 15 days.',
];
const QS = [
  { q: 'How long is probation?', key: 'three months' },
  { q: 'An employee just past two years of service — how many vacation days?', key: '5 days' },
  { q: 'How many remote-work days can I apply for per week?', key: '2 days' },
];
const STOP = new Set(['the','a','an','is','are','was','were','do','does','did','can','could','i','my','me','we','you','your','it','its','to','of','in','on','for','and','or','at','by','with','how','what','when','many','much','per','just','be','will','get','long','apply']);
const words = (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w));
const score = (q, t) => words(q).filter(x => t.toLowerCase().includes(x)).length;
const retrieve = (q, k) => KB.map(t => ({ t, s: score(q, t) })).sort((a, b) => b.s - a.s).slice(0, k);
const label = (t) => t.slice(0, t.indexOf(']') + 1);
let hitWords = 0;
for (const item of QS) {
  const hits = retrieve(item.q, 2);
  hitWords += hits.reduce((n, h) => n + words(h.t).length, 0);
  console.log('Q: ' + item.q);
  console.log('  Retrieval hits: ' + hits.map(h => label(h.t) + ' (score ' + h.s + ')').join(', '));
  const r = await llm([
    { role: 'system', content: 'You are the employee-handbook assistant. Answer only from the <Sources> below, and say which entry you relied on; if the sources do not contain it, say you do not know.\n<Sources>\n' + hits.map(h => h.t).join('\n') + '\n</Sources>' },
    { role: 'user', content: item.q },
  ], { temperature: 0 });
  console.log('  Answer: ' + r.replace(/\*\*/g, '').trim().slice(0, 80) + (r.includes(item.key) ? '  ✓' : '  ✗'));
}
const allWords = KB.join(' ').split(/\s+/).length;
console.log('Token bill: the all-in version resends about ' + allWords + ' words per question, retrieval about ' + Math.round(hitWords / QS.length) + ' — ten entries save roughly 80%, ten thousand save roughly 99%');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 3 · Retrieval failure and repair: question rewriting (Two-Step)</div>
<textarea spellcheck="false">// Experiment 3 · When the question's wording and the handbook's wording do not overlap, lexical retrieval fetches the wrong chunks — rewrite the question first, then retrieve
// Watch a: score "when does the money I fronted come back" naively — the handbook says "reimbursement", "business days";
//   not one content word matches, all ten entries score 0; retrieval still force-picks a top 2 (which two?), and the model can only answer that it does not know
// Watch b: have the model rewrite the question into the handbook's wording first, then retrieve — did [Reimbursement] get hit? Did the answer change?
// If the rewrite still scores 0: check whether the rewrite contains handbook wording (reimbursement / business days); if not, add the domain words to the rewrite prompt
const KB = [
  '[Vacation] One full year of service earns 5 paid vacation days; three years earns 10, capped at 15.',
  '[Probation] Probation lasts three months; pass the review and you convert to full-time.',
  '[Reimbursement] Monthly reimbursements land within 15 business days of submission.',
  '[Sick leave] Sick leave requires a doctor\'s note; 10 paid sick days per year.',
  '[Comp time] Weekday overtime earns 1:1 comp time; weekend overtime 1:1.5.',
  '[Probation vacation] Employees on probation get no vacation days; accrual starts after conversion, based on years of service.',
  '[Insurance] Social insurance and housing fund follow the Beijing standard; the fund rate is 12%.',
  '[Remote work] Up to 2 remote-work days per week, approved one day in advance.',
  '[Checkup] One annual health checkup; two years of service adds a dental item.',
  '[Resignation] Submit notice 30 days ahead; handover lasts at most 15 days.',
];
const q = 'When does the money I fronted actually come back?';
const STOP = new Set(['the','a','an','is','are','was','were','do','does','did','can','could','i','my','me','we','you','your','it','its','to','of','in','on','for','and','or','at','by','with','how','what','when','many','much','per','just','be','will','get','long','apply']);
const words = (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w));
const score = (q, t) => words(q).filter(x => t.toLowerCase().includes(x)).length;
const retrieve = (q, k) => KB.map(t => ({ t, s: score(q, t) })).sort((a, b) => b.s - a.s).slice(0, k);
const label = (t) => t.slice(0, t.indexOf(']') + 1);
const answer = async (q) => {
  const hits = retrieve(q, 2);
  console.log('  Retrieval hits: ' + hits.map(h => label(h.t) + ' (score ' + h.s + ')').join(', '));
  const r = await llm([
    { role: 'system', content: 'You are the employee-handbook assistant. Answer only from the <Sources> below; if the sources do not contain it, say you do not know.\n<Sources>\n' + hits.map(h => h.t).join('\n') + '\n</Sources>' },
    { role: 'user', content: q },
  ], { temperature: 0 });
  console.log('  Answer: ' + r.replace(/\*\*/g, '').trim().slice(0, 70) + (r.includes('15 business days') ? '  ✓ right' : '  ✗'));
  return r;
};
console.log('a) Naive retrieval, answering "' + q + '" directly');
await answer(q);
console.log('b) Rewrite into handbook wording first, then retrieve, then answer');
const rw = await llm([{ role: 'user', content: 'The employee handbook has sections like "Reimbursement" (expense payback, and when it lands) and "Approvals". Rewrite the user question below into the wording the handbook itself would most likely use; output only the rewritten question:\n' + q }], { temperature: 0 });
console.log('  Rewritten to: ' + rw.trim());
await answer(rw.trim());</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

Four pits every beginner falls into — cleared in advance:

- **No layered evaluation** — the answer is wrong, so you blame the model. Check the retrieval hits first: did the passage that should be found make the top few? It didn't? <span class="u-sketch">Then the fault is chunking or retrieval, and a stronger model will not save you</span>;
- **Shredding the chunks** — cut on hard character counts and you get "locally fluent, globally meaningless": a chunk missing its "who, when" context bleeds on both ends, retrieval and answering alike. Self-check after cutting: read each chunk alone — do you know what it is about? The three-layer repair is up in the theory map;
- **Forgetting the stuffing boundary** — under five hundred pages of material, stuff the full text and be done with it; forcing RAG in adds a retrieval layer, and what it adds is a new place to fail;
- **Fetching wrong and answering anyway** — "question wording and material wording don't overlap" (Experiment 3's crash) is the norm; <span class="u-sketch">rewriting the question is the cheapest first repair, and upgrading to semantic retrieval (a vector store) comes next — not swapping in a stronger model</span>.

### Checkpoint quiz (answer from memory)

1. How small can a knowledge base be before you **do not need RAG**? Why is full-text stuffing actually faster and cheaper? (within about five hundred pages; one fewer retrieval layer to fail, and with caching both latency and cost come out lower)
2. What is <strong>"locally fluent, globally meaningless"</strong>, and which two steps does it hurt at once? (a chunk lacks its "who, when" context; retrieval fails to match it + the model dare not use it)
3. What are the two questions RAG must **score separately**? (did we fetch right — retrieval hit rate; did we answer right — answer quality)
4. What is the mechanism behind "bad RAG is worse than no RAG", and why is **trust irreversible**? (wrong fetch → confidently wrong answer; users never come back to check the system got better)

## The crucible: open questions and the next step

- **Where does lexical retrieval top out?** Experiment 2's word overlap only sees literals — "card stuck" will never find "troubleshooting". Semantic retrieval (embeddings: text turned into vectors whose similarity you can compute) is the fix; when it becomes worth introducing a vector store is the lead-in to M5 (tools);
- **How do chunk scene-setters get maintained?** Giving every chunk its context means one extra model call per chunk — when the material updates, which chunks' descriptions need regenerating? The bill for incremental updates is the appetizer for M6 (memory);
- **Material goes stale** — change one policy, and which chunks in the store need redoing? Vector-store updates and versioning are also an appetizer for M6 (memory);
- **The <mark>context ledger</mark> only grows** (the old question Episode 02 left open) — this episode's retrieval settles "where the knowledge comes from"; compressing and trimming the ledger itself — which messages can be summarized away, which must be kept verbatim — is the main thread of M6 (memory).

### Checklist

- Swap the KB array for your own real material (notes, docs, FAQs all work) and rerun the three experiments — answers right and sourced, and that is your first knowledge-base Q&A;
- <span class="u-sketch">Build a ruler for your knowledge-base Q&A the Episode 03 way: three to five knowledge questions + "contains the ground-truth word" scoring, one run before and one after each change</span>;
- Count the token bill once: stuffing vs retrieval, how far apart per question — <span class="u-sketch">that number decides when you must adopt retrieval</span>.

## Sources and further reading

<div class="ref-list">

- Anthropic — *Introducing Contextual Retrieval* · [anthropic.com](https://www.anthropic.com/research/contextual-retrieval) — the source for the "locally fluent, globally meaningless" failure mode, the 200k-token full-stuffing boundary, and Contextual Retrieval's quantitative data (failure rate 5.7%→1.9%)
- Sabrine Bendimerad — *Six Lessons Learned Building RAG Systems in Production* · [towardsdatascience.com](https://towardsdatascience.com/six-lessons-learned-building-rag-systems-in-production) — the source for "bad RAG is worse than no RAG", layered evaluation, and the six lessons of starting low-spec

</div>
