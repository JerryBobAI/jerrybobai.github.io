---
title: "Anyone Can Clone It — Yet It Earns"
pubDate: 2026-12-14T09:00:00
tags: [tool sites, one-person business, SEO, positioning, evidence]
summary: "I dug through traffic and pricing evidence on 30+ tool sites, grading every revenue claim. Four counterintuitive findings: the moat is positioning, not technology; price anchors are public and copyable; behavior itself can be priced, down to one missed check-in; and traffic isn't money — structure is. Comes with a five-step path and a sobriety test."
seoDescription: "Evidence from 30+ tool sites: moats are positioning, not tech; price anchors are public; behavior is priceable; traffic isn't money. Five-step path included."
origin: 原创
figure: loupe
cover: /covers/blog-tool-business-evidence.jpg
translatedFrom: /blog/tool-business-evidence/
---
<div class="fig-flow">
<p class="fig-flow-head">Six most representative of 30+ sites <span>Traffic: Semrush overview pages, 2026-11; revenue graded by evidence</span></p>
<div class="fig-flow-grid">
<div class="fig-flow-card"><strong>PhotoPea · A · 21.85M/mo</strong><span>Solo dev, ads+subs, $3M+/yr (self-claimed)</span></div>
<div class="fig-flow-card"><strong>Wordwall · B · 42.88M/mo</strong><span>freemium + school plan, 9000+ schools</span></div>
<div class="fig-flow-card"><strong>Wheel of Names · C · 31M/mo</strong><span>Classroom spinner, ads only, 460M spins/yr</span></div>
<div class="fig-flow-card"><strong>Math-Drills · C · 1.28M/mo</strong><span>Math worksheets, AdSense-only, 10+ yrs</span></div>
<div class="fig-flow-card"><strong>K5 Learning · B · 4.01M/mo</strong><span>Printable membership, $24/yr anchor</span></div>
<div class="fig-flow-card"><strong>Maimemo · B · In-app purchases</strong><span>Streak repair ¥6; word-cap ¥8-163 ×7</span></div>
</div>
<p class="fig-flow-note">Grades: A = founder-disclosed revenue · B = pricing page / acquisition · C = traffic verified, revenue inferred</p>
</div>

The real moat in the tool business isn't technology — it's <mark>positioning</mark>: getting there first, staking out the search terms, staking out a population's daily routine.

That's not my opinion — it's what the evidence from 30+ sites says on its own. I'm an engineer who writes code for a living; across recent research rounds I've covered 40+ categories and 30+ sites. Every traffic figure comes straight from Semrush's official overview pages (November 2026 data), every price from live pricing pages and App Store in-app-purchase listings, and every revenue claim is graded — A (founder-disclosed numbers), B (pricing pages and acquisition reports), C (traffic verified, revenue inferred). Every number below traces to a source; weak evidence is flagged.

First, how to tell whether a demand is worth building for. The answer buried in this section is the most counterintuitive finding of the whole piece.

## One: Don't Guess — Look for Isotope Evidence

A geologist doesn't date a rock by eye — they read the radioactive traces it carries. Telling a real demand from a fake one works the same way: read the <mark>isotope evidence</mark>, the traces left by people already making money on the same demand.

Four kinds of traces, ranked by trustworthiness:

1. **A pricing page that's alive, with sane tiers.** Wordwall's interactive tools run <span class="hl-data">$7-11/mo</span>; K5 Learning's printable membership is <span class="hl-data">$24/yr</span>. A live pricing page is the most direct statement that someone, somewhere, is paying.
2. **The market has sales.** Printable bundles on Etsy are a standard category certified by Shopify's own blog.
3. **ads.txt with direct-sold ads.** Math-Drills has lived on pure AdSense for over ten years — advertisers have voted with real money.
4. **An acquisition.** QuillBot was absorbed by the education group Learneo; SpellingCity was bought by the publisher Learning A-Z — somebody put a price on the business.

<span class="u-sketch">"I hear it prints money" is not evidence. A pricing page is.</span>

Beyond the isotope evidence, four questions, each with a one-line test:

- **Audience × frequency**: are searchers transient (look up once, leave) or ritual (show up daily, every class)? Ritual demands embed the tool into teaching routines and daily flows — stickiness that crushes content sites. Teachers have spun the classroom wheel <span class="hl-data">460 million times</span> in a year (Wheel of Names' own figure). "Every day" is worth ten times "once in a while."
- **The cost side**: can pure front-end cover 80% of it? Spinners, generators, calculators, and detectors (camera/mic/gamepad) are zero-marginal-cost territory; audio/video conversion and metered AI generation are cost-heavy — enter late or not at all.
- **Where the money comes from**: the four-story monetization stack (chart below). For 0→1, plan to at least L2; L4 is the hidden floor that opens once you're known.
- **The AI gap**: three cases are worth rebuilding with AI — old sites that won SEO but froze their UX; cases where AI brings a qualitative change, not a reskin; content-production costs crushed to zero. Two cases to leave alone — pure compute/conversion/detection (zero AI gain), and products with data or network-effect moats (Quizlet's card-set library).

<div class="fig-flow">
<p class="fig-flow-head">The four-story monetization stack <span>every floor has a real anchor; for 0→1 plan to at least L2</span></p>
<ol class="fig-flow-list">
<li class="fig-flow-split"><strong>L1 Ads</strong><div class="fig-flow-card"><strong>Traffic into revenue, zero-threshold start</strong><span>Wheel of Names, 31M/mo, pure ads</span></div></li>
<li class="fig-flow-split"><strong>L2 Freemium</strong><div class="fig-flow-card"><strong>Subscriptions, $24-25/yr anchors</strong><span>K5 $24/yr · Wordwall $7-11/mo</span></div></li>
<li class="fig-flow-split"><strong>L3 Pay per result</strong><div class="fig-flow-card"><strong>Per photo or per item — paying for concrete output</strong><span>PhotoAiD passport photos, 1M+ customers</span></div></li>
<li class="fig-flow-split is-hot"><strong>L4 B2B premium</strong><div class="fig-flow-card"><strong>Whole-school deals at 15× the price</strong><span>Wordwall school $308-464/yr — the hidden floor once you're known</span></div></li>
</ol>
</div>

What does frozen UX look like in the wild? Super Teacher, a teacher-tool site at <span class="hl-data">2.62M visits/mo</span>, still takes payment by mailed check and opens memberships manually in 7-10 business days — the paying audience is large enough to tolerate that. Keep this detail; it comes back later.

## Two: Four Counterintuitive Findings

The questions above are a gate, filtering out ideas you shouldn't build. Here are the four findings that surprised me most after digging through the evidence — the "most counterintuitive" line planted in the opening pays off now.

### Finding 1: The moat isn't technology, it's positioning

One reference case: a fake-message generator — fake social-media screenshots for design mockups. The technology is DOM assembly plus a screenshot download; any front-end engineer could rebuild it in half a day. It has lived for seven years at <span class="hl-data">267K monthly active users</span>. Why? It claimed search terms like "fake instagram post generator" back in 2019 and never let go. In a category with zero technical moat, the moat = <span class="u-sketch">first-mover SEO positioning × breadth of platform coverage</span>.

That's everything "positioning" means. AI lets everyone build what you can build; technology increasingly fails to differentiate. The questions that matter reduce to two: why now, and why me.

### Finding 2: Price anchors are public — copy them

Super Teacher's membership is <span class="hl-data">$24.95/yr</span>; K5 Learning's is <span class="hl-data">$24/yr</span>. Two old sites that have never heard of each other, prices nearly identical. Not a coincidence — a psychological anchor the market has tested over and over.

Here the check-paying Super Teacher from the previous section pays off its setup: a teacher membership you can buy with a mailed check is itself physical evidence that people will pay $24.95 for this. Its anchor price wasn't dreamed up — it was paid for by twenty years of tuition.

The <span class="hl-data">15× school-tier premium</span> (Wordwall whole-school $308-464/yr) is category consensus, too. Going 0→1 doesn't require inventing prices — just <mark>don't charge more than the anchor</mark>.

### Finding 3: Behavior itself can be priced — down to one missed check-in

Maimemo (墨墨背单词, maimemo.com), a Chinese vocabulary app, sells the make-up check-in — repairing a missed day in your streak — as its own SKU at <span class="hl-data">¥6</span> (about $0.85) per card, with word caps in <span class="hl-data">seven tiers from ¥8 to ¥163</span> (App Store in-app-purchase listings, graded B). The thing you pay for doesn't have to be a "premium feature" — anxiety and ritual are products in themselves. The space this opens is bigger than it looks: the Chinese market has long validated willingness-to-pay around behavior — auspicious dates in the almanac, wedding gift-money budgets, newborn naming, Spring Festival couplets. All of it is ready-made soil for behavior pricing.

### Finding 4: Traffic isn't money — structure is

Three contrasts. WorksheetWorks at <span class="hl-data">240K visits/mo</span> chooses not to monetize; Math-Drills at <span class="hl-data">1.28M/mo</span> runs pure ads. At roughly the same traffic, K5 Learning sells subscriptions — <span class="hl-data">4.01M/mo</span> on a "huge library + members-only" structure. Same traffic magnitude, revenues several times apart; the only difference is whether structure exists.

Remember the classroom wheel from section one? Wheel of Names at <span class="hl-data">31M/mo</span> lives comfortably on pure ads — but it stopped at L1 of the stack. Wordwall, working the same audience pool, built subscriptions plus a school tier and reached <span class="hl-data">42.88M/mo</span>. The ceiling isn't in the traffic; it's in the floors above.

Two shared logics run beneath these contrasts:

- **Share the audience pool; don't do one-off products.** Capturing one teacher = six touches: spinner, group generator, timer, scoreboard, noise meter, device check. Five to eight tools sharing one domain's authority beat six independent sites. Wordwall and Blooket (<span class="hl-data">62.37M/mo</span>) are both products of audience farming.
- **Seasonal traffic is a compounding asset.** Greeting cards, couplets, holiday printables detonate on schedule every year; once domain authority accrues, you collect annually for free — a rare "savings-account" traffic structure among tool sites. Start Christmas cards in October; couplets in November.

## Three: Zero to One — the Five-Step Path

The path has one governing principle: fast iteration isn't about moving fast — it's about <mark>driving the cost of each abandonment toward zero</mark>.

<div class="fig-flow">
<p class="fig-flow-head">From 0 to 1: five steps <span>every abandonment costs near zero</span></p>
<ol class="fig-flow-list fig-flow-timeline">
<li><div class="fig-flow-card"><strong>Day 0 · Pick audience</strong><span>Not a feature — pick one with a live sample to observe</span></div></li>
<li><div class="fig-flow-card"><strong>Wk 1 · First MVP</strong><span>Long-tail validation, AI-assisted, front-end live in a week</span></div></li>
<li><div class="fig-flow-card"><strong>Wk 2-6 · Fill the pool</strong><span>5-8 tools on one domain; GSC logs organic search data</span></div></li>
<li><div class="fig-flow-card"><strong>Mo 2-3 · Add paid tier</strong><span>Only data-proven pages; price straight from anchors</span></div></li>
<li><div class="fig-flow-card"><strong>Mo 4-6 · B2B + seasonal</strong><span>School tier, 15× anchor; seasonal items 2 months early</span></div></li>
</ol>
<p class="fig-flow-foot">One template reused; dead pages retired, no fight</p>
</div>

- **Step 0 (day 1): pick an audience, not a feature.** From the audience list, pick one you understand or hold assets in: teachers, parents, fitness, pets, baking, fishing, board games, Chinese festivals... The test: you or someone near you is a "live sample" you can observe.
- **Step 1 (week 1): keyword validation + first MVP.** Verify that 5-10 long-tail "tool-name + audience-word" terms have volume and weak competition; AI-assisted development, front-end-only tool live within a week; landing pages copy the 123apps tactic — <mark>the domain/path is the keyword</mark> (`random-group-generator` matches the search term directly).
- **Step 2 (weeks 2-6): fill the pool with 5-8 tools.** Each tool gets its own landing page, all sharing the main domain's authority; attach L1 ads and start collecting data. Google Search Console is a free demand detector — whichever pages start pulling organic search, the data decides.
- **Step 3 (months 2-3): add a paid layer only to pages the data proves.** Watermark removal, unlimited use, batch download, subscriptions — invest only in pages organic search has validated; price straight from the category anchor.
- **Step 4 (months 4-6): B2B tier + seasonal matrix.** The moment institutional users appear (schools/classes/teams), hang a School/Team tier — a 15× anchor is waiting; lay in seasonal categories two months early.

The iteration discipline is two rules: a live page (organic search keeps arriving) earns a paid layer and same-root keyword variants; a dead page (no organic traffic for two months) gets retired — no attachment.

## Four: The Sobriety Test

1. **No technical moat cuts both ways.** AI lets everyone build what you can build. Your moat can only be speed, audience understanding, and positioning timing — if "why now" and "why me" don't have clear answers, don't start.
2. **AI search is siphoning traditional SEO.** In 2026, AI answers satisfy simple queries outright; landing pages must optimize for being cited by AI too — structured data, clear question-answer structure. The good news: the tool itself is irreplaceable. AI can answer "how do I group students"; it can't do the grouping.
3. **Ad revenue gets eroded by inflation and blocker extensions.** L1 is a starting point, not a destination — validate L2 willingness to pay early.
4. **Default to skepticism on money stories.** Every revenue figure in this piece carries a grade; weak evidence — like the rumor of Maimemo's "¥1.24B revenue," which traces to a paid industry-report summary and remains unverified — must be cross-checked before it's cited.

<div class="takeaway">One takeaway, five questions for any demand: is the scenario repeated and searched / is there isotope evidence / can pure front-end cover 80% / where does the money come from / does AI open a real gap. Four findings: positioning beats technology; copy the price anchors; behavior itself is priceable; structure decides revenue. Five steps: pick an audience → MVP → fill the pool → paid layer on proven pages → B2B + seasonal. The discipline: drive each abandonment's cost toward zero; retire dead pages after two months.</div>

Back to the opening line: the moat isn't technology, it's positioning. Positioning rests on audience understanding; audience understanding rests on evidence discipline. "I think someone needs this" is the cheapest sentence in this whole piece. "The pricing page is still alive" is the most expensive.

Next time your hands itch to build a tool, don't open the editor first — open the competitor's pricing page, its `ads.txt`, and its payment-instructions page. The evidence is all there, and it has always been public.
