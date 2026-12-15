---
title: "Terence Tao: Veterans Fade First"
pubDate: 2026-12-14T12:00:00
tags: [AI, deskilling, engineering skills, methodology, cognition]
summary: "Terence Tao warns that AI's most dangerous side effect is deskilling — and the collapse is most hidden in veterans, whose accumulated muscle memory manufactures the illusion of 'I've still got it'. This post turns the warning into a five-item hand-feel checkup, takes it myself on the spot — writing from scratch scores a 3 — and folds it into one formula: skill = cognition × friction."
seoDescription: "Terence Tao warns AI's most dangerous side effect is deskilling — and veterans fade first. A five-item hand-feel checkup, taken on the spot: I score 3/10."
origin: 原创
figure: sieve
cover: /covers/blog-tao-deskilling.jpg
---

The people who wrote code for a decade fade faster than beginners — Terence Tao has a name for this: <mark>deskilling</mark>.

First, pin down the sourcing: my material is a 44-second Chinese-translated clip of a World Science Festival interview; I haven't watched the full conversation. Everything attributed to Tao below should be read as reported speech, not quotation. The gist of the clip: AI's most dangerous side effect is skill decay — even if you hand-wrote code for ten-plus years, once you get used to letting AI generate for you, the ability to program unaided erodes quickly. He calls it deskilling.

Yet Tao himself is not anti-AI. He is one of the heaviest AI users in mathematics — Lean formal proofs, AI-assisted derivation. The warning comes from the mouth of its deepest user, which carries far more weight than bystander anxiety.

That same night I scrolled past another post, citing *The Awakening of Cognition*: input alone is not enough; what matters is action — reading and practice must spiral upward. Two posts about unrelated things, yet they kept saying the same sentence to me. I'll set that aside and collect it at the end.

This piece does three things: explain the mechanism of "fading" (why veterans are the more hidden case); lay out evidence others have gathered; then put myself into a five-item hand-feel checkup and take it on the spot — scores revealed at the end, <mark>one of them ugly</mark>. You can take the same checkup yourself.

<div class="fig-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 262" font-family="PingFang SC, sans-serif">
  <rect x="0.5" y="0.5" width="679" height="261" rx="10" fill="#faf9f6" stroke="#d6d3cd" shape-rendering="geometricPrecision"/>
  <text x="26" y="34" font-size="13" fill="#44403c" font-weight="bold">Hand-feel checkup (out of 10)</text>
  <text x="616" y="34" font-size="10" fill="#a8a29e" text-anchor="end">five items of AI-era engineering ability</text>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="48" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="68">Write from scratch</text>
    <text x="172" y="68" font-size="10" fill="#78716c">produce runnable code with no AI, starting from zero</text>
    <rect x="596" y="54" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="68" font-size="11" fill="#c26d4f" text-anchor="middle" font-weight="bold">?</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="88" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="108">Predict, then compare</text>
    <text x="172" y="108" font-size="10" fill="#78716c">before AI answers, think how you'd write it and where it'd break</text>
    <rect x="596" y="94" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="108" font-size="11" fill="#c26d4f" text-anchor="middle" font-weight="bold">?</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="128" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="148">Debug independently</text>
    <text x="172" y="148" font-size="10" fill="#78716c">form your own hypothesis first; use AI second</text>
    <rect x="596" y="134" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="148" font-size="11" fill="#c26d4f" text-anchor="middle" font-weight="bold">?</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="168" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="188">Architecture judgment</text>
    <text x="172" y="188" font-size="10" fill="#78716c">see through AI's over-engineering and wrong proposals</text>
    <rect x="596" y="174" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="188" font-size="11" fill="#c26d4f" text-anchor="middle" font-weight="bold">?</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="208" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="228">Output to verify</text>
    <text x="172" y="228" font-size="10" fill="#78716c">write after reading; test understanding through output</text>
    <rect x="596" y="214" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="228" font-size="11" fill="#c26d4f" text-anchor="middle" font-weight="bold">?</text>
  </g>
  <text x="340" y="256" font-size="10" fill="#a8a29e" text-anchor="middle">scores blank — the author's own results are revealed at the end; one of them is ugly</text>
</svg>
</div>

## 1. The mechanism: one muscle serves two jobs

What we call hand-feel is an <mark>internal model</mark> grown in the head: you write enough to know where errors hide, debug enough to sense where a bug probably lives. And that model grows in only one way — the loop of <mark>predict, err, correct</mark>. When you hand-write code, errors land in your own hands and corrections happen inside your own head; the model gets sharper with every lap.

AI outsources this loop. The code is generated by AI, errors happen on the AI's side, corrections are done by AI — across the whole process you do exactly one thing: look at the result and say "works" or "doesn't". The outcome is fast and pretty, but you never once ran that effortful loop. The friction is gone, so the model stops growing.

<div class="fig-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 310" font-family="PingFang SC, sans-serif">
  <rect x="0.5" y="0.5" width="679" height="309" rx="10" fill="#faf9f6" stroke="#d6d3cd" shape-rendering="geometricPrecision"/>
  <text x="26" y="32" font-size="12" fill="#44403c" font-weight="bold">Writing by hand: the loop lives in you</text>
  <g>
    <rect x="36" y="46" width="128" height="36" rx="6" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="100" y="69" font-size="12" fill="#7e4630" text-anchor="middle" font-weight="bold">Predict</text>
    <rect x="196" y="46" width="128" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="260" y="69" font-size="12" fill="#44403c" text-anchor="middle">Write</text>
    <rect x="356" y="46" width="128" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="420" y="69" font-size="12" fill="#44403c" text-anchor="middle">Err</text>
    <rect x="516" y="46" width="128" height="36" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="580" y="69" font-size="12" fill="#44403c" text-anchor="middle">Correct</text>
    <g stroke="#c26d4f" stroke-width="1" fill="none">
      <line x1="164" y1="64" x2="192" y2="64"/><path d="M192 64 l-3.5 -2.5 M192 64 l-3.5 2.5"/>
      <line x1="324" y1="64" x2="352" y2="64"/><path d="M352 64 l-3.5 -2.5 M352 64 l-3.5 2.5"/>
      <line x1="484" y1="64" x2="512" y2="64"/><path d="M512 64 l-3.5 -2.5 M512 64 l-3.5 2.5"/>
      <path d="M580 82 L580 102 L100 102 L100 88" stroke-dasharray="4 3"/>
      <path d="M100 88 l-2.5 4 M100 88 l2.5 4"/>
    </g>
    <text x="340" y="122" font-size="10" fill="#7e4630" text-anchor="middle" font-weight="bold">Every lap, internal model +1</text>
  </g>
  <line x1="26" y1="140" x2="654" y2="140" stroke="#d6d3cd" stroke-width="1"/>
  <text x="26" y="166" font-size="12" fill="#44403c" font-weight="bold">AI writes for you: the loop lives in it</text>
  <g>
    <rect x="36" y="182" width="136" height="64" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="104" y="210" font-size="13" fill="#44403c" text-anchor="middle" font-weight="bold">You</text>
    <text x="104" y="232" font-size="10" fill="#78716c" text-anchor="middle">say "works" or "doesn't"</text>
    <g stroke="#a8a29e" stroke-width="1" fill="none">
      <line x1="172" y1="204" x2="206" y2="204"/><path d="M206 204 l-3.5 -2.5 M206 204 l-3.5 2.5"/>
      <text x="190" y="196" font-size="9" fill="#a8a29e" text-anchor="middle" stroke="none">request</text>
      <line x1="206" y1="232" x2="172" y2="232" stroke-dasharray="3 2"/><path d="M172 232 l3.5 -2.5 M172 232 l3.5 2.5"/>
      <text x="190" y="246" font-size="9" fill="#a8a29e" text-anchor="middle" stroke="none">result</text>
    </g>
    <rect x="216" y="182" width="428" height="64" rx="6" fill="#f2e7d2" stroke="#c26d4f"/>
    <rect x="406" y="172" width="40" height="20" rx="10" fill="#7e4630"/>
    <text x="426" y="186" font-size="11" fill="#ffffff" text-anchor="middle" font-weight="bold">AI</text>
    <g font-size="11">
      <rect x="244" y="204" width="92" height="28" rx="14" fill="#ffffff" stroke="#c26d4f"/>
      <text x="290" y="222" fill="#7e4630" text-anchor="middle">Predict</text>
      <rect x="356" y="204" width="92" height="28" rx="14" fill="#ffffff" stroke="#c26d4f"/>
      <text x="402" y="222" fill="#7e4630" text-anchor="middle">Err</text>
      <rect x="468" y="204" width="116" height="28" rx="14" fill="#ffffff" stroke="#c26d4f"/>
      <text x="526" y="222" fill="#7e4630" text-anchor="middle">Self-correct</text>
    </g>
    <g stroke="#c26d4f" stroke-width="1" fill="none">
      <line x1="336" y1="218" x2="352" y2="218"/><path d="M352 218 l-3.5 -2.5 M352 218 l-3.5 2.5"/>
      <line x1="448" y1="218" x2="464" y2="218"/><path d="M464 218 l-3.5 -2.5 M464 218 l-3.5 2.5"/>
      <path d="M526 232 L526 240 L290 240 L290 234" stroke-dasharray="3 2"/>
      <path d="M290 234 l-2.5 3.5 M290 234 l2.5 3.5"/>
    </g>
  </g>
  <text x="430" y="270" font-size="10" fill="#a8a29e" text-anchor="middle">the whole loop runs inside the black box — you only receive the result</text>
  <text x="340" y="296" font-size="11" fill="#44403c" text-anchor="middle" font-weight="bold">Whose hands make the errors — whose brain grows the feel</text>
</svg>
</div>

Working with AI also makes you feel like you're still growing. You keep your <mark>evaluation skill</mark> — you can read code and judge whether a proposal is right — while your <mark>generation skill</mark>, the ability to build from zero, quietly withers. Most people never notice the substitution, because evaluation skill keeps working and keeps sending the signal "I've still got it".

But the two are not independent muscles. <span class="u-sketch">Without hands-on making, evaluation goes blunt.</span> Someone who has never written password-validation logic themselves will struggle to tell, at a glance, which boundary conditions an AI-generated validator misses; someone who has hand-debugged a hundred bugs knows instantly where the AI's log analysis is off. Generation skill is the foundation evaluation skill stands on — as the foundation erodes, evaluation drifts out of true, just half a beat slower, easy to miss. And once evaluation drifts, you can only trust AI output wholesale. At that point the engineer has slid into operator: press buttons, collect results, no longer able to judge.

So "veterans fade faster" does not mean veterans' muscles atrophy faster than beginners' — beginners never grew them, so there's nothing to atrophy. Veterans' collapse hides somewhere else: <span class="u-sketch">accumulated feel manufactures the illusion of "I've still got it", which makes skipping verification feel safer than it is</span>. Beginners using AI still read line by line, nervous; veterans glance and say "structure's fine" — the judgment draws on feel from a decade ago, while the checking itself is sloppy. The most active people discussing this on Hacker News are all senior engineers, not students.

## 2. This panic is an old script — watch which layer shrinks

First, cold water: every technology generation has had its "people are getting dumber" warning. Calculators were supposed to atrophy mental arithmetic; compilers were supposed to kill assembly craft; IDE autocomplete and Stack Overflow each got the same speech. Every generation really did atrophy a batch of skills, and every generation really did move up a level — nobody hand-writes assembly anymore, and there's more software than ever. So the real question is never "will skills atrophy" (they will) but **which layer shrinks: the foundation you're betting on, or the middle layer you deliberately gave up**.

AI's appetite has to be read in three layers:

| Layer | Contents | What AI does to it |
| --- | --- | --- |
| Middle | boilerplate, standard patterns, common configs | eaten first; giving it up costs nothing |
| Top | taste, system judgment, knowing what to ask | AI can't eat it, but it needs your judgment to stay alive |
| Base | principles, unaided implementation, independent debugging | AI can't eat it, but it rots from disuse |

The top and the base are the ones to watch. The top is beyond AI's reach, yet it only works when your judgment is online — which the base props up. The base, AI will never touch for you (it writes code for you; it cannot grow feel for you), so under the double effect of "nothing eats it, nobody drills it", it weathers silently. The most fragile person is the one left with only a <mark>prompt layer</mark>: the middle long surrendered, the top never grown, the base already weathered — one model upgrade, or one blind spot AI can't handle, and the floor gives way.

## 3. The evidence: engineers are already alarmed, and even doctors got hit

This is not one man's intuition. While writing this piece I ran three searches against Hacker News; here is the real data:

The loudest shot came in <span class="hl-data">October 2026</span>: "AI isn't replacing SREs, it's deskilling them" topped the front page with <span class="hl-data">689 points and 511 comments</span> — the ops community openly admitting that AI is draining first-line troubleshooting feel.

Two months earlier, an even more pointed question: "How do you handle skill atrophy from using coding agents?" gathered <span class="hl-data">42 comments</span>, almost all from engineers with a decade-plus of experience — beginners weren't panicking; they never grew it in the first place.

More direct still: two products. One is called Atrophy, built to "measure whether AI is eroding your unaided coding skill". The other, Dev atrophy test, translates to "can you still code without AI". When "test whether I'm fading" becomes something people ship, the number of people who want to know has already passed a threshold.

Medicine has a harder study. A 2025 multi-centre study found that after endoscopists got used to AI-assisted polyp detection, their accuracy dropped noticeably when detecting independently — craft really does decay through outsourcing, and the decay happens entirely outside its owner's awareness (same doctors, before-versus-after AI exposure). If doctors who live by surgical hand-feel can't dodge it, keyboard engineers have no reason to believe they're exempt.

So should you use AI less? Tao's own practice is the answer. He is among the heaviest pushers of Lean formal verification and uses AI harder than almost anyone — yet the reasoning and judgment on his core conjectures stay hands-on. Karpathy says learn to "kick yourself out of the loop" to multiply leverage. The two sentences don't conflict: **AI is multiplication; your skill is the multiplicand — while the multiplicand lives, leverage amplifies it; as it approaches zero, multiplying faster just reaches zero faster.** <span class="u-sketch">What you kick out is execution, not judgment; the friction you keep is judgment's production line.</span>

## 4. The checkup, on the spot: I go first

Talk is cheap. I'll take my own table first — the author of this piece is a decade-plus engineer working in an all-day AI workflow. Scores below are self-rated from last month's actual behavioral evidence, not vibes; each row carries its evidence:

| Item | Score | Behavioral evidence |
| --- | --- | --- |
| Write from scratch | **3** | nearly all code this month came out of AI; unaided writing was a few one-off shell commands — the ugly row |
| Predict, then compare | **6** | habit holds when reading AI code closely; degrades to a skim-and-accept under deadline pressure |
| Debug independently | **7** | debugging discipline is written down: reproduce with a self-check script first, probe timings when the screen freezes, cut losses after five rounds |
| Architecture judgment | **8** | a firm anti-over-engineering palate; AI proposals that run heavy get cut and redone |
| Output to verify | **9** | everything read gets written up; dozens of deep-read notes distilled into one master map — the floor |

<div class="fig-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 262" font-family="PingFang SC, sans-serif">
  <rect x="0.5" y="0.5" width="679" height="261" rx="10" fill="#faf9f6" stroke="#d6d3cd" shape-rendering="geometricPrecision"/>
  <text x="26" y="34" font-size="13" fill="#44403c" font-weight="bold">Hand-feel checkup — the author's report card</text>
  <text x="616" y="34" font-size="10" fill="#a8a29e" text-anchor="end">self-scored on last month's behavioral evidence</text>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="48" width="628" height="32" rx="6" fill="#fdece4" stroke="#c26d4f"/>
    <text x="42" y="68" font-weight="bold" fill="#7e4630">Write from scratch</text>
    <text x="172" y="68" font-size="10" fill="#78716c">nearly all code via AI; unaided writing was a few one-off commands</text>
    <rect x="596" y="54" width="42" height="20" rx="10" fill="#c26d4f"/>
    <text x="617" y="68" font-size="11" fill="#ffffff" text-anchor="middle" font-weight="bold">3</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="88" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="108">Predict, then compare</text>
    <text x="172" y="108" font-size="10" fill="#78716c">habit holds; degrades to skim-and-accept under deadline pressure</text>
    <rect x="596" y="94" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="108" font-size="11" fill="#7e4630" text-anchor="middle" font-weight="bold">6</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="128" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="148">Debug independently</text>
    <text x="172" y="148" font-size="10" fill="#78716c">self-check scripts, timing probes, five-round loss-cut — all written down</text>
    <rect x="596" y="134" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="148" font-size="11" fill="#7e4630" text-anchor="middle" font-weight="bold">7</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="168" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="188">Architecture judgment</text>
    <text x="172" y="188" font-size="10" fill="#78716c">anti-over-engineering palate is firm; heavy proposals get cut</text>
    <rect x="596" y="174" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="188" font-size="11" fill="#7e4630" text-anchor="middle" font-weight="bold">8</text>
  </g>
  <g font-size="11" fill="#44403c">
    <rect x="26" y="208" width="628" height="32" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="42" y="228">Output to verify</text>
    <text x="172" y="228" font-size="10" fill="#78716c">everything read gets written up; dozens of notes distilled into one map</text>
    <rect x="596" y="214" width="42" height="20" rx="10" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="617" y="228" font-size="11" fill="#7e4630" text-anchor="middle" font-weight="bold">9</text>
  </g>
  <text x="340" y="256" font-size="10" fill="#a8a29e" text-anchor="middle">the ugly part is the 3 — the saving grace: only an unaided test lets you feel it</text>
</svg>
</div>

There it is, the ugly row: writing from scratch, <span class="hl-data">3 out of 10</span>. After a decade-plus of code, asked to write anything with real logic from zero and without AI, I would stall on API names and syntax details — the feel survives, but it has gone blunt, and the bluntness is something you only feel when you truly write unaided.

But the point of the checkup isn't the score; it's the touching. When you scanned that blank table above, you probably felt a flicker of "my row wouldn't look great either" — and that flicker is the detector. Deskilling's cruellest property is that it doesn't hurt: evaluation skill keeps sending "I've still got it" all day, and only a deliberate unaided test makes the blunted spots visible. People who never test aren't scoring high — <span class="u-sketch">they don't know they have a score</span>. That is exactly what those two HN tools sell: what you pay for isn't the number, it's "knowing it's time to drill".

## 5. The fix: don't use AI less — use it with friction

The conclusion is not "use AI less" — that's arm-wrestling the era. The conclusion is **use it with friction**: outsource execution wholesale, but deliberately keep a few judgment-adjacent pieces of friction in your own hands. Four habits are enough:

**1. Predict, then compare.** Before taking an AI proposal, spend one minute thinking "how would I write this, where would I get it wrong", then read theirs. That minute is itself a hand-feel rep — the feedback on your prediction arrives immediately. Tripwire: if you catch yourself reading straight down without ever pausing, the habit is broken.

**2. Hypothesize before AI.** On an error, form your own "I bet it's X" first; let AI investigate second. A falsified hypothesis is still a gain — that's your internal model being corrected. Tripwire: if pasting the error to AI and waiting for the answer has become the reflex, it's broken.

**3. Write solo, weekly.** Keep one small piece of code written unaided every week: a small script, a small algorithm, no assistance. Not for output — for touching where you've gone blunt. Tripwire: if you can't remember the last time you wrote solo, alarm.

**4. Output to verify.** Write after you read — notes, summaries, explanations to someone. <span class="u-sketch">Output is the only evaluation you can't fool</span>: if you can't write it, you didn't get it. Tripwire: a growing bookmarks folder next to a flat output list means it's broken.

<div class="fig-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 224" font-family="PingFang SC, sans-serif">
  <rect x="0.5" y="0.5" width="679" height="223" rx="10" fill="#faf9f6" stroke="#d6d3cd" shape-rendering="geometricPrecision"/>
  <g>
    <rect x="14" y="18" width="318" height="82" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <rect x="26" y="30" width="30" height="16" rx="8" fill="#7e4630"/>
    <text x="41" y="41.5" font-size="10" fill="#ffffff" text-anchor="middle" font-weight="bold">1</text>
    <text x="66" y="41.5" font-size="13" fill="#44403c" font-weight="bold">Predict, then compare</text>
    <text x="26" y="66" font-size="10" fill="#78716c">think how you'd write it before AI answers</text>
    <text x="26" y="86" font-size="10" fill="#c26d4f">tripwire: reading straight down without pausing</text>
  </g>
  <g>
    <rect x="348" y="18" width="318" height="82" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <rect x="360" y="30" width="30" height="16" rx="8" fill="#7e4630"/>
    <text x="375" y="41.5" font-size="10" fill="#ffffff" text-anchor="middle" font-weight="bold">2</text>
    <text x="400" y="41.5" font-size="13" fill="#44403c" font-weight="bold">Hypothesize before AI</text>
    <text x="360" y="66" font-size="10" fill="#78716c">bet where the bug lives first; let AI check second</text>
    <text x="360" y="86" font-size="10" fill="#c26d4f">tripwire: pasting the error out and waiting</text>
  </g>
  <g>
    <rect x="14" y="114" width="318" height="82" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <rect x="26" y="126" width="30" height="16" rx="8" fill="#7e4630"/>
    <text x="41" y="137.5" font-size="10" fill="#ffffff" text-anchor="middle" font-weight="bold">3</text>
    <text x="66" y="137.5" font-size="13" fill="#44403c" font-weight="bold">Write solo, weekly</text>
    <text x="26" y="162" font-size="10" fill="#78716c">one unaided piece a week; touch where you've gone blunt</text>
    <text x="26" y="182" font-size="10" fill="#c26d4f">tripwire: can't recall your last solo write</text>
  </g>
  <g>
    <rect x="348" y="114" width="318" height="82" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <rect x="360" y="126" width="30" height="16" rx="8" fill="#7e4630"/>
    <text x="375" y="137.5" font-size="10" fill="#ffffff" text-anchor="middle" font-weight="bold">4</text>
    <text x="400" y="137.5" font-size="13" fill="#44403c" font-weight="bold">Output to verify</text>
    <text x="360" y="162" font-size="10" fill="#78716c">write after reading — output is the honest grader</text>
    <text x="360" y="182" font-size="10" fill="#c26d4f">tripwire: bookmarks grow, output list doesn't</text>
  </g>
  <text x="340" y="216" font-size="11" fill="#44403c" text-anchor="middle" font-weight="bold">All four are the same move: reinsert yourself into the loop</text>
</svg>
</div>

The four share one property: none asks you to stop using AI. Each asks you to **reinsert one step of your own** into AI's loop. With friction back, the predict-err-correct loop keeps turning — just slower than before.

## 6. Two posts, one formula

Now collect what I set aside at the top. Tao on deskilling; *The Awakening of Cognition* on reading and practice spiraling upward — one describes how ability disappears, the other how it grows, and the mechanism is the same:

Books are **cognition**; hands-on practice is **friction**. "Understanding every principle yet living none of them" translates to: cognition present, friction zero — the product is still zero. The reverse fails too: all practice and no reading gives you friction without cognition — you make errors but never learn why, so nothing gets corrected. The two-legged spiral collapses on either leg.

<div class="fig-scroll">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 172" font-family="PingFang SC, sans-serif">
  <rect x="0.5" y="0.5" width="679" height="171" rx="10" fill="#faf9f6" stroke="#d6d3cd" shape-rendering="geometricPrecision"/>
  <g>
    <rect x="46" y="52" width="150" height="52" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="121" y="76" font-size="13" fill="#44403c" text-anchor="middle" font-weight="bold">Cognition</text>
    <text x="121" y="96" font-size="10" fill="#78716c" text-anchor="middle">reading · input · others' lessons</text>
  </g>
  <text x="216" y="84" font-size="20" fill="#7e4630" text-anchor="middle" font-weight="bold">×</text>
  <g>
    <rect x="238" y="52" width="150" height="52" rx="6" fill="#ffffff" stroke="#d6d3cd"/>
    <text x="313" y="76" font-size="13" fill="#44403c" text-anchor="middle" font-weight="bold">Friction</text>
    <text x="313" y="96" font-size="10" fill="#78716c" text-anchor="middle">practice · erring · hands-on fixes</text>
  </g>
  <text x="408" y="84" font-size="20" fill="#7e4630" text-anchor="middle" font-weight="bold">=</text>
  <g>
    <rect x="430" y="44" width="204" height="68" rx="6" fill="#f2e7d2" stroke="#c26d4f"/>
    <text x="532" y="74" font-size="15" fill="#7e4630" text-anchor="middle" font-weight="bold">Skill</text>
    <text x="532" y="94" font-size="10" fill="#78716c" text-anchor="middle">feel · judgment · taking over any time</text>
  </g>
  <text x="340" y="136" font-size="11" fill="#44403c" text-anchor="middle" font-weight="bold">One property of multiplication: any factor at zero zeroes the product</text>
  <text x="340" y="156" font-size="10" fill="#a8a29e" text-anchor="middle">AI makes the multiplication blazing fast — the multiplicand is yours; it cannot grow it for you</text>
</svg>
</div>

So the people who pull ahead won't be the ones handing everything to AI — nor the ones refusing AI. They will be the ones who know exactly which pieces of hand-feel to keep, and <mark>deliberately keep friction in the loop</mark>. AI is multiplication; your skill is the multiplicand: it can run the arithmetic as fast as it wants — growing the multiplicand is a job it cannot do for you.

<div class="takeaway">Deskilling doesn't hurt: while you use AI, evaluation skill keeps sending "I've still got it" while generation skill quietly withers — and since evaluation stands on generation, the foundation cracks and judgment drifts, sliding you into an operator. The fix is not less AI; it's four friction-keeping habits: predict then compare, hypothesize before AI, write solo weekly, output to verify. The test is one sentence: AI is multiplication, your skill is the multiplicand — at zero, multiplying faster changes nothing.</div>

## Sources

<div class="ref-list">

- AYi_AInotes — [*Terence Tao on skill decay from AI use*](https://x.com/AYi_AInotes/status/2132042590702936390) (44-second Chinese-translated clip of a World Science Festival interview, X, 2026-12)
- liangzhu_AI — [*The reading–practice spiral*](https://x.com/liangzhu_AI/status/2132110037292363917) (citing *The Awakening of Cognition*, X, 2026-12)
- HN search data — SRE deskilling post at 689 points / 511 comments (2026-10-30), coding-agent skill-atrophy AskHN with 42 comments (2026-06-16), plus the Atrophy and Dev atrophy test tools (retrieved 2026-12-14 via the HN Algolia API)
- [Endoscopist deskilling risk after exposure to AI in colonoscopy](https://www.thelancet.com/journals/langas/article/PIIS2468-1253(25)00133-5/abstract) — *Lancet Gastroenterology & Hepatology* (2025)

</div>
