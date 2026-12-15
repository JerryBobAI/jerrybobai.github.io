---
title: "800+ Businesses That Publish Revenue"
pubDate: 2026-12-15T09:02:00
tags: [indie hacking, one-person business, open revenue, MRR, benchmarks]
summary: "I put 800+ overseas small businesses that publish their revenue into one table: median $3,797/mo, the top 10 take 43%, and over four in ten are declining. Starting routes differ, and the price gaps are stark."
seoDescription: "800+ revenue-publishing businesses mapped: median $3,797/mo, top 10 take 43%, 259 declining. Search long-tail median $2,884, paid ads $10,713. Weekly."
origin: 原创
figure: vault
cover: /covers/blog-open-mrr-807.jpg
translatedFrom: /blog/open-mrr-807/
---

You've probably seen those posts: a tiny tool site, the founder shares a revenue screenshot, ten thousand a month, half the comments amazed and half calling it fake. After enough of them, a question formed: if you put every business that dares to publish its revenue side by side, what does the whole picture look like? Is there a "typical" number? Founders only post the wins — what about the ones declining?

Nobody answers that, because nobody has put the scattered public revenue data in one place. Last month I dug through the traffic and pricing of [30+ tool sites](/en/blog/tool-business-evidence/); this time I zoomed out and built a scraping pipeline myself. Data comes from three public-revenue platforms, all <mark>self-reported</mark> by founders, refreshed weekly — two months in, it covers 807 businesses. The site is called MRR Peek, and this article is the answer from its first batch of data.

## One: Where the Numbers Come From — and Why to Trust Them

Start with the sources, because "revenue data" is a category drowning in estimates and water.

Three sources. BizPeel and TrustMRR are two overseas platforms dedicated to indexing "open revenue" — projects there either connect directly to the Stripe API for real-time verification or publish the founder's own revenue dashboard. Msfdcszhd is the Chinese-language equivalent, with an editor writing a blurb for every entry. All three share one property: every number comes from a page the founder put up themselves. That is the <mark>self-reported</mark> baseline — not a third party guessing, not e-commerce data extrapolated.

Self-reported doesn't mean arbitrary. Projects on TrustMRR carrying the "Stripe verified" badge pull their revenue figures straight from the payment API — faking them is expensive; BizPeel runs a matching badge system.

The merged dataset also goes through one reconciliation pass: 161 of the 807 appear on two or more sources. When the same business shows different numbers on different sites, the main record takes the larger figure, and growth data is adopted independently — better to conservatively flag a difference than quietly drop anyone.

**Sample boundary**: daring to publish revenue is itself a filter — this is a portrait of <mark>the transparent minority</mark>, not an industry census. It answers "how are the businesses that publish revenue doing," not "how is the average indie developer doing." Keep that premise in mind with every number below.

## Two: The Distribution Is More Honest Than the Average

The combined headline is seductive: 807 businesses grossing $18.3M a month — an average of $22,680 each. But look at the top and the average collapses. Stan, a monetization platform for creators, pulls <span class="hl-data">$3,569,654/mo</span> on its own — nearly a fifth of the whole pool. Its presence turns "average" into an illusion.

The more honest tool is the median: line up all 807 by monthly revenue, and the one standing in the middle makes **$3,797/mo**. Half of these revenue-publishing businesses make under four thousand a month — far below what most screenshots imply.

By tier, the shape is even clearer:

<div class="fig-flow">
<p class="fig-flow-head">Monthly revenue distribution, all 807 <span>median $3,797 · combined $18.3M · snapshot 2026-W51</span></p>
<ol class="fig-flow-list">
<li class="fig-flow-split"><strong>&lt;$1K</strong><div class="fig-flow-card">150 · 19%<span>just validated, pre-scale</span></div></li>
<li class="fig-flow-split"><strong>$1K–10K</strong><div class="fig-flow-card is-hot">434 · 54%<span>the main body — survived, not rich</span></div></li>
<li class="fig-flow-split"><strong>$10K–100K</strong><div class="fig-flow-card">193 · 24%<span>supports a person or a small team</span></div></li>
<li class="fig-flow-split"><strong>&gt;$100K</strong><div class="fig-flow-card">30 · 4%<span>a rare few, almost all in the top 50</span></div></li>
</ol>
</div>

How concentrated is the top? The 10 highest earners take <span class="hl-data">43%</span> of all revenue; the top 50 take 68%; the entire bottom half — 403 businesses — adds up to 3.3%. <span class="u-sketch">Averages lie in the face of head concentration; medians and distributions don't.</span>

One percentile anchor: at $36,633/mo (P90), you would beat nine out of ten of these 807 businesses. That number is far closer to reality than the "ten thousand a month" narrative.

## Three: Where the First Users Come From

382 of the 807 (47%) carry a starting-route record — somewhere, the founder has said where their first users came from. Group those records by route and the price gaps fall out:

<div class="fig-flow">
<p class="fig-flow-head">Starting route × median monthly revenue <span>382 with records · count = businesses on that route</span></p>
<ol class="fig-flow-list">
<li class="fig-flow-split"><strong>Search long-tail</strong><div class="fig-flow-card is-hot">161 · median $2,884<span>most crowded, lowest paid</span></div></li>
<li class="fig-flow-split"><strong>Audience migration</strong><div class="fig-flow-card">74 · median $7,494<span>community, fans, ex-colleagues — steadiest</span></div></li>
<li class="fig-flow-split"><strong>Launch platforms</strong><div class="fig-flow-card">42 · median $5,456<span>Product Hunt, Hacker News and the like</span></div></li>
<li class="fig-flow-split"><strong>Upstream traffic</strong><div class="fig-flow-card">38 · median $6,187<span>plugins, templates, ecosystem seats</span></div></li>
<li class="fig-flow-split"><strong>Paid acquisition</strong><div class="fig-flow-card">10 · median $10,713<span>highest median — but only 10 dared</span></div></li>
</ol>
</div>

Three readings. First, the search long-tail is the most crowded road — 161 businesses started on SEO and long-tail keywords, yet their median revenue ranks last: traffic comes slowly and depends on continuous content output. Second, audience migration's median is nearly double search's: you are already in the community, a group of people already trusts you, and the product just gives that trust a place to land. Third, paid acquisition is a rich person's game: the <span class="hl-data">$10,713</span> median is the highest of all, and only 10 businesses dared to walk it — without existing cash flow, don't touch paid acquisition.

<span class="u-sketch">Search starts the most businesses; audience trust earns the steadiest money.</span>

## Four: Over Four in Ten Are Declining — Normal, Not Winter

The biggest distortion of screenshot culture is that only the wins get posted. Public data is more honest: of 597 businesses with growth data, 289 are rising, 259 are falling, and the median growth rate is exactly **+0.0%**.

Remember this is a filtered sample — businesses willing to publish revenue probably skew above average, and still over four in ten are shrinking. Across the whole indie population, that share can only be higher, not lower.

That's not bad news; it's calibration. <span class="u-sketch">Revenue fluctuation is the normal state of this business, not a personal failure signal.</span> Next time you see a "ten thousand a month" post, remember the four in ten down months that never got screenshotted.

## Five: The Data Updates Weekly — What Else Is on the Site

Every number above comes from MRR Peek, a scraping pipeline that runs itself every Friday; the numbers follow. Besides the master table, the site has:

- **Project detail panel** — click any row for multi-source reconciliation, a 30-day revenue curve (Stripe-verified projects), bilingual blurbs, and one-click links to the source pages
- **Filters** — growing / newly listed / first-user route / category; any filter state copies into a shareable link
- **Valuation anchors** — what a site at a given revenue level might fetch, with listed-asking-price reference ranges
- **Two RSS feeds** — a weekly signal feed (newly listed and fastest-growing, 20 picks) and a full-catalog feed (all businesses, sorted by MRR); subscribe to either

Everything is free, no signup: [onemac.fun/tools/mrr-peek/](https://onemac.fun/tools/mrr-peek/).

## Six: What's Next

Snapshots accumulate weekly; at week four the dataset can answer two questions it can't yet — which categories keep compounding, and how individual revenue curves actually move. The weekly report will ship through RSS first; subscribers see it first.

If you want to move from reading the table to building something: the four-step method is in [Understand First, Then Copy](/en/blog/understand-before-copy/). MRR Peek is essentially a benchmarking machine — see how much others make before you talk about cloning.

And tell me what you'd like to see in this data — 807 businesses is two months of savings, and it's still growing.

## Sources

<div class="ref-list">

- [BizPeel](https://bizpeel.com) — open-revenue directory with a Stripe verification badge system
- [TrustMRR](https://trustmrr.com) — open-revenue directory, real-time verification via the Stripe API
- [Msfdcszhd](https://msfdcszhd.com) — Chinese-language open-revenue site, editor-written blurbs for every entry

</div>
