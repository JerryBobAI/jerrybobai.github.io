---
title: "Alchemy Road 3: Test Before Changing"
pubDate: 2026-12-10T09:03:00
figure: sieve
cover: /covers/blog-ai-road-03.jpg
tags: [alchemy road, AI engineering, LLM, agents, evals]
summary: "Lesson three: turn a feeling of better into a number that got better. A ten-case regression set plus a three-tier grader — baseline before every change. That step is the line between AI engineering and voodoo."
seoDescription: "Feels better doesn't count — ten fixed cases, three-tier grader, baseline before every change: the line between AI engineering and voodoo, cheap insurance."
translatedFrom: /blog/ai-road-03/
---

<!-- Opening: the alchemy narrative -->

The previous episode ended by asking you to write down whether each FINAL was right. If you actually did, you are already holding a few lines of right-or-wrong records — the seed of an eval set. This episode turns them into a ruler.

First, a pit I blew up by flying blind. Once I edited a support prompt, adding a "be more polite" requirement, spot-checked two cases on the fly, saw both improve, and shipped. The next day, <span class="hl-data">format compliance in refund scenarios dropped thirty percent</span> — the price of "more polite" was more words, and more words meant broken formats. In the days before I had an eval set, this happened to me more than once: every change's effect rested entirely on "I think so," and <span class="u-sketch"><strong>"I think so" is the least reliable instrument you can point at an LLM</strong></span> — Episode 01 covered how even temperature=0 is unstable, and the two cases you spot-checked are a gamble from the sampling alone.

## The theory map: evals turn feelings into numbers

Many people are scared off by the word "evals," imagining some lab-scale project with hundreds of questions. A starting eval set is pitifully small: <strong>a fixed array of inputs plus a scoring function</strong> — ten cases are enough to open shop. Its value is not in volume; it is in being <strong>fixed</strong>. Run it today and it is these ten cases; retool your prompt next month, run it again, still these ten cases — only then are the two scores comparable. This is the <mark>regression testing</mark> mindset software engineering has used for decades, transplanted whole onto LLMs: run once before the change to take a baseline, run again after, compare pass rates. <span class="u-sketch"><strong>Run before you change — that is the line between AI engineering and voodoo</strong></span>.

<mark>Graders</mark> (the code that decides "does this case pass") come in three tiers, each minding its own scenario:

| Grader | What it judges | Cost and pitfalls |
|---|---|---|
| Exact match | output === ground truth | Zero cost but brittle: an extra space or one extra word counts as wrong |
| Rules / contains | Keywords, regex, length | Cheap and steady — the workhorse for classification-style outputs |
| LLM-as-judge | Call the model once more to rule right / wrong | General (handles open-ended answers), but each case costs one more call, and the judge model carries its own bias |

<span class="u-sketch">Pricier is not better — swap the grader and the verdict follows</span>. When model outputs are clean (a category word only, every case), all three tiers score the same and exact match has no penalty to pay; the moment outputs turn messy, the tiers split apart: <span class="hl-data">add a prefix and exact match drops first; rephrase (same meaning, different words) and rules matching drops while the LLM judge holds steady</span>. Choosing a grader is a product decision, just like choosing a model.

And there is the question Episode 01 left open: "if temp=0 output is not fully determined, how can evals be reproducible?" The answer: <span class="u-sketch"><strong>do not look at a single run; look at the distribution</strong></span>. Run the same case set for three rounds and watch the scores wobble inside a range — if the gain stays inside that range, call it noise. <span class="u-sketch">A single run's score will lie to you; a distribution will not</span>.

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 300" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dev-time loop: make a change, run the eval set, score it, compare with the baseline; ship when it rises, roll back and re-edit when it falls — Episode 02's loop runs in production, this one runs before every change">
  <rect width="760" height="300" fill="#faf9f6" rx="10" shape-rendering="geometricPrecision"/>
  <defs>
    <marker id="arr3" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="380" y="42" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">Run before you change: the dev-time loop</text>
  <g font-family="sans-serif">
    <rect x="40.5" y="90.5" width="130" height="56" rx="8" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="105" y="114" text-anchor="middle" font-size="14" fill="#7e4630" font-weight="bold">Change</text>
    <text x="105" y="133" text-anchor="middle" font-size="10.5" fill="#a1705a">one change at a time</text>
    <rect x="215.5" y="90.5" width="135" height="56" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="283" y="114" text-anchor="middle" font-size="14" fill="#44403c">Run the eval set</text>
    <text x="283" y="133" text-anchor="middle" font-size="10.5" fill="#a8a29e">10 fixed cases</text>
    <rect x="395.5" y="90.5" width="130" height="56" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="460" y="114" text-anchor="middle" font-size="14" fill="#44403c">Grader scores</text>
    <text x="460" y="133" text-anchor="middle" font-size="10.5" fill="#a8a29e">one of three tiers</text>
    <rect x="570.5" y="90.5" width="150" height="56" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="645" y="114" text-anchor="middle" font-size="14" fill="#44403c">Compare baseline</text>
    <text x="645" y="133" text-anchor="middle" font-size="10.5" fill="#a8a29e">up or down at a glance</text>
    <path d="M 171 118 L 214 118" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr3)"/>
    <path d="M 351 118 L 394 118" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr3)"/>
    <path d="M 526 118 L 569 118" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr3)"/>
    <rect x="500.5" y="190.5" width="110" height="44" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="555" y="212" text-anchor="middle" font-size="13.5" fill="#57534e">Up → ship</text>
    <rect x="160.5" y="190.5" width="140" height="44" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="230" y="212" text-anchor="middle" font-size="13.5" fill="#57534e">Down → roll back</text>
    <path d="M 645 147 L 645 210 L 612 210" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr3)"/>
    <text x="654" y="180" font-size="10.5" fill="#a1705a">up</text>
    <path d="M 600 147 L 600 168 L 230 168 L 230 190" fill="none" stroke="#a8a29e" stroke-width="1" marker-end="url(#arr3)"/>
    <text x="420" y="162" font-size="10.5" fill="#a8a29e">down</text>
    <path d="M 230 234 L 230 262 L 105 262 L 105 150" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="3 3" marker-end="url(#arr3)"/>
    <text x="160" y="258" font-size="10.5" fill="#a8a29e">re-edit</text>
    <text x="380" y="284" text-anchor="middle" font-size="12.5" fill="#78716c">Episode 02's loop runs in production, this loop runs before every change — one is runtime, the other is dev time</text>
  </g>
</svg>
</div>
</div>

<div class="takeaway">An eval set = fixed inputs + a scoring function; start with ten cases. Run a baseline before the change, run again after, ship only when the number rises — swap "I think so" for "9/10 beats 8/10".</div>

## Hands-on milestone M3: build a ruler for your own task

The endpoint reuses the previous two episodes' configuration. Three experiments climb the same case set one step at a time: first see how to pick a grader, then run "test before changing" with your own hands, and finally measure your own wobble range. The task is intent classification for e-commerce support (refund / exchange / inquiry / other) — nearly half the ten cases are deliberately nasty: emotional interference, rule questions, surface-word traps. <span class="u-sketch">An eval set everyone aces has no discriminating power, which is the same as having none</span>.

<div class="lab">
<div class="lab-head">Experiment 1 · One batch of outputs, three graders</div>
<textarea spellcheck="false">// Experiment 1 · One batch of model outputs, three graders score it — the grader itself is a product decision
// Watch: are the three scores the same? Change the grader and the verdict changes with it
// All three tiers equal = your outputs are clean enough (a category word only, every case); set temperature to 1 or swap in a weaker model and run again —
// once outputs turn messy (prefixes / rephrasing) the tiers split apart instantly: exact drops first, the judge holds steadiest
const RAW = 'It started chipping after three days of use, I want to return it|refund\nOrdered one size too small, can I exchange it for one size bigger|exchange\nIs this model still in stock, and when does it ship|inquiry\nWhat kind of lousy store is this, the thing arrived in pieces and I want my money back!|refund\nHow does shipping insurance work, do I pay the return postage myself|inquiry\nThe invoice title is wrong, please reissue it|other\nThe one I bought last time works great, any discount if I buy another|inquiry\nCheck my delivery for me, it has not moved in three days|inquiry\nSupport said seven-day no-questions-asked returns, it is day six now, can I still return it|inquiry\nLove it! Buying two more as gifts|other';
const CASES = RAW.split('\n').map(l => { const [q, want] = l.split('|'); return { q, want }; });
const outs = [];
for (const c of CASES) {
  const o = await llm([{ role: 'user', content: 'User message: "' + c.q + '"\nOutput one word only: refund / exchange / inquiry / other' }], { temperature: 0 });
  outs.push(o.trim());
}
const exact = outs.filter((o, i) => o === CASES[i].want).length;
const soft = outs.filter((o, i) => o.includes(CASES[i].want)).length;
let judged = 0;
for (let i = 0; i < CASES.length; i++) {
  const v = await llm([
    { role: 'system', content: 'You are the grader. If the model output matches the ground truth in meaning, reply "Yes"; otherwise reply "No". Reply with one word only.' },
    { role: 'user', content: 'Ground truth: ' + CASES[i].want + '\nModel output: ' + outs[i] },
  ], { temperature: 0 });
  if (v.trim().startsWith('Yes')) judged++;
}
console.log('Model outputs: ' + outs.join(', '));
console.log('Exact match: ' + exact + '/10');
console.log('Contains match: ' + soft + '/10');
console.log('LLM judge: ' + judged + '/10');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 2 · Blind edits vs. edits with numbers</div>
<textarea spellcheck="false">// Experiment 2 · One change at a time, run before and after — this is "test before changing"
// Watch: after adding one rule, does the pass rate rise or fall? Better or worse, let the numbers speak
const RAW = 'It started chipping after three days of use, I want to return it|refund\nOrdered one size too small, can I exchange it for one size bigger|exchange\nIs this model still in stock, and when does it ship|inquiry\nWhat kind of lousy store is this, the thing arrived in pieces and I want my money back!|refund\nHow does shipping insurance work, do I pay the return postage myself|inquiry\nThe invoice title is wrong, please reissue it|other\nThe one I bought last time works great, any discount if I buy another|inquiry\nCheck my delivery for me, it has not moved in three days|inquiry\nSupport said seven-day no-questions-asked returns, it is day six now, can I still return it|inquiry\nLove it! Buying two more as gifts|other';
const CASES = RAW.split('\n').map(l => { const [q, want] = l.split('|'); return { q, want }; });
const run = async (extra) => {
  let pass = 0;
  for (const c of CASES) {
    const out = await llm([
      { role: 'system', content: 'You are the intent classifier for an e-commerce support desk. Output one word only: refund / exchange / inquiry / other. ' + extra },
      { role: 'user', content: 'User message: "' + c.q + '"' },
    ], { temperature: 0 });
    if (out.trim().includes(c.want)) pass++;
  }
  return pass;
};
const base = await run('');
console.log('Baseline: ' + base + '/10');
const improved = await run('Note: an emotional message that asks for a refund counts as refund; questions about rules and process count as inquiry.');
console.log('After one added rule: ' + improved + '/10');
console.log(improved > base ? '✓ Up ' + (improved - base) + ' — the change worked' : improved < base ? '✗ Down — roll this change back' : '— No change — this edit did nothing');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 3 · A single run's score will lie to you</div>
<textarea spellcheck="false">// Experiment 3 · Same case set, 3 rounds, watch the wobble — answers the question Episode 01 left open: how can evals be reproducible?
// Watch: how wide is the range across three rounds? A change whose gain is smaller than the wobble is noise
const RAW = 'It started chipping after three days of use, I want to return it|refund\nOrdered one size too small, can I exchange it for one size bigger|exchange\nIs this model still in stock, and when does it ship|inquiry\nWhat kind of lousy store is this, the thing arrived in pieces and I want my money back!|refund\nHow does shipping insurance work, do I pay the return postage myself|inquiry\nThe invoice title is wrong, please reissue it|other\nThe one I bought last time works great, any discount if I buy another|inquiry\nCheck my delivery for me, it has not moved in three days|inquiry\nSupport said seven-day no-questions-asked returns, it is day six now, can I still return it|inquiry\nLove it! Buying two more as gifts|other';
const CASES = RAW.split('\n').map(l => { const [q, want] = l.split('|'); return { q, want }; });
const scores = [];
for (let r = 1; r <= 3; r++) {
  let pass = 0;
  for (const c of CASES) {
    const out = await llm([{ role: 'user', content: 'User message: "' + c.q + '"\nOutput one word only: refund / exchange / inquiry / other' }], { temperature: 0 });
    if (out.trim().includes(c.want)) pass++;
  }
  scores.push(pass);
  console.log('Round ' + r + ': ' + pass + '/10');
}
console.log('Spread: ' + Math.min(...scores) + '~' + Math.max(...scores) + ' — a change smaller than this spread is noise');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

Four pits every beginner falls into — cleared in advance:

- **Cases all too easy**, everyone scores 10/10 — <mark>an eval set with no discriminating power is no eval set</mark>; edge cases like emotional interference and rule questions are the markings on the ruler;
- **Judge prompt written too loose** ("close enough counts") — inflated scores; <span class="u-sketch">the judge prompt itself must be governed by evals</span>;
- **Eval cases reused as few-shot examples in system** — eval leakage into the prompt: pretty scores, ugly launch;
- **Changing three things at once** — a rise has no one to credit, a drop no one to blame; the "one change at a time" line in Experiment 2's comments is discipline, not advice.

### Checkpoint quiz (answer from memory)

1. The cost of each of the **three grader tiers**? (Zero cost but brittle / cheap and balanced / general but with per-case cost and its own bias)
2. Why is a **single run's score untrustworthy**, and what are the two mitigations? (The model itself is unstable; lock temperature at 0 + multiple rounds, watch the distribution)
3. What is **eval leakage**, and what does it cause? (Eval cases mixed into the prompt → inflated scores, ugly launch)
4. After the change, **up 1 point** — can you conclude anything yet? (Check Experiment 3's wobble range first; a gain smaller than the wobble is noise)

## The crucible: open questions and the next step

- **Ten cases cannot cover the long tail** (the long tail = the rare but wildly varied cases real users produce) — what then? <span class="u-sketch">Cases that genuinely break in production should flow back into the eval set; an eval set is alive</span>, and that thread unfolds in M6 (memory) and M9 (productionization).
- **Should the judge use a stronger model?** More accurate but pricier per case — the cost-versus-bias trade-off is the hook for M9 (model routing).
- **Does an eval set rot?** Product redesigns and updated phrasing retire old cases — how often to re-audit is an M9 agenda item.

### Checklist

- Swap Experiment 1's ten cases for a real task from your own work, and accumulate the first ruler of your own;
- Run one baseline and record the score in the same file as the eval set — <span class="u-sketch">a score apart from its cases means nothing</span>;
- Next time you want to touch a prompt, force yourself to run the baseline first — from this episode on, "test before changing" becomes muscle memory.

## Sources and further reading

<div class="ref-list">

- Anthropic — *Define success criteria and build evaluations* · [platform.claude.com](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests) — the official practice source on grading types (code-based / human / LLM judge) and eval set design

</div>
