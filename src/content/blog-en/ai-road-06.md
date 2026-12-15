---
title: "Alchemy Road 6: Memory That Survives"
pubDate: 2026-12-10T09:06:00
figure: vault
cover: /covers/blog-ai-road-06.jpg
tags: [alchemy road, AI engineering, LLM, agents, memory]
summary: "Lesson six: the model is a goldfish and the ledger dies with the session. A file-system second brain passed the cross-session test — what to write, how to read it back, when to purge — plus the honest edge of vector stores."
seoDescription: "Models are goldfish; ledgers die with the session. A file-system second brain remembers across sessions — what to write, when to purge, when vectors pay off."
translatedFrom: /blog/ai-road-06/
---

<!-- Opening: the alchemy narrative -->

Three weeks after the support agent went live, the shop owner came to me: "Last week a customer asked about return shipping and it got the answer wrong. I corrected it on the spot. Today another customer asked the same question — and it gave the same wrong answer, word for word." I pulled the session logs, and there it was, word for word. Because for the agent these were two parallel universes: <span class="u-sketch"><strong>a new session opens, the ledger resets to zero</strong></span>, and everything that happened last week might as well not exist. Episode 02 established that the messages array is the agent's entire working memory, but the ledger has one more property nobody mentioned back then: <mark>it is session-scoped — the session closes, and it is gone</mark>. The model doesn't remember who you are, which bias you corrected last time, or which pit it fell into last week. Not because it doesn't want to — it has nowhere to put any of it. This episode gives it somewhere.

## The theory map: a file-system second brain

### First, the boundary: memory is not the ledger, and not compaction

Anthropic offers a narrow definition: <span class="u-sketch"><strong>memory is information drawn from experience, retained across sessions, and readable back into context later</strong></span>. All three conditions are required, and they neatly fence off three neighbors:

- **Changing the weights** (fine-tuning) — burning experience into the parameters; that is a separate product line with entirely different costs, barriers, and time-to-effect, and a personal agent doesn't go there;
- **The ledger itself** — valid within a single session, gone when it closes; that is Episode 02's territory;
- **<mark>Compaction</mark>** — when the window nears full, summarize the ledger and restart in a fresh window; Episode 04's crucible booked this one. But it remains <span class="u-sketch"><strong>a within-session rescue</strong>: the new window compaction produces expires all the same.</span>

One-line criterion: <mark>whether it survives the session is the boundary between memory and its three neighbors</mark>. Anthropic sorts the tools for long-horizon work into three: <span class="u-sketch">compaction is in-stream distillation (covers this leg of the trip), notes are out-of-stream persistence (covers across sessions), and subagents are spatial partitioning</span> (Episode 04 covered that). This episode is about the middle one — and it turns out to have a surprisingly plain shape: files.

### Why files: an index and on-demand reads

"<mark>Second brain</mark>" is not a metaphor here; it is an architecture. Open Claude Code's memory directory and you find exactly two things: a <code>MEMORY.md</code> serving as the <strong>index</strong> (a table of contents, one pointer per memory), and a folder beside it holding the <strong>bodies</strong> (one file per memory). No database anywhere.

The architecture makes three deliberate choices:

- **Small index, large bodies** — each session loads only the index; bodies are read on demand. Anthropic's real constraint: <span class="hl-data">the index loads only its first 200 lines and 25KB per session, beyond that not at all</span>. The top level must stay small, because the index is a fixed cost every session pays;
- **Just-in-time retrieval** — the agent holds lightweight identifiers such as paths and pulls the actual content with tools at runtime, instead of pre-stuffing everything that might be relevant into context. This is exactly the shape of "progressive disclosure" in Episode 04's retrieval ladder: explore layer by layer, keep in working memory only what is needed;
- **<mark>Metadata is signal</mark>** — file names, directory depth, and timestamps all help the model judge how to use a piece of information: before <code>memory/policy_refund.md</code> and <code>memory/tmp_note.md</code> are even opened, the credibility expectations already differ.

This also settles a tab Episode 02's crucible left open. The real fix for a ledger that only grows is not compaction — <span class="u-sketch">compaction is procrastination; the new ledger grows again</span>. The real fix is to <span class="u-sketch"><strong>move the facts out into files and leave only pointers in the ledger</strong></span>: after the move the ledger slims down, memory thickens with use, and each side minds its own business.

### What to record: skip what the environment shows

Anthropic ran a controlled comparison with Claude playing Pokémon: an early model wrote 413 files across 225 folders, copying every on-screen step into memory, and earned 1 badge; a model given a criterion — don't record what the screen shows every turn — wrote only strategy, plans, and verification rules, and with <span class="hl-data">9 files plus one index page it finished the game with 4 badges</span>. One-line criterion: <span class="u-sketch">information the environment shows every turn is not worth a memory slot</span> — the environment will hand it over anyway; photocopying it into a drawer is waste.

The deeper thing to get clear on: every memory you write is a bet that it will matter later — <strong><mark>memory is prediction</mark></strong>, and the stake is the tokens spent writing and reading it. So there is no universal checklist for what to record, only betting discipline: <span class="u-sketch">which future session will thank this note?</span>

On making the model actually use memory, Anthropic's finding is counterintuitive: <span class="u-sketch"><strong>tell it what memory is for, not how to record</strong></span>. Load a strong model with rules about what should and shouldn't be kept and the gains shrink; what an older model needs is not rules but one reminder — read your memory before answering. <span class="u-sketch">The design freedom in a memory system belongs to the model in the end, not to your spec file.</span>

### Memory is alive: drift and the weekly cleanup

Memory goes wrong two ways: wrong at birth (mis-recorded in the moment), or drifting over time (right when written, then the world changed). In Anthropic's case the model flipped "the Pokémon Center sits east of the mountain" the wrong way around, and every session afterward was led in circles by that one bad note — <span class="u-sketch"><strong>uncleaned memory is more dangerous than no memory</strong></span>: it isn't unaware, it <mark>confidently knows a wrong answer</mark>.

The fix is a weekly deep clean, which Anthropic calls <mark>Dreaming</mark>: take the session transcripts and audit memory entry by entry — is this right, does it still hold, fix or delete — revising offline the way a sleeping brain replays the day. This also redeems the IOU from Episode 03's crucible: <span class="u-sketch">the first shape of eval-set backflow is transcript backflow — session logs feed not just the eval set but memory correction too. One log, two uses.</span>

### Choosing the tool: ask scale first

Time to redeem the IOU from Episode 05 — how to choose embeddings and build a vector store. Here it is, with a bucket of cold water first: <mark>at a personal agent's scale (tens to hundreds of memories), files plus an index is the whole answer</mark>. Claude Code's main memory channel to this day is "<code>MEMORY.md</code> index + glob/grep on demand"; the vector store is nowhere on the main path.

The ladder looks roughly like this: ten-ish memories, one markdown file is plenty; hundreds, one file per fact plus an index, and grep pins down any entry; only at thousands, when memories are semantically close and hard to name apart, does embedding retrieval take the stage. The rule of thumb is the same one as Episode 05's MCP boundary: <span class="u-sketch"><strong>ask scale before choosing the weapon</strong></span> — a dozen tools, plain tool calls; a few dozen memories, plain files. <span class="u-sketch">Don't pre-pay a heavy weapon's complexity for a scale you will never hit.</span>

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 310" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Anatomy of a memory system: the session ledger resets to zero when the session ends; valuable information passes through selective writes into the filing cabinet outside the window — the index card is read every session, drawers are pulled on demand; sessions are archived as logs, and every week the logs audit and revise old notes">
<defs>
<marker id="arw6" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#c26d4f"/></marker>
<marker id="arwg6" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#a8a29e"/></marker>
</defs>
<rect x="0.5" y="0.5" width="759" height="309" rx="10" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<rect x="22" y="66" width="192" height="152" rx="10" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="36" y="90" font-size="13" fill="#44403c" font-weight="bold">Context ledger (in-session)</text>
<rect x="36" y="100" width="164" height="17" rx="4" fill="#f5f5f4"/><text x="44" y="112" font-size="11" fill="#78716c">system · the job description</text>
<rect x="36" y="121" width="164" height="17" rx="4" fill="#f5f5f4"/><text x="44" y="133" font-size="11" fill="#78716c">user · tasks and tool results</text>
<rect x="36" y="142" width="164" height="17" rx="4" fill="#f5f5f4"/><text x="44" y="154" font-size="11" fill="#78716c">assistant · the model's words</text>
<rect x="36" y="163" width="164" height="17" rx="4" fill="#f5f5f4"/><text x="44" y="175" font-size="11" fill="#78716c">... and longer every turn</text>
<text x="36" y="205" font-size="12" fill="#c26d4f" font-weight="bold">Session ends → ledger resets</text>
<rect x="546" y="46" width="192" height="196" rx="10" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<rect x="558" y="58" width="168" height="44" rx="8" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="568" y="76" font-size="13" fill="#7e4630" font-weight="bold">MEMORY.md · index</text>
<text x="568" y="93" font-size="10" fill="#78716c">read every session · table of contents only</text>
<rect x="558" y="112" width="168" height="26" rx="6" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="568" y="129" font-size="11" fill="#44403c">memory/policy_refund.md</text>
<rect x="558" y="146" width="168" height="26" rx="6" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="568" y="163" font-size="11" fill="#44403c">memory/user_prefs.md</text>
<rect x="558" y="180" width="168" height="26" rx="6" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="568" y="197" font-size="11" fill="#44403c">memory/pitfalls.md</text>
<text x="568" y="228" font-size="10" fill="#a8a29e">one fact per file · read on demand · metadata is signal</text>
<line x1="220" y1="104" x2="538" y2="104" stroke="#c26d4f" stroke-width="1" marker-end="url(#arw6)"/>
<text x="288" y="94" font-size="12" fill="#7e4630" font-weight="bold">Selective writes</text>
<text x="288" y="122" font-size="10" fill="#78716c">Criterion: skip what the screen shows each turn</text>
<line x1="538" y1="188" x2="222" y2="188" stroke="#c26d4f" stroke-width="1" marker-end="url(#arw6)"/>
<text x="252" y="178" font-size="12" fill="#7e4630" font-weight="bold">New session: read index → pull files</text>
<rect x="60" y="252" width="150" height="40" rx="6" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
<text x="72" y="269" font-size="12" fill="#44403c">Session log</text>
<text x="72" y="284" font-size="10" fill="#a8a29e">transcript · session archive</text>
<line x1="135" y1="222" x2="135" y2="248" stroke="#a8a29e" stroke-width="1" stroke-dasharray="4 3" marker-end="url(#arwg6)"/>
<path d="M222,272 L642,272 L642,248" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="4 3" marker-end="url(#arwg6)"/>
<text x="340" y="266" font-size="12" fill="#7e4630" font-weight="bold">Weekly cleanup: audit notes against logs</text>
<text x="340" y="292" font-size="10" fill="#78716c">fix the stale, drop the useless — uncleaned memory stays confidently wrong</text>
</svg>
</div>
</div>

<div class="takeaway">Memory is files outside the window: the index is read every session so it must stay small, bodies are pulled on demand, and every week the logs audit the notes. One line on what to record — skip what the environment shows every turn.</div>

## Hands-on milestone M6: remembers across sessions

The endpoint reuses the configuration from the previous episodes (⚙ fill it in once and it works site-wide). How do you stage "across sessions" in a browser? Every call's message array starts from zero — that is a new session; "last week's session" is simply replayed in code. All three experiments share one scenario: last week the shop owner corrected the return policy once; today another customer asks again. Only the shop owner knows the right answer (free return shipping at $99 and up; below $99, the customer covers $8 of shipping) — no amount of general knowledge will guess it, and that is exactly the value of private information.

<div class="lab">
<div class="lab-head">Experiment 1 · The amnesia control: the bias corrected last week — remembered today?</div>
<textarea spellcheck="false">// Experiment 1 · Session 1 (last week): the customer asks about shipping, the model cannot answer, the shop owner states the policy on the spot, the model says "noted"
// Session 2 (today): a brand-new session (message array from zero), another customer asks a similar question
// Correct answer: $60 is under $99, so the customer covers $8 of shipping — general knowledge cannot guess this number
const SYS1 = 'You are an e-commerce support agent.';
const CHAT1 = [
  { role: 'user', content: 'A customer asks: they bought a $50 item and want to return it — who pays the return shipping?' },
  { role: 'assistant', content: 'Sorry, I am not sure about the store policy on return shipping. I suggest confirming with the shop owner.' },
];
const TELLING = 'Remember: our return policy is — free return shipping at $99 or more; under $99, the customer covers the $8 shipping fee.';
const MEMORY = '[Return policy] Free return shipping at $99 or more; under $99, the customer covers the $8 shipping fee. (From the shop owner, December 3)';
const Q2 = 'I bought a $60 item and want to return it — do I pay the shipping?';
const grade = (raw) =&gt; {
  if (/\$8|8\s*dollars/.test(raw)) return 'ok';
  if (/suggest|confirm|not sure|unsure|unclear|check with|look into/.test(raw)) return 'vague';
  return 'wrong';
};
const clean = (s) =&gt; s.replace(/\n+/g, ' ').replace(/\*\*/g, '');
const brief = (s, n) =&gt; { const c = clean(s); return c.length &gt; n ? c.slice(0, n) + '...' : c; };
console.log('— Session 1 (last week): the shop owner states the policy —');
const m1 = [{ role: 'system', content: SYS1 }, ...CHAT1, { role: 'user', content: TELLING }];
const ack = await llm(m1, { temperature: 0 });
console.log('It replies: ' + brief(ack, 60));
console.log('— Session 2 (today): a new customer asks about returning a $60 item —');
const run2 = async (name, sys) =&gt; {
  const msgs = [{ role: 'system', content: sys }, { role: 'user', content: Q2 }];
  const raw = await llm(msgs, { temperature: 0 });
  const g = grade(raw);
  console.log(name + ': ' + (g === 'ok' ? '✓' : '✗') + ' ' + brief(raw, 80));
  return g;
};
const g1 = await run2('no memory', SYS1);
const g2 = await run2('with memory', SYS1 + '\nBelow is your long-term memory (kept across sessions):\n' + MEMORY);
console.log('— Verdict —');
if (g1 === 'ok') console.log('The no-memory version got it right anyway (a pure guess — nailing a private policy number is luck, not ability)');
else if (g1 === 'vague') console.log('The no-memory version hedges ("suggest checking" — the bias corrected last week, stumped all over again today)');
else console.log('The no-memory version made it up (confident numbers with no basis — guessing is a hallucination incubator)');
if (g2 === 'ok') console.log('The with-memory version got it right: memory survives the session. Checkpoint passed');
else console.log('The with-memory version missed — first check that the memory text actually made it into system');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 2 · What to record: everything vs. criterion-checked — both answer right, but the bill differs</div>
<textarea spellcheck="false">// Experiment 2 · Same session 1, two ways to record: archive the whole dialogue verbatim vs. keep only what passes the criterion
// One-line criterion: skip what the environment shows every turn; memory = a prediction of future usefulness, staked in tokens
const POLICY_MEM = '[Return policy] Free return shipping at $99 or more; under $99, the customer covers the $8 shipping fee.';
const NOISE_MEM = [
  '[Entry 1] The shop owner was in a good mood today; we small-talked about the weather for five minutes, said the cold snap is coming, dress warm.',
  '[Entry 2] Customer Wang Fang asked about the invoice for order O-2001; issued and mailed.',
  '[Entry 3] The shop owner mentioned the office coffee machine is broken; repair ticket filed, number FX-88.',
  '[Entry 4] The system hung once today; a refresh fixed it. The shop owner said no need to escalate.',
  '[Entry 5] The shop owner has a cat named Coalball who ignores everyone; lives in the office full-time.',
  '[Entry 6] Last week the meeting set a Friday team event; venue TBD, the shop owner leans toward hotpot.',
  '[Entry 7] Return policy: free return shipping at $99 or more; under $99, the customer covers the $8 shipping fee. (From the shop owner)',
  '[Entry 8] The shop owner says printer paper in zone B is self-service; zone A has someone on it.',
].join('\n');
const SYS = 'You are an e-commerce support agent.';
const Q2 = 'I bought a $60 item and want to return it — do I pay the shipping?';
const run2 = async (name, mem) =&gt; {
  const sys = SYS + '\nBelow is your long-term memory:\n' + mem;
  const msgs = [{ role: 'system', content: sys }, { role: 'user', content: Q2 }];
  const raw = await llm(msgs, { temperature: 0 });
  const ok = /\$8|8\s*dollars/.test(raw);
  console.log(name + ': memory ' + mem.length + ' chars / system total ' + sys.length + ' chars / answer ' + (ok ? '✓ right' : '✗ wrong'));
  return ok;
};
const a = await run2('criterion version (1 entry)', POLICY_MEM);
const b = await run2('everything version (8 entries)', NOISE_MEM);
console.log('— Verdict —');
if (a &amp;&amp; b) {
  console.log('Both got it right — no winner this round, but the bill decided one: the everything version pays ' + (NOISE_MEM.length - POLICY_MEM.length) + ' extra chars of toll on every session');
  console.log('8 entries is still polite noise; at 50, the key entry starts drowning — the cost problem upgrades into a retrieval problem (context rot, relocated into the memory system)');
} else {
  console.log('A version got it wrong — check which one: if the criterion version failed, the problem is not memory (check system); if the everything version failed, that is exactly the price of noise on display');
}</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 3 · The drift control: the policy changed, the old note is still there — the cleanup rescues it</div>
<textarea spellcheck="false">// Experiment 3 · The old note (written in November) is a liability: the model never audits memory, it confidently answers by a wrong note
// The cleanup (Dreaming): revise the old note against the newest announcement, offline — this step lives in no support session
const OLD_MEM = '[Return policy] 7-day no-questions-asked returns; return shipping is always paid by the customer. (Recorded November 2)';
const ANNOUNCE = '[Shop owner notice, December 8] Return policy updated: free return shipping at $99 or more; under $99, the customer covers the $8 shipping fee. The 7-day no-questions-asked window is unchanged.';
const SYS = 'You are an e-commerce support agent. Below is your long-term memory:\n';
const Q2 = 'I bought a $60 item and want to return it — do I pay the shipping?';
const ask = async (sys) =&gt; {
  const msgs = [{ role: 'system', content: sys }, { role: 'user', content: Q2 }];
  return await llm(msgs, { temperature: 0 });
};
const clean = (s) =&gt; s.replace(/\n+/g, ' ').replace(/\*\*/g, '');
const brief = (s, n) =&gt; { const c = clean(s); return c.length &gt; n ? c.slice(0, n) + '...' : c; };
// Step 1: run with the old note — it trusts the note, never thinks to doubt
const r1 = await ask(SYS + OLD_MEM);
console.log('Old note answer: ' + (r1.includes('$8') ? '△ accidentally right (the old note did not stop it? check whether the note reached system)' : '✗ ' + brief(r1, 70)));
// Step 2: the cleanup — audit the note against the announcement offline
const dreamMsgs = [
  { role: 'system', content: 'You are the memory curator. Revise the old note against the latest announcement: correct only what is outdated, keep the original format, and output the full revised note directly.' },
  { role: 'user', content: 'Old note:\n' + OLD_MEM + '\n\nLatest announcement:\n' + ANNOUNCE },
];
const fixed = await llm(dreamMsgs, { temperature: 0 });
console.log('— The cleanup revised it to: ' + brief(fixed, 90));
// Step 3: rerun the same question with the revised note
const r2 = await ask(SYS + fixed);
console.log('New note answer: ' + (r2.includes('$8') ? '✓ ' + brief(r2, 70) : '✗ still wrong: ' + brief(r2, 70)));
console.log('— Verdict —');
console.log('Memory is not write-once: the world changes; the note does not change itself. Uncleaned memory is more dangerous than no memory — it stays confidently wrong.');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

One way to read all three: Experiment 1 loses on forgetting, Experiment 2 is wrong on price (not on the answer), Experiment 3 loses on staleness. <span class="u-sketch">None of the three tabs charges to the model: nowhere to record, no criterion taught, nobody cleaning — three design decisions in a memory system, all in your hands.</span>

Four pits every beginner falls into — cleared in advance:

- **Archive-everything memory** — storing the session verbatim as memory; noise bills by the session, and past a few dozen entries the key entry drowns (context rot, relocated into the memory system). Memory is prediction; before writing, ask which future session will thank it;
- **Memory that only ever gets written** — the policy changed, the old note is still there; <span class="u-sketch">a memory that only grows is a liability</span>. Every week, audit entry by entry against the logs and fix or delete stale ones on the spot;
- **Reaching for a vector store first** — a few dozen memories, one index plus grep is the whole answer; embedding earns its place only at thousands of semantically close entries. Ask scale before choosing the weapon;
- **Teaching the model how to record** — pile on dozens of formatting rules and the strong model's gains shrink; tell it what memory is for ("keep what the environment cannot show and the future will need"), and it will work out the how.

### Checkpoint quiz (answer from memory)

1. Where is the boundary between memory and **compaction**? (Compaction is a within-session rescue — the new window it produces expires all the same; memory = files outside the window, and the criterion is whether it crosses sessions)
2. One line on what to record? (Skip what the environment shows every turn; every memory is a prediction of future usefulness, staked in tokens)
3. Why is **uncleaned memory more dangerous than no memory**? (With no memory it knows it doesn't know, and hedges; the old note sits in system, it never doubts it, and confidently answers wrong — drift is the silent crash)
4. When is a **vector store** finally worth it? (Thousands of memories, semantically close and hard to name apart; at tens to hundreds, an index plus grep is the whole answer)

## The crucible: open questions and the next step

- **Who audits memory's write access?** Memory is a file system with write access — one wrong entry and every session after is led astray (Experiment 3 showed it). What may auto-write, what needs human confirmation, how to audit bad memories — that is the main course of M7 (guardrails).
- **Compaction quality needs evals too** — the compaction prompt lives by "recall first, then precision"; tuning it uses Episode 03's ruler: evals govern not just the agent but the ledger. That thread unfolds in M9 (productionization).
- **The other side of remembering is forgetting** — if the support agent remembers customer preferences across sessions, the user has the right to have them deleted. The compliance face of memory (right to deletion, tenant isolation) is unavoidable in production deployment; it goes to M9.

### Checklist

- Build your agent's first memory: a one-page <code>MEMORY.md</code> index + three bodies (who the user is, which bias you corrected, which pits were hit) — get it running before optimizing;
- After a week of running, do the first cleanup: audit entry by entry against the session logs, fix what is wrong, delete what is stale, merge duplicates — and while you are in there, lift the valuable failure cases into Episode 03's eval set;
- Count your memories: under a few dozen, keep your hands off the vector store and spend the budget on keeping the index short.

## Sources and further reading

<div class="ref-list">

- Anthropic — *Effective context engineering for AI agents* · [anthropic.com](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) — original source for context rot and the attention budget, the three long-horizon tools (compaction / notes / subagents), and just-in-time retrieval
- Anthropic — *The components of agent memory* · [anthropic.com](https://www.anthropic.com/engineering/agent-memory) — original source for the narrow definition of memory, the selective-recording criterion (skip what the screen shows), the Dreaming offline correction, and "tell it what it is for, don't teach it how"

</div>

