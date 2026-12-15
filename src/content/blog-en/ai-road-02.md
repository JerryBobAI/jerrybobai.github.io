---
title: "Alchemy Road 2: Minimal Agent Loop"
pubDate: 2026-12-10T09:02:00
figure: turntable
cover: /covers/blog-ai-road-02.jpg
tags: [alchemy road, AI engineering, LLM, agents]
summary: "Lesson two: wrap the bare call in a loop. A dozen lines plus a three-tool toolbox, and the model decides its own next step and checks real weather — tools are a text protocol, and even twenty lines of code get a fuse."
seoDescription: "A dozen lines of loop plus three tools, and the agent decides its own next step? Tools are a text protocol; the fuse goes in even at twenty lines."
translatedFrom: /blog/ai-road-02/
---

<!-- Opening: the alchemy narrative -->

The previous episode ended by saying that between a bare call and the ability to "decide what to do next on its own" stands a loop. This episode builds that loop. The problem it solves is concrete: turning the model from "answering a question" into "doing a task" — the kind that spans several steps and demands lookups, calculations, and decisions along the way.

The answer is suspiciously plain: <span class="u-sketch"><strong>put the model call inside a for loop, so each round's output becomes the next round's input</strong></span>. That single sentence is the entire secret of the agent. Yet almost everyone writing their first loop runs into the same three pits — I hit every one of them, no exceptions:

- **The model ignores the protocol** — when it should send a tool request, it freestyles prose instead;
- **Infinite loops** — the model requests the same tool over and over, or never wraps up;
- **The sneakiest: mis-keeping the context ledger** — forget to push the assistant's reply back, and the next round the model "loses its memory" and repeats itself in all earnestness.

I paid real tuition on all three. Tutorials usually compress them into one line — "remember to maintain the conversation history" — and you will step on every one anyway.

## The theory map: what an agent actually is

Anthropic, in *Building Effective Agents*, drew a distinction: a <strong><mark>workflow</mark></strong> calls the model step by step along code paths you hard-code, while an <strong><mark>agent</mark></strong> decides its own next step inside a loop. The difference is not technical sophistication — it is <strong>who decides</strong>. A workflow's flowchart is one you drew; an agent's flowchart is one the model draws as it works. The thing this series is building grows into the latter.

First, one piece of groundwork. The previous episode said "an LLM is a stateless function" — back then that was an insight; now it is an engineering constraint: the model has no memory of its own, <strong>every call must resend the entire history</strong>. So the <strong><mark>messages array is the agent's entire working memory</mark></strong> — I call it the <strong>context ledger</strong>. system is the job description, user is the task verbatim, assistant is what the model itself has said, and tool results get spliced in as messages too. Do not underestimate how fast it grows: in Experiment 2's task, <span class="hl-data">four tool calls pile the ledger from 2 messages to 11</span>, every round costlier than the last. The ledger keeps growing, tokens keep burning, and you approach the error the previous episode told you to remember — context length exceeded. From this episode on, you manage that ledger with your own hands.

Now look at tools. Many people assume the model "executed" something — it did not. The model never executes anything; all it can do is emit text: "I want to check the weather in Beijing." What actually executes is <strong>your code</strong>: parse that line of text, really call the weather API, splice the result back into the ledger as a message — only when the model sees the result does it move on. <span class="u-sketch"><strong>Execution stays in your code from first line to last</strong></span>. That is not an implementation detail; it is the seed of the guardrails episode (M7) to come: <span class="u-sketch">what is dangerous has never been the model — it is the code that presses the button on the model's behalf</span>.


<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 300" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Agent loop: a task enters LLM reasoning, output parsing splits two ways — FINAL returns the answer to the user, TOOL_CALL hands off to your code to run the tool, the result is spliced back into the context ledger and control returns to the LLM; maxSteps is the step-count fuse">
  <rect width="760" height="300" fill="#faf9f6" rx="10" shape-rendering="geometricPrecision"/>
  <defs>
    <marker id="arr2" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="380" y="42" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">Agent Loop: the model's output becomes its input</text>
  <g font-family="sans-serif">
    <rect x="30.5" y="70.5" width="115" height="52" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="88" y="93" text-anchor="middle" font-size="14" fill="#44403c">user task</text>
    <text x="88" y="111" text-anchor="middle" font-size="10.5" fill="#a8a29e">the work you hand it</text>
    <rect x="190.5" y="70.5" width="135" height="52" rx="8" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="258" y="93" text-anchor="middle" font-size="14" fill="#7e4630" font-weight="bold">LLM reasoning</text>
    <text x="258" y="111" text-anchor="middle" font-size="10.5" fill="#a1705a">sees the entire ledger</text>
    <rect x="370.5" y="70.5" width="135" height="52" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="438" y="93" text-anchor="middle" font-size="14" fill="#44403c">output parsing</text>
    <text x="438" y="111" text-anchor="middle" font-size="10.5" fill="#a8a29e">your loop code</text>
    <rect x="550.5" y="70.5" width="140" height="52" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="620" y="93" text-anchor="middle" font-size="14" fill="#44403c">FINAL answer</text>
    <text x="620" y="111" text-anchor="middle" font-size="10.5" fill="#a8a29e">handed back to the user</text>
    <path d="M 146 96 L 189 96" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr2)"/>
    <path d="M 326 96 L 369 96" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr2)"/>
    <path d="M 506 96 L 549 96" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr2)"/>
    <rect x="300.5" y="170.5" width="220" height="48" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="410" y="191" text-anchor="middle" font-size="14" fill="#44403c">your code runs the tool</text>
    <text x="410" y="209" text-anchor="middle" font-size="10.5" fill="#a8a29e">real run → result into the ledger</text>
    <path d="M 438 123 L 438 169" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr2)"/>
    <text x="447" y="150" font-size="10.5" fill="#a1705a">TOOL_CALL</text>
    <path d="M 299 194 L 258 194 L 258 124" fill="none" stroke="#a8a29e" stroke-width="1" marker-end="url(#arr2)"/>
    <text x="196" y="188" font-size="10.5" fill="#a8a29e">feed the result back</text>
    <text x="380" y="284" text-anchor="middle" font-size="12.5" fill="#78716c">the maxSteps cap is the fuse: stop at the count — no infinite loops burning money</text>
  </g>
</svg>
</div>
</div>

The loop is one small part short: the fuse. An agent without a fuse is a money-burning machine — when the model gets stuck ping-ponging between two tool calls, what burns is your actual cash. The fuse takes one line: <code>for (let step = 1; step &lt;= 6; step++)</code> — stop at the cap and report honestly. This move is called <mark>circuit breaking</mark>. <span class="u-sketch"><strong>Even twenty lines of code get a fuse</strong></span> — it is one of the lines that separates an agent from a toy.

<div class="takeaway">Agent = model + loop + context ledger + tools your code executes + a circuit-breaker fuse — five things, fewer than twenty lines all told.</div>

## Hands-on milestone M2: an agent that checks the real world — run it right here

The endpoint reuses the previous episode's configuration (⚙ once filled in, it works site-wide; if you have not set it up yet, configure it on any experiment card in the previous episode). The three experiments layer against each other, and Experiments 2 and 3 check real weather — Open-Meteo's open API: no key, callable straight from the browser:

<div class="lab">
<div class="lab-head">Experiment 1 · The bare call's two ceilings</div>
<textarea spellcheck="false">// Experiment 1 · Bare call: mental math is unreliable + no line to the real world
// Watch a: does the arithmetic answer land near the true value 14996? Run it several times and see it wobble
// Watch b: it has no idea what the weather is "right now" — note how confidently it makes things up
const a = await llm([{ role: 'user', content: 'What is 483 * 27 + 1955? Answer with the final number only.' }], { temperature: 0 });
console.log('Arithmetic: ' + a.trim());
const b = await llm([{ role: 'user', content: 'What is the temperature in Beijing right now? Answer with a number only.' }], { temperature: 0 });
console.log('Weather: ' + b.trim());</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 2 · Agent + a three-tool toolbox: real weather checks</div>
<textarea spellcheck="false">// Experiment 2 · Same question, toolbox attached — the model decides the next step, your code runs the tool
// Toolbox 11 lines + loop core 15 lines; weather is real-world data (Open-Meteo, no key)
const tools = {
  time: () => new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }),
  calc: (arg) => Function('"use strict"; return (' + arg + ')')(),
  weather: async (city) => {
    const geo = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(city) + '&amp;count=1&amp;language=zh')).json();
    if (!geo.results) return 'City not found: ' + city;
    const g = geo.results[0];
    const w = await (await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + g.latitude + '&amp;longitude=' + g.longitude + '&amp;current=temperature_2m&amp;timezone=auto')).json();
    if (w.error) return 'Weather API error: ' + (w.reason || 'unknown cause') + ' (try again later)';
    return g.name + ' is now ' + w.current.temperature_2m + ' °C';
  },
};
const SYSTEM = 'You have three tools. When you need one, output one line only (output nothing else):\nTOOL_CALL: time\nTOOL_CALL: weather <city>\nTOOL_CALL: calc <JS expression>\nAfter a "tool result", continue; when the task is done, output one line only:\nFINAL: <answer>';
const q = 'What time is it now? Which is hotter right now, Beijing or Shanghai, and by how much?';
const msgs = [
  { role: 'system', content: SYSTEM },
  { role: 'user', content: q },
];
for (let step = 1; step <= 8; step++) {
  const reply = await llm(msgs, { temperature: 0 });
  console.log('--- step ' + step + ': ' + reply.trim().slice(0, 60));
  msgs.push({ role: 'assistant', content: reply });
  const fin = reply.match(/FINAL:\s*(.+)/);
  if (fin) { console.log('✓ Done: ' + fin[1].trim()); break; }
  const call = reply.match(/TOOL_CALL:\s*(\w+)(?:\s+(.+))?/);
  if (!call || !tools[call[1]]) { console.log('⚠ Protocol violation — loop halted'); break; }
  const result = await tools[call[1]]((call[2] ?? '').trim());
  console.log('    your code ran ' + call[1] + ' → ' + result);
  msgs.push({ role: 'user', content: 'Tool result: ' + result });
}
console.log('Context ledger: ' + msgs.length + ' messages');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 3 · Circuit breaking and ledger bloat</div>
<textarea spellcheck="false">// Experiment 3 · Same task, step cap set to 2 — a multi-step task slams into the fuse
// Watch: with MAX=2 the task is guaranteed to get cut off before it is done; then watch the ledger thicken round by round
const tools = {
  time: () => new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }),
  calc: (arg) => Function('"use strict"; return (' + arg + ')')(),
  weather: async (city) => {
    const geo = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(city) + '&amp;count=1&amp;language=zh')).json();
    if (!geo.results) return 'City not found: ' + city;
    const g = geo.results[0];
    const w = await (await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + g.latitude + '&amp;longitude=' + g.longitude + '&amp;current=temperature_2m&amp;timezone=auto')).json();
    if (w.error) return 'Weather API error: ' + (w.reason || 'unknown cause') + ' (try again later)';
    return g.name + ' is now ' + w.current.temperature_2m + ' °C';
  },
};
const SYSTEM = 'You have three tools. When you need one, output one line only:\nTOOL_CALL: time\nTOOL_CALL: weather <city>\nTOOL_CALL: calc <JS expression>\nWhen the task is done, output one line only:\nFINAL: <answer>';
const q = 'What time is it now? Which is hotter right now, Beijing or Shanghai, and by how much?';
const msgs = [
  { role: 'system', content: SYSTEM },
  { role: 'user', content: q },
];
const MAX = 2;
for (let step = 1; step <= MAX; step++) {
  const reply = await llm(msgs, { temperature: 0 });
  msgs.push({ role: 'assistant', content: reply });
  console.log('step ' + step + ' ledger ' + msgs.length + ' msgs: ' + reply.trim().slice(0, 50));
  const fin = reply.match(/FINAL:\s*(.+)/);
  if (fin) { console.log('✓ Done: ' + fin[1].trim()); break; }
  const call = reply.match(/TOOL_CALL:\s*(\w+)(?:\s+(.+))?/);
  if (!call || !tools[call[1]]) { console.log('⚠ Protocol violation'); break; }
  const result = await tools[call[1]]((call[2] ?? '').trim());
  console.log('    ' + call[1] + ' → ' + result);
  msgs.push({ role: 'user', content: 'Tool result: ' + result });
}
if (!msgs[msgs.length - 1].content.includes('FINAL:')) {
  console.log('⚡ Fuse blown: no FINAL within ' + MAX + ' steps — the task is only partly done');
}</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

This thirty-line skeleton is the embryo of your product. Change three things and it crosses into another industry:

- **Swap the job description in system** — it goes from arithmetic clerk to your support desk, your research assistant;
- **Swap the toolbox in tools** — replace weather with a query endpoint from your own product (<span class="u-sketch">as long as it returns a string, neither the protocol nor the loop changes</span>);
- **Swap the task you hand it** — that is the q variable in the code; go from "what time is it, where is it hotter" to the thing you actually want to delegate every day.

The next ten episodes keep adding onto this skeleton, but the loop itself never changes again.

Three pits every beginner falls into — cleared in advance:

- The model breaks protocol (misspells TOOL_CALL, forgets FINAL) — <span class="u-sketch">the model is not broken; the protocol prompt is not firm enough</span>. Adding a few-shot example, or a line like "output only one of these two formats", improves things dramatically;
- Occasional flakiness persists even at temperature=0 — rerun once more. That very instability is the hook for the next episode, on evals;
- Wrong role in the ledger (tool results pushed as assistant) — the model starts asking and answering its own questions like two personalities sharing one head; <span class="u-sketch">to debug it, print the full ledger every round and read it</span>.

One subtler one I stepped on myself: when checking "has the model wrapped up?", I scanned the whole ledger for FINAL — except the word "FINAL:" appears in the protocol inside system, so the check was always true. <span class="u-sketch"><strong>Check only the last assistant message</strong>; nothing any other message says counts</span>.

### Checkpoint quiz (answer from memory)

1. **workflow vs. agent** in one sentence? (Who decides the flow)
2. The model "called" a tool — **who actually executes it**? Why is this design the seed of the guardrails to come?
3. Which roles' messages sit in the context ledger? **Forgetting to push which one** makes the model lose its memory?
4. How do you **weigh maxSteps** — too small truncates normal tasks, too large burns money? How many tool steps did Experiment 2's task take, and how many messages did the ledger hold when it wrapped up?

## The crucible: open questions and the next step

- **The loop got some answers right — how do you measure that?** The eyeballing era should end — that is the hook for M3 (evals).
- **How many tools is the right number?** <span class="u-sketch">The more tools, the worse the model's picks</span> — "menu design" unfolds in M5 (tools).
- **The ledger only grows — what do you do before hitting the wall?** Compression, trimming, and external memory are the main thread of M4 (RAG) and M6 (memory).

### Checklist

- Get all three experiments running, then check against Experiment 1's two ceilings: which one did each tool remove;
- Replace weather in tools with a real query from your own work (a company-internal API, your bookkeeping data — anything), touching only the toolbox and never the loop, and see whether the protocol still holds;
- Run the same task five times and write down whether each FINAL was right — when you reach M3, that is your first batch of eval data.

## Sources and further reading

<div class="ref-list">

- Anthropic — *Building Effective Agents* (2024) · [anthropic.com](https://www.anthropic.com/research/building-effective-agents) — the source of the definition: a workflow orchestrates along pre-defined code paths; an agent decides the process dynamically

</div>
