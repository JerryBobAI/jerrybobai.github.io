---
title: "Hiding Words in Scenes: Word Peel"
pubDate: 2026-12-10
tags: [parenting, learning, indie dev, web app]
summary: "A sticker-peeling word game for a 7-year-old that grew from 6 words in one airport scene to 41 scenes — torn down twice along the way: objects have to live in the scene, and the phone taught five hard lessons."
seoDescription: "Build notes for Word Peel: from a 6-word airport prototype to 41 scenes and 476 words — why objects must live in the scene, plus five mobile traps."
figure: riffle
cover: /covers/blog-word-peel.jpg
translatedFrom: /blog/word-peel/
---

What makes a 7-to-8-year-old reach for an English word on their own? Flashcards, talking pens, word lists — the problem usually isn't that kids can't recognize a word, it's that they recognize it and put it down. Word Peel started as a test of exactly one thing: <span class="u-sketch">what does a word have to look like before a child reaches for it?</span> I'll put the answer at the end; first, the two times the whole thing got torn down.

From one airport picture and 6 words, it grew in two days to 41 scenes and 476 entries.

### The first version was one airplane

The earliest prototype was called "scene word-picking": a single airport-departures picture and 6 words — airplane, helicopter, suitcase, truck, bus, tower. The reference art was only good enough for a private demo, and the pronunciations were spliced from clips cut out of another word project — the word "helicopter" came out scratchy, so that one track had to be redone from scratch.

What this version tested wasn't the visuals but <mark>the loop</mark>: peel an object off, drag it over, drop it into its silhouette frame, hear it read aloud. The sticker follows your finger, the frame lights up as you get close, and a wrong drop just bounces back — no punishment. <span class="u-sketch">First find out whether a child will finish a whole picture unprompted; worry about how many words stick later.</span>

### First teardown: objects can't be forced into a scene

After the scenes grew to 19, one piece of feedback stopped me cold: "The hospital items aren't blended into the scene — they should sit where they naturally belong, not be crammed in."

Looking back, it was true: <span class="u-sketch">objects were placed on the picture, not living in it</span>. Fruit belongs on the fruit stand, animals belong behind the zoo fence, and classroom things go either on the wall or on the desk. The body scene got rebuilt outright as a plush-toy assembly board — ears, arms, legs, hands and feet scattered across the board, only making sense once you put them back together.

![The body scene as a plush-toy assembly board: head, ears, arms, legs, hands and feet scattered on the board, whole only when reassembled](/images/word-peel/body-plush.jpg?v=2)

After that, every scene got rearranged around one question: where does each thing actually belong? Scenes went from 19 to 41, entries from around a hundred to <span class="hl-data">476 (455 unique words)</span>; every picture is generated as SVG, so it stays crisp at any zoom; audio covers <span class="hl-data">910 recordings</span> across English and Chinese.

### Second teardown: the phone humbled me

The design doc clearly said "no dedicated mobile layout in v1." Then someone actually played it on a phone, and the problems came one after another:

- One double-tap zoomed the whole page; a long-press selected text. You have to tell the browser: this page is for tapping, not for selecting.
- Long-press a sticker and iOS "lifts" the image out so you can drag it away — a separate gesture pipeline that has to be switched off on its own.
- Small fruit sat at a dozen-odd pixels, too tiny for a fingertip. The fix: forgive off-target taps — within 24 pixels, the nearest object counts as hit.
- The Restart and Word Book buttons in the top-right corner sat right on top of scene objects; the toolbar moved out of the picture into the title row.
- Once filled in, the word book ran longer than the phone screen and the bottom buttons were invisible; the modal got a height cap and the list scrolls inside it.

Only after these fixes could the phone version honestly be called playable.

### What's still not built

Example sentences with their own scene art, speech recognition, spaced repetition — all still outside the fence. The first version only has to answer the three questions posed at the start: <span class="u-sketch">can a child get it running on their own, will a few words stick, and do they want another round</span>.

None of the three has an official answer yet. But every new scene and every interaction change gets measured against them. 41 scenes and 476 words are the easy part — far easier than those three questions.

Back to the opening question: a word has to come with **an action, a sound, and a place**, all at once, before a child reaches for it. <span class="u-sketch">Peeling it off, sticking it on, hearing it — the three have to happen in the same second for the word to be more than ink on a page.</span>

**A word isn't memorized; it's placed somewhere and stuck there by hand.**

[Go peel some stickers](https://onemac.fun/works/word-peel/), or browse the other builds in [the projects list](/projects/).
