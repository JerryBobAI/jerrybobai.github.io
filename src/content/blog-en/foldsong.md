---
title: "FoldSong"
pubDate: 2026-12-11T23:00:00
tags: [management, agents]
summary: "Managing people taught me that management is lossy compression. Directing agent fleets taught me the channel is now clean — which moves the whole game up one level. Follow that curve to its limit and you arrive somewhere strange: a minor character in a science fiction novel, humming at his day job."
seoDescription: "From managing engineers to agent fleets to the Singer's foil: intent compression, the three channel losses, and a carbon-silicon duet."
figure: relay
cover: /covers/blog-foldsong.jpg
---

Monday morning, one-on-one. I walk my tech lead through the quarter's plan. He nods. He takes notes — better notes than mine. Three weeks later I ask how things are going, and the version he describes has drifted from the one in my head. Not dramatically; just enough that we spend the meeting re-aligning instead of reviewing. Six weeks after that, a risk detonates in the retro — one that had been growing quietly the entire time. Nobody hid it. Nobody thought it was worth escalating early. Everyone was busy.

For years I filed this under *people problems*: weak ownership, communication gaps, the usual. I was wrong. It is a <mark>channel problem</mark>. Managing people means pushing intent through a lossy channel — and almost every management technique I was ever taught is a patch on that channel.

The loss happens three times, and each loss is its own small hell:

- **Encoding loss** — what you said is not what they heard. Not because anyone lied, but because another mind decodes your words through its own goals, energy, and priors, and gets a different message back.
- **Decay** — what they correctly heard bleeds out over the following weeks. How much remains right now? Unknown, and unknowable without asking.
- **The black box** — even when the intent survives, you cannot see the execution state: how far along, what is at risk, and — the truly unnerving one — whether a known risk would ever surface on its own.

### The Lossy Art

Strip away the rituals and every management job reduces to two operations: **compression plus verification**. You compress what you want into instructions, context, and acceptance criteria. Another mind decompresses it and starts acting. You spend the rest of the cycle verifying and re-encoding.

Look at the standard toolkit with fresh eyes and you see they are all patches on a lossy channel:

- Written specs = redundancy: send the message twice, in two encodings
- Weekly syncs = periodic retransmission, before drift compounds
- Demos = early decoding checks, before the error propagates
- 1:1s = explicit acknowledgment requests
- Postmortems = error correction, after the fact

None of this is waste. With humans, the patches are most of the job — and that is fine, because <strong><mark>spec quality decides maybe half the outcome</mark></strong>. The other half is supplied by the person: humans quietly repair your bad specs. They never even mention it. You find out years later, when they leave and the process falls apart.

<div class="takeaway">Management is compression plus verification. Every ritual on the calendar is a patch on a lossy channel.</div>

### The Fleet

Last year I started directing agent fleets — ten, twenty parallel workers with a review queue in front of them — and the muscle memory all came back. Then it started misfiring. The same patches behave differently over silicon. Some die. Some get stronger. One inverts.

**Encoding loss: gone.** An agent decodes literally. There is no negotiation, no polite nodding, no priors quietly bending your words toward what the listener already planned to do. The channel arrives clean — <span class="u-sketch">which means every remaining distortion has exactly one source: the encoder. You.</span>

**Decay: gone, replaced by discipline.** Agents do not forget on a schedule. But nothing evaporates in the other direction either: <mark>whatever is not in the context does not exist</mark>. Decay does not disappear; it transmutes. The patch is no longer "check in often." It is "write the state down" — task lists, memory files, explicit handoffs between sessions.

**The black box: moved.** Every action is traced and replayable; I can reconstruct any run from six logged fields and know exactly why the agent did what it did. Execution state went from unknowable to overwhelming. But the box did not fully open. Failures outside your evaluation set fail in absolute silence. A human engineer who suspects the plan is wrong feels uneasy and eventually says so. An agent feels nothing. Unease was the last sensor, and <mark>silicon does not ship with one</mark>.

So the toolkit splits. Motivation, career growth, reading the room — gone, no longer part of the job. Small scopes, crisp acceptance criteria, verification loops — still here, now load-bearing. My own queue runs on the remainder: <span class="hl-data">approvals capped at five a day, two finished items audited at random</span>, because <mark>spot-checking is the only unease the system gets</mark>.

And underneath it all, the asymmetry the whole fleet runs on:

<p><span class="u-sketch">Humans quietly repair your bad specs. Agents faithfully amplify them.</span></p>

A bad spec under a good engineer produces a decent outcome and a quiet hallway conversation. <span class="u-sketch">A bad spec under an agent produces exactly what you asked for — at scale, at machine speed, with a straight face.</span>

<div class="takeaway">With people, spec quality is half the outcome. With agents, it is the whole outcome — management overhead does not vanish, it moves up a level.</div>

<figure role="img" aria-label="A three-by-three table titled Where the three losses die. Rows: encoding loss, memory decay, execution black box. Columns: people, agents, the Singer. People column: what you said is not what they heard; weeks bleed the message dry; status and risk stay unknown. Agents column: literal decoding, the encoder is you; context is existence, write the state down; full traces, evaluation-blind failures stay silent. Singer column: intent and act merge; executes while hummed; physics logs the result. Bottom note: management effort runs heavy, then load-bearing, then retired.">
<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 452" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="720" height="452" rx="10" fill="#faf9f6"/>
  <text x="360" y="34" text-anchor="middle" font-size="15" font-weight="600" fill="#44403c">Where the three losses die</text>
  <text x="248" y="66" text-anchor="middle" font-size="13" font-weight="600" fill="#7e4630">People</text>
  <text x="436" y="66" text-anchor="middle" font-size="13" font-weight="600" fill="#44403c">Agents</text>
  <text x="624" y="66" text-anchor="middle" font-size="13" font-weight="600" fill="#a8a29e">The Singer</text>
  <text x="18" y="106" font-size="12" font-weight="600" fill="#44403c">Encoding loss</text>
  <text x="18" y="122" font-size="10" fill="#a8a29e">said ≠ heard</text>
  <text x="18" y="202" font-size="12" font-weight="600" fill="#44403c">Memory decay</text>
  <text x="18" y="218" font-size="10" fill="#a8a29e">weeks bleed it dry</text>
  <text x="18" y="298" font-size="12" font-weight="600" fill="#44403c">Execution black box</text>
  <text x="18" y="314" font-size="10" fill="#a8a29e">status unknown</text>
  <rect x="158" y="84" width="180" height="68" rx="6" fill="#f2e7d2"/>
  <text x="248" y="112" text-anchor="middle" font-size="11" fill="#7e4630">what you said</text>
  <text x="248" y="128" text-anchor="middle" font-size="11" fill="#7e4630">≠ what they heard</text>
  <rect x="346.5" y="84.5" width="179" height="67" rx="6" fill="#ffffff" stroke="#d6d3cd" stroke-width="1"/>
  <text x="436" y="112" text-anchor="middle" font-size="11" fill="#44403c">literal decode —</text>
  <text x="436" y="128" text-anchor="middle" font-size="11" fill="#44403c">the encoder is you</text>
  <rect x="534.5" y="84.5" width="179" height="67" rx="6" fill="#f5f5f4"/>
  <text x="624" y="112" text-anchor="middle" font-size="11" fill="#78716c">intent and act merge</text>
  <text x="624" y="128" text-anchor="middle" font-size="11" fill="#78716c">into one gesture</text>
  <rect x="158.5" y="180.5" width="179" height="67" rx="6" fill="#f2e7d2"/>
  <text x="248" y="208" text-anchor="middle" font-size="11" fill="#7e4630">weeks bleed the</text>
  <text x="248" y="224" text-anchor="middle" font-size="11" fill="#7e4630">message dry</text>
  <rect x="346.5" y="180.5" width="179" height="67" rx="6" fill="#ffffff" stroke="#d6d3cd" stroke-width="1"/>
  <text x="436" y="208" text-anchor="middle" font-size="11" fill="#44403c">context is existence —</text>
  <text x="436" y="224" text-anchor="middle" font-size="11" fill="#44403c">write the state down</text>
  <rect x="534.5" y="180.5" width="179" height="67" rx="6" fill="#f5f5f4"/>
  <text x="624" y="208" text-anchor="middle" font-size="11" fill="#78716c">executes</text>
  <text x="624" y="224" text-anchor="middle" font-size="11" fill="#78716c">while hummed</text>
  <rect x="158.5" y="276.5" width="179" height="67" rx="6" fill="#f2e7d2"/>
  <text x="248" y="304" text-anchor="middle" font-size="11" fill="#7e4630">status and risk</text>
  <text x="248" y="320" text-anchor="middle" font-size="11" fill="#7e4630">stay unknown</text>
  <rect x="346.5" y="276.5" width="179" height="67" rx="6" fill="#ffffff" stroke="#d6d3cd" stroke-width="1"/>
  <text x="436" y="304" text-anchor="middle" font-size="11" fill="#44403c">full traces; eval-blind</text>
  <text x="436" y="320" text-anchor="middle" font-size="11" fill="#44403c">failures stay silent</text>
  <rect x="534.5" y="276.5" width="179" height="67" rx="6" fill="#f5f5f4"/>
  <text x="624" y="304" text-anchor="middle" font-size="11" fill="#78716c">physics logs</text>
  <text x="624" y="320" text-anchor="middle" font-size="11" fill="#78716c">the result, forever</text>
  <line x1="40.5" y1="392.5" x2="240" y2="392.5" stroke="#c26d4f" stroke-width="3" stroke-linecap="round"/>
  <line x1="252.5" y1="392.5" x2="430" y2="392.5" stroke="#c26d4f" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>
  <line x1="442.5" y1="392.5" x2="560" y2="392.5" stroke="#c26d4f" stroke-width="0.75" stroke-linecap="round" opacity="0.4"/>
  <text x="360" y="418" text-anchor="middle" font-size="11" fill="#78716c">management effort along the curve: heavy, then load-bearing, then retired</text>
</svg>
</div>
</figure>
<p class="fig-note">The same three losses, tracked across the three levels of the essay. The People column is where all management pain lives; the Singer column is where the curve ends.</p>

### The Singer's Day Job

In Liu Cixin's *Death's End*, the final book of the *Three-Body Problem* trilogy, there is a minor character with no name, listed in the cast simply as **the Singer**. He is a low-level operative of a civilization so far beyond humanity that his actual day job, on an ordinary shift, is sterilization. He hums a little tune. He flicks a **dual-vector foil** — a sheet of two dimensions, wrapped around nothing — toward the solar system, and watches it collapse into a vast, glittering painting of itself. Then he files the routine report and returns to his song. The scene is famous for its scale. What stays with me now is something smaller: <mark>it is the management curve, run all the way out</mark>.

Watch the three losses go quiet, one by one. No encoding loss — the intent and the act have merged into a single gesture; there is nothing left to mishear. No decay — the plan does not live in anyone's memory; it executes while it is being hummed. No black box — the result is written into the geometry of the system itself, permanent and legible to anyone who flies past. <strong><mark>Physics is the acceptance test</mark></strong>; verification as an activity has retired.

<span class="u-sketch">At the limit, the two operations management has always been — compression and verification — collapse into one.</span> That is the whole curve. The cleaner your channel, the less management remains, and at the end of the curve there is a being humming, and what it intends simply happens.

Which brings the discomfort. The Singer is not menacing. He is bored: this is routine work, the paper-pushing end of somebody else's grand strategy. Absolute execution breeds casualness. <span class="u-sketch">The scariest thing in the scene is not malice — it is that ending your world is somebody's Tuesday.</span>

<div class="takeaway">The end of the management curve: intent and execution merge into one gesture, and physics signs the acceptance test.</div>

### The Rules Don't Care

Zoom out once more — past civilizations, past galaxies — and you find the universe has been running the extreme version of this style all along: <mark>rules without supervision</mark>. No one-on-ones. No appeals process. No performance reviews, no calibration meetings, no HR department. Just rules, running unsupervised, with selection doing the only work that matters: <span class="u-sketch">whatever survives, survives. The rules do not care why.</span>

Which is why I no longer read the carbon-and-silicon question as a war with two endings. Look at where each side holds the irreversible advantage. The song stays carbon — intent, meaning, taste: the reasons anything is worth aiming at, and the only known source of the question *what should exist?* The foil goes silicon — execution, scale, speed, indifference to fatigue or fear. Neither side conquers the other. It is a **duet**: <span class="u-sketch">we keep the humming, they do the flattening</span>.

I think about that on Monday mornings now. The one-on-one still runs; the patches still work. But the curve only goes one direction, and there has never been a meeting anywhere on it to vote on where it ends. This convergence is not a policy anyone chose, and there is no appeals process — there is no one to appeal to.

<span class="u-sketch">The foil does not hate you. That was never on the table.</span>

<span class="u-sketch">You were always the singer. The only question is what is in your hand.</span>

<div class="takeaway">The song stays carbon; the foil goes silicon. A duet, not a replacement — we keep the humming, they do the flattening.</div>

## Sources and further reading

<div class="ref-list">

- Liu Cixin — *Death's End*, trans. Ken Liu (2016) — the Singer, the dual-vector foil, and the dimensional strike as routine work
- Andy Grove — *High Output Management* (1983) — a manager's output is the output of their organization plus the output of neighboring ones under their influence; the leverage definition this essay pushes to its limit
- Peter Drucker — *The Practice of Management* (1954) — management by objectives: the original intent-compression protocol
- Anthropic — *Building effective agents* (2024), [anthropic.com](https://www.anthropic.com/research/building-effective-agents) — the practitioner's baseline for directing fleets: small scopes, verifiable steps, human checkpoints

</div>
