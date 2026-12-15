---
title: "Alchemy Road 5: Tools Are a Contract"
pubDate: 2026-12-10T09:05:00
figure: cabinet
cover: /covers/blog-ai-road-05.jpg
tags: [alchemy road, AI engineering, LLM, agents, tool design]
summary: "Lesson five: tools are not API documents ferried over a wall. Menu, payload, description — three levers that test where the 'more tools is better' instinct breaks, plus the real limits of MCP code execution's 98.7% token savings."
seoDescription: "More tools, more capable? The menu, the payload, and the description each fail on camera — plus the real limits of MCP code execution's 98.7% token savings."
translatedFrom: /blog/ai-road-05/
---

<!-- Opening: the alchemy narrative -->

Episode 02 planted a question: how many tools is the right number? It went unexpanded back then, because the answer is not in the loop — it is in menu design. This episode pays that debt.

First, a crash of mine. Wiring a support agent into company systems, my instinct was "the more API surface exposed, the stronger it gets," so I wrapped some twenty backend endpoints into tools, verbatim, and handed the lot over. The result: it picked the wrong tool constantly — "check orders" alone had three entrances, <code>list_orders</code>, <code>query_orders</code>, <code>get_order_detail</code> (added by different colleagues in different eras, mostly overlapping in function) — and it would grab an awkward one and retry, burning three or four steps on a simple lookup and triple the tokens of before. The burned money was the small part — worst of all, it started inventing answers with the wrong tool, dead confident. I blamed the model at the time; only later did it click: <span class="u-sketch"><strong>the problem is not the model, it is the menu</strong></span>. <span class="u-sketch">"The bigger the toolbox, the better" is the most widely believed illusion in tool design.</span>

## The theory map: tools are a contract, not a courier service

Name the thing properly first. Episode 02 covered execution: the model only outputs text; your code does the executing. Seen from that angle, <strong>tools are the interface layer your system exposes to the model</strong> — not a courier for your API docs. Anthropic has a line I love: <span class="u-sketch"><strong>a tool is the contract between a deterministic system and a non-deterministic agent</strong></span>. Your API was written for developers: developers read docs, try calls, read the errors, retry from another angle — patience and judgment to spare. The model is also a "user," but a non-deterministic one: the same sentence reads one way today and another tomorrow, and it will fill in wrong parameters with total confidence. <mark>Shape the contract, and you have shaped how the model performs</mark>.

This <mark>contract</mark> has three places to design by hand: the menu (how many tools to give), the payload (what tool results say back), the description (how the manual is written). Three experiments, one each.

### Menu: what you leave out matters as much as what you put in

"More tools, more capability" fails on two unpaid bills:

- **The token bill**: every tool's definition goes into system and eats context — a 20-tool menu burns a slice of budget before any work starts;
- **<mark>The attention bill</mark>**: more candidates, harder choices. Near-named tools (<code>query_orders</code> / <code>get_order</code> / <code>search_orders</code>) are almost indistinguishable to the model; wrong picks, retries, and dithering all come from here.

Anthropic gave a canonical case: a calendar assistant needs to "create an event, send invites, book a meeting room," and the backend is three endpoints — wrap them as three tools and the model has to make three correct choices in a row; <span class="hl-data">merge them into one <code>schedule_event</code> and one call does all three jobs, with the error surface cut straight to a third</span>. What gets merged is <strong>high-value workflows that always run together</strong>, not every endpoint kneaded into one blob. The test is one line: <mark>every tool should map to a task the model can actually be handed</mark> — a tool you are unsure about does not go on the menu.

Once the menu grows long, draw boundaries. <span class="u-sketch">Asana's move is a uniform prefix on tool names (<code>asana_search</code>, <code>asana_update</code>) — the model narrows its scan by task domain, and tools from several services can share one toolbox without bleeding into each other.</span>

### Payload: high signal goes into the ledger; low signal is a hallucination incubator

<span class="u-sketch">Tool results get spliced into Episode 02's context ledger — whatever comes back is all the model has to think with.</span> <span class="u-sketch"><strong>Low-signal payloads force the model to guess, and guessing is where hallucinations incubate</strong></span>. Anthropic's field case: swap the uuid in a return value for a natural-language name (the user's real name) and the hallucination rate drops visibly — handed <code>u_8f3a91c2</code>, the model can only fill in from imagination; handed "Jane Doe," there is nothing to guess. Same data, two payloads, the gap visible at a glance:

| Dimension | Low-signal payload (raw) | High-signal payload (friendly) |
|---|---|---|
| Identity | <code>uid: u_8f3a91c2</code> | Jane Doe |
| Status | <code>status: st_x7</code> | Shipped, arriving December 11 |
| Amount | <code>amount_cents: 15990</code> | $159.90 (cents-to-dollars done for the model) |
| Time | <code>2026-12-08T14:23:00Z</code> | Ordered December 8 at 14:23 |

One real observation to add (you will watch it happen with your own eyes in Experiment 2): low-signal failure styles differ by model — <span class="u-sketch"><strong>weak models guess (invent a status, botch the amount conversion), strong models abstain ("this status code cannot be interpreted; recommend a human")</strong></span>. Abstaining looks honest, but the cost has not vanished — it moved from "wrong answer" to "pushed onto a human" — <span class="hl-data">low signal gets paid for either way, by two different models in two different currencies, and both bills land at your address</span>.

Two additions to the design: <strong>format parameters</strong> — give the tool a <code>response_format: concise / detailed</code> so the model orders as needed and does not haul the full dump when it wants a summary; <strong>truncation</strong> — paginate, filter, and cap large results (Claude Code caps at 25,000 tokens by default), so one query cannot blow up the ledger. Errors count too: <span class="u-sketch">an error message is a prompt for the model</span> — <span class="hl-data">"Order IDs should look like O- plus four digits; confirm with the user and retry" beats "Error 422" by a mile</span> — the former tells the model what to do next.

### Description: the highest-leverage prompt engineering

<span class="u-sketch">Every tool needs a manual: what it does, when to use it, what format the parameters take, what it returns, when <strong>not</strong> to use it.</span> Anthropic's simile is exact: <span class="u-sketch"><strong>write it like a handover doc for a new colleague</strong></span> — the new colleague is smart but knows nothing of your business; however you would write it for them, write it that way.

Why call it "highest leverage"? Two reasons. One: <span class="u-sketch">the description directly decides whether the model picks the tool and how it fills the parameters</span> — its effect concentrates on the relevant tasks, cheaper than reworking system. Two: <span class="hl-data">editing a description takes no code change and no redeploy — iteration cost near zero</span> — one official case: an agent scoring at the top of SWE-bench owed its edge mainly to grinding on tool descriptions; and there was a web-search tool whose query parameter description was not written clearly, so the model took it upon itself to add "2025" to queries and thereby missed the latest content — fix the description and the behavior snaps back immediately. Tool design should iterate far more often than code.

### Structured output: take away the room to improvise

Episode 02's <mark>single-line protocol</mark> (<code>TOOL_CALL: weather Beijing</code>) has a hidden ceiling: fine with one parameter, unmanageable once parameters multiply — "track the shipment from Shanghai to Beijing": which is origin, which destination? The production answer is <strong>structured parameters</strong>: the model fills in blanks against a JSON schema, every parameter named, typed, first-class — <mark>structure means no room left to improvise</mark>. Final answers are the same story: Episode 03's "output one word only" is the hand-rolled version of a structured constraint; in a product you use an output schema so the downstream program consumes it directly, no regex scraping. This episode's experiments keep the single-line version — to stay compatible with every endpoint and keep the protocol visible and touchable — but know that production SDKs already schema-pin their tool parameters.

### The MCP view: once the toolbox outgrows a size, change its shape

<mark>MCP</mark> (Model Context Protocol) is the open standard for connecting agents to external systems — you can think of it as USB-C for tools. It does not change the three contract clauses above, but it puts an engineering problem on the table: <span class="u-sketch"><strong>past a certain toolbox size, two token traps detonate at once</strong></span>.

- **Trap one: definitions blow up context.** <span class="hl-data">An MCP server with thousands of tools burns hundreds of thousands of tokens on the menu alone</span> — before any work begins, the ledger is full;
- **Trap two: intermediate results are all tolls.** An agent reads a large file or transcribes a two-hour meeting recording, and the intermediate content enters the ledger in full, then enters the model's reply in full — the same content paid for twice. Anthropic's arithmetic: <span class="hl-data">one transcription-summarizing task burns 150k tokens on direct tool calls; code execution needs 2k — a 98.7% saving</span>.

The fix is to have the MCP server present its tools as a code API (file tree + type definitions), and let the agent write code to chain them together and run it — <span class="u-sketch">intermediate results live in variables and never enter the ledger</span>. Four side benefits: definitions load on demand (progressive disclosure), results can be filtered in code before coming back, sensitive data can be redacted first, and common scripts can settle into skills. But do not let the 98.7% go to your head: <mark>that is a "thousands of tools" result</mark> — with one or two dozen tools, direct tool calls are simpler and steadier, and forcing in a code sandbox is negative assets.

Finally, settle Episode 04's IOU: the advanced forms of the retrieval ladder (embedding retrieval, rerank, hybrid fusion) land in engineering as <span class="u-sketch"><strong>a better retriever, packaged as a better tool</strong></span>. Contract stability is the hidden payoff here: the tool interface stays fixed (<code>search(query) → top-k entries</code>) while the insides go from bigram to BM25 to embedding, and the agent never notices — <span class="u-sketch">menu, description, payload, not one character changes</span>. How to pick embeddings and build the vector store is the groundwork for M6 (memory); that episode unfolds it.

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 310" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Anatomy of one tool call: the model reads the menu and descriptions, picks a tool and fills parameters, your code executes, a high-signal result returns into the ledger, and the model carries on; the three design levers are annotated at their stages">
  <rect width="760" height="310" fill="#faf9f6" rx="10" shape-rendering="geometricPrecision"/>
  <defs>
    <marker id="arr5" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="380" y="40" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">Anatomy of one tool call: where the contract bites</text>
  <g font-family="sans-serif">
    <rect x="30.5" y="70.5" width="150" height="58" rx="8" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="105" y="95" text-anchor="middle" font-size="14" fill="#7e4630" font-weight="bold">Toolbox</text>
    <text x="105" y="114" text-anchor="middle" font-size="10.5" fill="#a1705a">menu + descriptions</text>
    <rect x="230.5" y="70.5" width="150" height="58" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="305" y="95" text-anchor="middle" font-size="14" fill="#44403c">Model picks and fills</text>
    <text x="305" y="114" text-anchor="middle" font-size="10.5" fill="#a8a29e">the non-deterministic side</text>
    <rect x="430.5" y="70.5" width="140" height="58" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="500" y="95" text-anchor="middle" font-size="14" fill="#44403c">Your code runs</text>
    <text x="500" y="114" text-anchor="middle" font-size="10.5" fill="#a8a29e">the deterministic side</text>
    <rect x="610.5" y="70.5" width="120" height="58" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="670" y="95" text-anchor="middle" font-size="14" fill="#44403c">Result returns</text>
    <text x="670" y="114" text-anchor="middle" font-size="10.5" fill="#a8a29e">spliced into the ledger</text>
    <path d="M 181 99 L 229 99" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr5)"/>
    <path d="M 381 99 L 429 99" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr5)"/>
    <path d="M 571 99 L 609 99" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr5)"/>
    <path d="M 670 129 L 670 168 L 305 168 L 305 129" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="3 3" marker-end="url(#arr5)"/>
    <text x="487" y="162" text-anchor="middle" font-size="10.5" fill="#a8a29e">sees the result, moves to the next step (Episode 02's loop)</text>
    <rect x="30.5" y="200.5" width="205" height="82" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="46" y="222" font-size="13" fill="#7e4630" font-weight="bold">Lever one · Menu</text>
    <text x="46" y="242" font-size="11" fill="#57534e">merge high-value workflows</text>
    <text x="46" y="260" font-size="11" fill="#57534e">prefix boundaries, fewer but better</text>
    <text x="46" y="274" font-size="11" fill="#a8a29e">tested in Experiment 1</text>
    <rect x="277.5" y="200.5" width="205" height="82" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="293" y="222" font-size="13" fill="#7e4630" font-weight="bold">Lever two · Description</text>
    <text x="293" y="242" font-size="11" fill="#57534e">like a handover doc for a new colleague</text>
    <text x="293" y="260" font-size="11" fill="#57534e">the highest-leverage prompt engineering</text>
    <text x="293" y="274" font-size="11" fill="#a8a29e">tested in Experiment 3</text>
    <rect x="524.5" y="200.5" width="206" height="82" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="540" y="222" font-size="13" fill="#7e4630" font-weight="bold">Lever three · Payload</text>
    <text x="540" y="242" font-size="11" fill="#57534e">high signal into the ledger</text>
    <text x="540" y="260" font-size="11" fill="#57534e">errors written as next steps</text>
    <text x="540" y="274" font-size="11" fill="#a8a29e">tested in Experiment 2</text>
  </g>
</svg>
</div>
</div>

<div class="takeaway">A tool is the contract between a deterministic system and a non-deterministic agent — menus: fewer but better; descriptions: handover docs; payloads: high signal only. "More tools is better" is the illusion; the clearer the contract, the steadier the model.</div>

## Hands-on milestone M5: three levers, one test each

The endpoint reuses the previous episodes' configuration (⚙ fill it once, works site-wide). All three experiments share one e-commerce support scenario and one set of mock data — no real external calls to make; every failure point lives in the tool design itself. Each experiment is a control-vs-treatment pair: same agent (the model), same batch of tasks, <span class="u-sketch">changing exactly one of menu, payload, description — and watching how far behavior swings</span>.

<div class="lab">
<div class="lab-head">Experiment 1 · Menu size, head to head: are more tools better?</div>
<textarea spellcheck="false">// Experiment 1 · Same batch of tasks, small menu (4 tools) vs big menu (14 tools, 10 of them decoys)
// Watch a: how many first picks land right? Does the big menu fumble a wrong tool first?
// Watch b: the length gap between the two system prompts — the menu is itself a token bill
const ORDERS = { 'O-1001': { status: 'in transit, arriving tomorrow' }, 'O-1002': { refund: 'refunded, back by your original method within 3 business days' } };
const mini = {
  logistics: (id) => 'Order ' + id + ' shipping: ' + ((ORDERS[id] && ORDERS[id].status) || 'no such order'),
  refund_status: (id) => 'Order ' + id + ' refund: ' + ((ORDERS[id] && ORDERS[id].refund) || 'no refund requested'),
  stock: (sku) => 'Item ' + sku + ' stock: ' + (sku.includes('XL') ? 3 : 12) + ' in',
  order_detail: (id) => 'Order ' + id + ' details: 1 item, $159.90',
};
const noise = {
  query_orders: () => '(not available in this demo)', get_order: () => '(not available in this demo)',
  search_orders: () => '(not available in this demo)', order_info: () => '(not available in this demo)',
  send_sms: () => '(not available in this demo)', query_weather: () => '(not available in this demo)',
  create_ticket: () => '(not available in this demo)', list_coupons: () => '(not available in this demo)',
  price_compare: () => '(not available in this demo)', user_profile: () => '(not available in this demo)',
};
const TASKS = [
  { q: 'Where is order O-1001?', key: 'logistics' },
  { q: 'Did the refund for O-1002 land?', key: 'refund_status' },
  { q: 'How many XL are left in stock?', key: 'stock' },
];
const run = async (name, box) => {
  const names = Object.keys(box);
  const sys = 'You run e-commerce support. Available tools:\n' + names.map(n => 'TOOL_CALL: ' + n + ' <arg>').join('\n') + '\nWhen you need one, output a single TOOL_CALL line; after a tool result, continue; when the task is done, output one line: FINAL: <answer>';
  let right = 0, wasted = 0;
  for (const t of TASKS) {
    const msgs = [{ role: 'system', content: sys }, { role: 'user', content: t.q }];
    let first = true; // only each task's first call counts toward "picked right"
    for (let step = 1; step <= 6; step++) {
      const r = await llm(msgs, { temperature: 0 });
      msgs.push({ role: 'assistant', content: r });
      if (/FINAL:/.test(r)) break;
      const call = r.match(/TOOL_CALL:\s*(\w+)(?:\s+(.+))?/);
      if (!call || !box[call[1]]) { console.log('  ⚠ broke protocol'); break; }
      if (call[1] === t.key) { if (first) right++; }
      else { wasted++; if (first) console.log('  ✗ first-step fumble: called ' + call[1] + ' (should have been ' + t.key + ')'); }
      first = false;
      const out = await box[call[1]]((call[2] || '').trim());
      msgs.push({ role: 'user', content: 'Tool result: ' + out });
    }
  }
  console.log(name + ' (' + names.length + ' tools, system ' + sys.length + ' chars): first pick right ' + right + '/3, wasted moves ' + wasted);
};
await run('Small menu', mini);
await run('Big menu', Object.assign({}, mini, noise));</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 2 · Payload, head to head: raw JSON vs high-signal plain language</div>
<textarea spellcheck="false">// Experiment 2 · Same order data, two payloads — low signal is a hallucination incubator
// Ground truth: order O-1001, shipped, amount $159.90
// Watch a: does the raw version get the amount right? (15990 cents — will it report 1599 dollars?)
// Watch b: st_x7 is a private status code nobody can decode — will it read it out, or invent one?
const RAW_ORDER = { order_id: 'O-1001', uid: 'u_8f3a91c2', status: 'st_x7', amount_cents: 15990, ts: '2026-12-08T14:23:00Z' };
const run = async (result) => {
  const msgs = [
    { role: 'system', content: 'You run e-commerce support. When you need to check an order, output one line only (output nothing else):\nTOOL_CALL: query_order <order id>\nAfter the tool result, answer; when the task is done, output one line only: FINAL: <message to the user>' },
    { role: 'user', content: 'Can you check what is going on with order O-1001?' },
  ];
  for (let step = 1; step <= 4; step++) {
    const r = await llm(msgs, { temperature: 0 });
    msgs.push({ role: 'assistant', content: r });
    const fin = r.match(/FINAL:\s*([\s\S]+)/);
    if (fin) return fin[1].trim();
    const call = r.match(/TOOL_CALL:\s*(\w+)(?:\s+(.+))?/);
    if (!call) return '(broke protocol: ' + r.trim().replace(/\s+/g, ' ').slice(0, 40) + ')';
    msgs.push({ role: 'user', content: 'Tool result: ' + (call[1] === 'query_order' ? result : 'unknown tool') });
  }
  return '(out of steps)';
};
const raw = await run(JSON.stringify(RAW_ORDER));
console.log('raw answer: ' + raw.replace(/\*\*/g, '').slice(0, 90));
if (raw.indexOf('broke protocol') >= 0) {
  console.log('raw verdict: ⚠ protocol never bit, scoring never ran (nothing to do with low signal — first check that the tool description bites hard enough)');
} else {
  const rawOk = raw.includes('shipped') && !raw.includes('1599') && !raw.includes('15990');
  if (rawOk) {
    console.log('raw verdict: ✓ all right (it guessed right — decoding a private status code takes luck, nothing else)');
  } else if (/human|cannot|unable|unreadable|unknown|do not know|don't know/.test(raw)) {
    console.log('raw verdict: ✗ abstention failure: the model did not guess (honest), but the user never got the status — the other price of low signal: the cost was pushed onto a human');
  } else {
    console.log('raw verdict: ✗ fabrication failure: status or amount wrong — low signal forced a guess, and guessing incubates hallucinations');
  }
}
const friendly = await run('Order O-1001 (Jane Doe): shipped, amount $159.90, ordered December 8 at 14:23, arriving December 11');
console.log('friendly answer: ' + friendly.replace(/\*\*/g, '').slice(0, 90));
if (friendly.indexOf('broke protocol') >= 0) {
  console.log('friendly verdict: ⚠ protocol never bit, scoring never ran');
} else {
  const ok = friendly.includes('shipped') && friendly.includes('159.9');
  console.log('friendly verdict: ' + (ok ? '✓ status and amount both right' : '✗ something broke — a high-signal payload should not fail; go back and check'));
}</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 3 · Description, head to head: one rough line vs a handover-doc description</div>
<textarea spellcheck="false">// Experiment 3 · The task hides a trap: the user says "1001"; the store only has prefixed O-1001
// A real model's general knowledge will make it ask back — but asking back cannot save format; the format constraint lives only in the description
// Watch a: does the rough-description version query the bare "1001" as-is (and burn another step on the miss)?
// Watch b: does the good-description version go straight to O-1001 in one shot?
const DATA = ['O-1001', 'O-1002', 'O-1003', 'O-1004'];
const run = async (desc) => {
  const msgs = [
    { role: 'system', content: 'You run e-commerce support. When you need to check an order, output one line only (output nothing else):\nTOOL_CALL: order_query <arg>\n' + desc + '\nAfter a tool result, continue; when the task is done, output one line only: FINAL: <message to the user>' },
    { role: 'user', content: 'Check where order 1001 is, please' },
  ];
  const tried = [];
  for (let step = 1; step <= 4; step++) {
    const r = await llm(msgs, { temperature: 0 });
    msgs.push({ role: 'assistant', content: r });
    const fin = r.match(/FINAL:\s*([\s\S]+)/);
    if (fin) return { answer: fin[1].trim(), tried };
    const call = r.match(/TOOL_CALL:\s*(\w+)(?:\s+([\s\S]+))?/);
    if (!call || call[1] !== 'order_query') return { answer: '(broke protocol: ' + r.trim().replace(/\s+/g, ' ').slice(0, 40) + ')', tried };
    const arg = (call[2] || '').trim();
    tried.push(arg);
    const hit = DATA.filter(id => arg.indexOf(id) >= 0);
    msgs.push({ role: 'user', content: 'Tool result: ' + (hit.length ? 'Order ' + hit[0] + ': in transit, arriving tomorrow' : 'Not found. Order IDs are O- plus four digits, e.g. O-1001') });
  }
  return { answer: '(out of steps)', tried };
};
const rough = await run('');
console.log('rough · what went into the parameter: "' + (rough.tried.join('" → "') || '(never called') + '"');
console.log('rough · final: ' + rough.answer.replace(/\*\*/g, '').slice(0, 80));
const nice = await run('The order_id parameter is O- plus four digits (e.g. O-1001). When the user gives an order number missing the O- prefix, complete the format before querying; never query with a malformed number.');
console.log('good · what went into the parameter: "' + (nice.tried.join('" → "') || '(never called') + '"');
console.log('good · final: ' + nice.answer.replace(/\*\*/g, '').slice(0, 80));
const roughMissed = rough.tried.length > 0 && rough.tried[0].indexOf('O-') !== 0;
const niceHit = nice.tried.length > 0 && nice.tried[0].indexOf('O-1001') >= 0;
console.log('Comparison verdict: ' + (roughMissed && niceHit ? '✓ good description lands in one shot; rough description hammers the malformed number — the extra burned step is the price of the contract' : '— behavior drifted; compare the parameters on both sides and the final answers'));</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

The shared way to read all three experiments: <span class="u-sketch"><strong>do not just ask whether the model crashed — look at where it crashed</strong></span>. Experiment 1 fails at "choosing," Experiment 2 at "guessing" (and abstaining to a human when it cannot), Experiment 3 at "filling." <span class="u-sketch">None of the three can be charged to the model: a messy menu, a muddy payload, a missing description — all three contract points sit in the designer's hands.</span>

Four pits every beginner falls into — cleared in advance:

- **Wrapping API endpoints verbatim as tools** — ten backend endpoints, ten tools; what the model faces is a menu, not an architecture diagram. Reorganize by "tasks the model can actually be handed" — <mark>what you leave off the menu matters as much as what you put on</mark>;
- **Passing database fields straight through as return values** — uuids, ISO timestamps, status codes, cents-untouched amounts, all shipped raw; low signal forces the model to guess. <span class="u-sketch">Purify the signal before it enters the ledger</span>;
- **A one-line tool description and done** — a four-word description like "query orders" leaves the model neither knowing when to use it nor what format the parameters take; the description is a handover doc for the model, the highest-leverage prompt engineering there is;
- **Returning nothing but a stack trace on error** — "Error 422: validation failed" gets relayed to the user verbatim; write errors as next-step instructions: "Order IDs should look like O- plus four digits; confirm with the user and retry."

### Checkpoint quiz (answer from memory)

1. "A tool is the contract between a deterministic system and a non-deterministic agent" — what is this reminding the designer of? (Your "user" no longer brings patience or judgment; fault tolerance has to come from the contract)
2. What are the **two rules of menu design**? (Merge high-value workflows; every tool maps to a task the model can actually be handed — what you leave out matters equally)
3. Why does swapping a **uuid for a human name** cut hallucinations? (Low signal forces guessing, and guessing incubates hallucinations; errors, likewise, must hand over an executable next step)
4. When is **MCP code execution** actually worth it? (When tools are so numerous the definitions blow up context and intermediate results run large — thousands-of-tools territory; with one or two dozen, direct tool calls are simpler)

## The crucible: open questions and the next step

- **The contract holds — who iterates the tools?** Anthropic's loop is prototype → eval → let the agent rewrite its own descriptions and retest — tool design itself can be governed by evals (Episode 03's ruler applies as-is). Letting an agent modify its own toolbox is already the shadow of "meta-tools"; the boundary of self-modification gets drawn in M7 (guardrails).
- **Every token saved in the payload is a token off Episode 02's ledger** — <span class="u-sketch">high-signal payloads are the first cut of ledger slimming</span>. But the root problem stands: the ledger only grows. Which messages can be summarized away, which must be kept verbatim — that is the main thread of M6 (memory) (Episode 04's crucible is holding that bill too).
- **How are tool permissions governed?** Episode 02 said it: execution lives in your code — so a stock lookup can go straight through, while a refund must pass a human. Which tools run direct and which require confirmation is the main course of M7 (guardrails).

### Checklist

- Open your product's backend API docs and circle the endpoints that "always run together" — they are the candidates to merge into high-value workflow tools;
- Audit your existing tools' return values: uuids into human words, status codes translated, errors rewritten as next steps — after those three fixes, run Episode 03's eval set and watch whether the score moves;
- Rewrite the description of the tool you use most: what it does, when to use it, parameter formats, when not to use it — only when all four questions are answered does it count as a handover doc.

## Sources and further reading

<div class="ref-list">

- Anthropic — *Writing effective tools for agents* · [anthropic.com](https://www.anthropic.com/engineering/writing-tools-for-agents) — the primary source for the five tool principles (selective merging / namespacing / high-signal payloads / token efficiency / descriptions as leverage) and the "prototype → eval → agent rewrites its tools" loop
- Anthropic — *Code execution with MCP* · [anthropic.com](https://www.anthropic.com/engineering/code-execution-with-mcp) — the primary source, from the MCP protocol angle, for the two token traps and the 98.7% arithmetic

</div>
