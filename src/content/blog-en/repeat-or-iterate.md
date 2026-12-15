---
title: "Ten Years Repeating or Iterating?"
pubDate: 2026-12-06T09:00:00
tags: [high agency, iteration, learning methods, AI, growth]
summary: "On Farnam Street's Knowledge Project podcast, chess master Adam Robinson offers a brutal unit of measurement: what separates learners isn't IQ, but how many complete try-feedback-adjust loops they run per unit of time. This piece welds his metric to Dan Koe's case for high agency — why most people never get the loop moving, why AI is a loop compressor rather than an engine, and why George Pólya supplied the missing quality term back in 1945: a loop without review is just repetition. It closes with an audit of my own loops."
seoDescription: "The learning gap isn't IQ — it's try-feedback-adjust loops per hour. Why most people never run the loop, and why AI compresses loops but can't start them."
origin: 原创
figure: patch
cover: /covers/blog-repeat-or-iterate.jpg
translatedFrom: /blog/repeat-or-iterate/
---

On Fifth Avenue in New York, three college students are collecting donations for a charity. Each one works the sidewalk with the same opener: "Excuse me, sir." New Yorkers, highly trained in this particular sport, keep walking without so much as a glance back. According to Adam Robinson, he couldn't watch any longer. He pulled all three aside: why not try different openers? Tell this one a joke, switch angles with the next one, and see which approach works.

Between the three of them, they approached hundreds of pedestrians a day — what a sample size for experiments. Yet not one of them thought to change the sentence. Saying the same line a few hundred times is not a few hundred learning loops. <span class="u-sketch">It is one loop, repeated a few hundred times.</span>

That image has been rattling around my head ever since. We like to call plenty of careers "ten years of experience," but hold them against the same yardstick and a lot of those ten years are really year one, photocopied ten times: the same template for every proposal, the same posture in every meeting, the same mistakes showing up in the year-end write-up with fresh wording. The effort is real — the overtime may outlast everyone's. But "running it back" and "repeating yourself" are two different things, and hardly anyone ever sits you down to teach the difference.

This piece pulls the two apart: what is actually widening the gap in learning efficiency, why most people never get the loop moving, where AI fits in, and — with the last piece snapped into place — what the whole equation looks like.

## The unit of the gap: loops, not years

First, who is Adam Robinson: a chess master, a Wall Street investor, and co-founder of The Princeton Review, the largest test-prep company in America. He has spent his career studying exactly one thing — how to learn something to mastery in the shortest possible time. On Farnam Street (Shane Parrish's Knowledge Project podcast), he offered what I consider the most engineering-grade definition of learning efficiency I've heard:

What actually separates people is not IQ. It is how many <mark>learning loops</mark> you complete per unit of time — attempt, get feedback, adjust on it, go again. Drop any one of the three beats and the loop doesn't count as run.

His first example comes from soccer. Why does Brazil keep producing world-class players? One reason: Brazilian kids grow up playing on shrunken small-sided pitches, not full-size fields. A smaller pitch means more touches of the ball, more shots, quicker passes — one hour on a small court packs in three to five times the loops of an hour on a full field. Identical training hours, wildly different loop density. Over a year, the effective training volume isn't even in the same order of magnitude.

The second example comes from his own investing career. Early on, testing a single investment hypothesis — say, "how does the banking sector move when J.P. Morgan outperforms" — meant downloading forty years of data, building an Excel model, setting up condition after condition, burning an hour, and often getting nothing back but "this road is dead." Eventually he paid a programmer to automate the whole pipeline: the same question now answered in <span class="hl-data">five seconds</span>. Hypothesis dead? Swap in the next one — another five seconds. Within an hour he could test dozens of ideas, each test pointing him toward a better question. He claims he knows the financial markets better than anyone alive. That sounds arrogant — but run the loop math and it isn't bragging. It's arithmetic.

Set that ruler against the workplace and you get the familiar contrast. One kind of career runs like this: a three-month project, a closing retrospective, the next project — four loops a year. Another kind runs a small experiment every single week: ship a revised version of the proposal and see, try a different pitch and see; feedback lands fast, adjustments land faster — fifty-plus loops a year. Three years on, it's <span class="hl-data">12 loops</span> versus <span class="hl-data">156</span>: thirteen times the reps, multiplied by the real skill picked up per rep, compounding into the entire distance between "cornerstone employee by year three" and "ten years of standing still."

<div class="takeaway">The unit that measures growth isn't tenure; it's completed loops of try → feedback → adjust. Same three years: 12 loops and 156 loops are two different trajectories.</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 260" role="img" aria-label="Ten-year curves: repetition is a flat line, iteration is a staircase. Bottom data row: quarterly reviews = 4 per year, weekly experiments = 52 per year; three years, 12 versus 156 loops">
  <rect x="0.5" y="0.5" width="719" height="259" rx="10" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
  <text x="36" y="44" font-size="17" font-weight="bold" fill="#44403c">The same ten years, two trajectories</text>
  <text x="36" y="86" font-size="13" fill="#78716c">Repetition: year one, photocopied ten times</text>
  <line x1="36" y1="130" x2="330" y2="130" stroke="#a8a29e" stroke-width="2.5"/>
  <g fill="#a8a29e">
    <circle cx="60" cy="130" r="5"/><circle cx="115" cy="130" r="5"/><circle cx="170" cy="130" r="5"/><circle cx="225" cy="130" r="5"/><circle cx="280" cy="130" r="5"/>
  </g>
  <text x="36" y="158" font-size="12" fill="#a8a29e">Flat line: experience piles up, loop count stays at zero</text>
  <text x="400" y="86" font-size="13" fill="#78716c">Iteration: one revision at a time, stepping upward</text>
  <polyline points="400,196 445,196 445,172 490,172 490,148 535,148 535,124 580,124 580,100 625,100 625,76 660,76" fill="none" stroke="#c26d4f" stroke-width="2.5"/>
  <text x="400" y="224" font-size="12" fill="#7e4630">Staircase: every loop lifts the floor one level</text>
  <rect x="36" y="196" width="648" height="40" rx="8" fill="#f2e7d2"/>
  <text x="52" y="221" font-size="13.5" fill="#7e4630">Quarterly reviews = 4 per year; weekly experiments = 52 per year; three years: 12 vs. 156 loops — 13x</text>
</svg>
</div>

## Why most people can't get the loop moving

The loop itself isn't complicated. What's complicated is why most people leave it idle for years. Dan Koe, in his [essay on high agency](https://x.com/ChrisHKAI/status/2128320419925266822) that pulled 6.5 million reads, delivers a diagnosis I half-endorse: most people are stuck in <mark>deference</mark> mode — they decide whether something is worth doing by checking whether it's popular and whether others approve, rather than by consulting their own experimental results. Waiting for instructions, waiting for permission, waiting for the answer guaranteed to work — the wait eats the whole day, and the loop never takes its first step.

One layer below deference sits learned helplessness. In psychologist Martin Seligman's famous experiments, dogs shocked beyond any possibility of escape — later moved into a cage with a low barrier they could hop over in one jump — wouldn't even try. People run the same software: we file "can't do it yet" under "impossible, ever," and "start once I've stockpiled enough resources" / "begin once I'm ready" becomes the default, until the brain quietly crosses the option off the menu altogether. But goals like "build a life on your own terms" are exactly what Robinson would call hard goals — out of reach today, entirely chewable once the skills and resources accumulate. Misclassify one as impossible, and the loop never sounds its first beat.

The good news is hiding in a McDonald's story. "Would you like fries with that?" — the most profitable sentence in the history of retail — was, as Robinson tells it, first stumbled into by a young counter clerk: one in fourteen customers said yes. Seven percent, multiplied across tens of thousands of stores worldwide, is an astronomical quantity of fries. The genius was never the sentence. It was two other things: she was willing to try, and when the try paid off, the finding got passed into the system. Fire off an attempt, then let the result settle into the machinery — those two moves are the complete verb form of <mark>high agency</mark>. It isn't a personality type. It isn't a gift. It's a set of motions you can drill, one at a time.

<div class="takeaway">Most people who can't run the loop are stuck in one of two places: waiting for permission, so they never start; fearing futility, so they never adjust. The loop's definition demands both — start first, then adjust.</div>

## AI is a loop compressor

Go back to Robinson's five-seconds story, and what made me sit up straight was its vintage: back then, compressing a hypothesis test from an hour to five seconds required paying a programmer to build the automation. That was a luxury only a top-tier investor could afford.

Today, everyone with an AI subscription owns the same machine. Checking an API's edge-case behavior, validating a regex, testing the tone of a piece of copy, stress-testing a pricing model's sensitivities — the "let me look into it" that used to take days now takes minutes. Robinson's 720x, in 2026, is the floor, not the ceiling.

But here's the counterintuitive part: AI did not make the loop run itself. It only cut the time cost of each beat to nearly zero. Someone still has to initiate the attempt, someone still has to read the feedback, someone still has to call the adjustment — the subject of all three beats is a person. This maps onto Dan Koe's distinction: what makes a creator valuable is <mark>context</mark> — the vision, the recurring themes, the point of view — not the content itself. AI, generating from the internet's average opinion, ships without context; people who have context use AI as a foothold to scout the path ahead. On the loop it collapses into one line: the same compressor, wired to someone who runs loops, is an engine; wired to someone who doesn't, it's a noise generator. The 99% of AI-generated content drowning the internet isn't bad because the models are bad — it's bad because its operators' loop count is zero.

<span class="u-sketch">AI is an amplifier, not an engine. It compresses the time of every loop you run; it will not run a single loop on your behalf.</span>

So the real fault line of this era isn't whether you can use AI — knowing how is already too common to differentiate anyone — it's whether you have a loop for AI to compress. Once the tools are democratized, "starting and sustaining a loop of your own" stops being a virtue and becomes the admission bar. Before, the person who never iterated fell thirteen times behind over a decade; now that multiple gets multiplied again by AI's compression ratio.

<div class="takeaway">Loops first, AI second. Hand AI to someone with no try-feedback-adjust loop and you've just lubricated a gear that isn't turning.</div>

<div class="fig-scroll">
<svg style="min-width:720px" viewBox="0 0 720 184" role="img" aria-label="Loop compressor: validating one hypothesis took about sixty minutes with a hand-built Excel model in 2015; AI-assisted takes about five seconds in 2026 — roughly 720 times faster">
  <rect x="0.5" y="0.5" width="719" height="183" rx="10" fill="#faf9f6" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
  <text x="36" y="42" font-size="17" font-weight="bold" fill="#44403c">The same validation loop, two generations of cost</text>
  <text x="36" y="74" font-size="12.5" fill="#78716c">2015: download forty years of data, build an Excel model — about 60 minutes per hypothesis</text>
  <rect x="36" y="82" width="600" height="20" rx="8" fill="#f5f5f4" stroke="#d6d3cd"/>
  <text x="36" y="130" font-size="12.5" fill="#78716c">2026: AI-assisted validation — about 5 seconds per hypothesis</text>
  <rect x="36" y="138" width="34" height="16" rx="8" fill="#c26d4f"/>
  <text x="560" y="128" font-size="20" font-weight="bold" fill="#7e4630">720x</text>
  <text x="36" y="170" font-size="11" fill="#a8a29e">Dozens of ideas validated per hour: a loop's yield rides entirely on its turnover speed</text>
</svg>
</div>

## Beyond quantity, a quality term

Robinson's formula has a hole at this point — one his own fundraising story already exposes: three students repeating their pitch hundreds of times nominally logged hundreds of loops and actually logged zero. Where is the failure? In the adjust beat, which never happened. Without a review, repetition is a photocopy no matter how many times you run it.

The best description of that beat comes from 1945. In *How to Solve It*, George Pólya splits problem-solving into four moves: understand the problem, devise a plan, carry out the plan, look back. Anyone can do the first three. The fourth — Can you check the result? Can you derive it a different way? <strong>Can you use this result, or this method, for some other problem?</strong> — is the one most people skip, and the one Pólya valued most: skip it and the problem stays a problem; answer it and the problem becomes a class of problems.

So the loop is half a speed problem — Robinson's half — and half a quality term — Pólya's: <span class="u-sketch">ask one extra question at the close of every loop — where else does this result apply? — and reps begin to condense into method.</span> Twelve loops with review beat twelve hundred without, a result that shows up in every industry's veteran-versus-rookie gap. Run it the other way and it's just as true: if you're only logging four loops a year, every single one should carry Pólya's fourth move — the scarcer the reps, the less you can afford to waste the quality term's leverage.

<div class="takeaway">Attempts without adjustment are just repetition; loops without review bank no compound interest. Quantity sets the ceiling. Review decides what you keep.</div>

## Running the numbers on my own loops

Enough with other people's stories. Time to open my own ledger.

Over the past year I turned myself into the treatment group for this equation. This site's twenty-four posts: every one that shipped was an "attempt" — view-through and drop-off rates are the feedback, the structural rewrite of the next post is the "adjustment." Post 7 got called out by a reader for breaking the format spec in its first line; my response was to hard-wire "run the annotation-spec checklist before publishing" into the pipeline as a mandatory step. The seven-part MLE hands-on series was seven explicit loops: each post closes with four deep-end questions, and the next one opens by answering them, one by one. As for the acceleration side, my writing now runs on an AI pipeline: fact-checking compressed from half an hour to a few minutes, format checking moved from human eyes to a script. What Robinson once had to hire a programmer to build is my everyday setup.

<div class="term-card">
<strong>High Agency</strong>
"The tendency to initiate action toward a goal without waiting for external permission." It sounds like a self-help poster, but it has a verb form: start before conditions are perfect, review when you botch it, run another version. Dan Koe's formulation: its opposite is deference — outsourcing right and wrong to whether other people approve.
</div>

<div class="term-card">
<strong>Learning Loop</strong>
One complete round of try → feedback → adjust. Robinson's metric: learning speed is set by how many loops you complete per unit of time. Note the word complete: attempts without review are repetition, not looping; review without adjustment is a loop that only ran halfway.
</div>

If you want one executable checklist to walk away with, here are Robinson's four rules, untouched — I'm passing them along exactly as he gave them, because they match my own practice line for line:

<div class="check-table">

| # | Action | In one sentence |
| --- | --- | --- |
| 1 | Shorten the loop deliberately | Don't wait for a big project to end before reviewing; manufacture small try-feedback-adjust cycles weekly, even daily |
| 2 | Never repeat the same thing the same way | Change at least one variable each time, and watch what changes in the result |
| 3 | Cut the cost of validation | If it can be tested in five minutes, don't spend five days planning it |
| 4 | Write down what works | Turn it into reusable experience instead of letting it evaporate in memory |

</div>

Let me fold the whole piece into one judgment. Knowledge and answers are becoming free at record speed — AI has spread the "how" out in front of everyone, and as Dan Koe says, the barrier to getting anything done now sits at an all-time low. Yet the people who were never going to do the thing still aren't doing it. What's exposed once that fig leaf comes off is the real subject of this piece: <span class="u-sketch">when answers stop being scarce, what's scarce is the willingness to state a hypothesis, the honesty to take the feedback back in, and the discipline to carry the adjustment through — and the three together are called high agency.</span> You'll find it on no job description, but it decides whether your next decade is spent climbing stairs or photocopying year one.

<div class="takeaway">Repetition photocopies year one ten times over; iteration revises the draft every year. AI has crushed the cost of the photocopy toward zero — and pushed iteration's compounding to heights we've never seen. Which curve you ride is your decision.</div>

## Sources and further reading

<div class="ref-list">

- Farnam Street — *The Knowledge Project Podcast: Adam Robinson* (the learning-loop metric, Brazilian soccer, investment validation, street fundraising, and the McDonald's upsell all come from this episode)
- Dan Koe — *[the high-agency essay](https://x.com/ChrisHKAI/status/2128320419925266822)* (ChrisHKAI's Chinese translation, published on X Articles in 2026; the source for the deference, learned-helplessness, and context-vs-content distinctions)
- George Pólya — *How to Solve It* (Princeton University Press, 1945; the fourth stage — "look back: can you use it elsewhere?" — is the source of this piece's quality term)

</div>
