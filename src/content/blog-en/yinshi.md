---
title: "Yinshi: A Pinyin Poetry Desk"
pubDate: 2026-11-25
tags: [parenting, chinese classics, indie dev]
summary: "A fully static page that puts pinyin over classical poems: 107 textbook poems proofread character by character, three layouts (horizontal, vertical, tian grid), covered-line recitation and dictation check-ins, homework lists for your kid, and a journey map of eight poets. Open and use; everything stays in your browser."
seoDescription: "107 textbook poems proofread character by character: grid layouts, covered-line recitation, dictation check-ins, a poets' journey map — open and use."
cover: /covers/blog-yinshi.jpg
figure: stack
translatedFrom: /blog/yinshi/
---

<span class="u-sketch">Reading poems with your kid, the first wall isn't that the poems are hard — it's the characters.</span> Does the 朝 of 「朝辞白帝」 ("At dawn I leave Baidi") read zhāo or cháo? When does 还 read huán? Parents themselves aren't sure. **Yinshi** (吟诗, "reciting poetry") was built for exactly this wall: one sheet of rice paper, one poem, tone-marked pinyin floating above every character — open and use, no account, and every record stays in your own browser. It already sits in [the projects list](/projects/), or you can [open Yinshi](https://onemac.fun/works/yinshi/) directly. This essay covers how far it goes toward reading poems with kids.

### 107 textbook poems, every character checked against the book

The base is **the classical-poetry sections of all 12 volumes of the national primary-school Chinese textbooks**: <span class="hl-data">107 poems</span>, each tagged with its grade, volume, and lesson number ("Lesson 8," "Character Study N," "Accumulated Over Time"), so whatever poem your child meets at school, you can find it here in the same order. The data wasn't scraped off the web: 12 textbook PDFs converted page by page into text, every poem line verified against the original as a line-by-line substring check, and <span class="hl-data">86 poems</span> annotated with meaning, emotion, background, and notes on hard words. On wide screens the poem card shows the author's life on the left and the meaning and appreciation on the right; on a phone they collapse below, opened on tap.

![Practice page: read aloud, read along, recite, dictate — one step at a time](/images/yinshi/practice.webp?v=1)

### Pronunciation, taken seriously

<mark>Textbook-pronunciation corrections</mark> are on by default: the 朝 of 「朝辞白帝」 reads zhāo, the 还 of 「千里江陵一日还」 reads huán; <span class="u-sketch">the old chanting readings (the 斜 of 「远上寒山石径斜」 read xiá) are an optional extra, never mixed into the default</span>. Any character can be tapped to change its reading, and the change is remembered per poem. Tap a word for its note: hard words carry a vermilion dotted underline — tap once for the definition, then choose the reading. Simplified and traditional switch in one tap, with the pinyin, notes, and appreciation converting together.

### Recitation isn't shouted out; it's covered up

**Covered-line recitation**: lines are hidden under ink blooms; tap a line to reveal, tap again to cover, and the characters never flash out when you switch layout or toggle pinyin. **Dictation**: characters are blanked out at random; pick from four candidates or write them yourself, get a score when done, with wrong characters marked red. Memorized poems enter a review queue that reminds you at 1, 2, 4, 7, and 15 days — the home page tells you outright which poems to review today. <span class="u-sketch">The loop shows off nothing, but against "memorize today, forget tomorrow" it's the real thing.</span>

![Dictation: pick characters for the blanks; wrong ones turn red](/images/yinshi/dictation.webp?v=1)

### Study lists: assigning homework to your kid

The most practical feature on the parent's side: create a list, one tap creates "Today's homework MM-DD," add poems (tap plus in search, or paste a few lines of titles like 「静夜思 李白」 and they match automatically), then generate a share link for your kid — the link carries only poem IDs and the list name; the recipient opens, confirms, and imports. Practice then runs stepwise: read aloud → read along with pinyin → covered-line recitation → fill-in dictation, each poem gets a dictation score, and finishing earns a check-in. The whole list can also be laid out for A4 printing, with optional pinyin, large type, and translations — fold it into the backpack and take it along.

### A happy extra: the poets' journey map

The places where eight poets spent their lives — Li Bai, Du Fu, Su Shi, Bai Juyi, Wang Wei, Lu You, Xin Qiji, Li Qingzhao — are drawn on an impressionistic map of rivers and mountains: only the Yellow River, the Yangtze, and a few famous peaks; no borders, no coastline. Pick a poet and an ink dashed line threads the stops together; tap a place to see the years, the poet's age, what happened there, and the poems written on the spot. When your child recites 「朝辞白帝彩云间」 ("At dawn I leave Baidi amid rosy clouds"), tap open Baidicheng: Li Bai was 59 there when the pardon reached him. <span class="u-sketch">That's how a poem comes alive.</span>

![Poets' journeys: tap a place to see who wrote what there](/images/yinshi/map.webp?v=1)

### Open and use

No account system, no cloud sync; favorites, check-ins, and dictation records all live in the browser's local storage. <span class="u-sketch">For a tool your kid uses, keeping data inside the house isn't a compromise — it's the floor.</span> [Play it here](https://onemac.fun/works/yinshi/), or browse the other builds in [the projects list](/projects/).
