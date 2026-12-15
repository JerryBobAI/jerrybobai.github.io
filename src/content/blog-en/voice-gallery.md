---
title: "I Built My Daughter a Voice Gallery"
pubDate: 2026-11-30
tags: [indie dev, learning, product thinking]
summary: "I spent three days building my daughter a Voice Gallery: her own recordings collected into the museum, her sentences pasted up as a film wall. How it grew from a read-along pipeline into a product world."
seoDescription: "Tools for kids learning English are everywhere; I built my daughter a Voice Gallery instead — her voice collected, her sentences a film wall."
cover: /covers/blog-voice-gallery.jpg
figure: cabinet
translatedFrom: /blog/voice-gallery/
---

Kids' English apps get installed one after another, and they all end up looking the same: today's tasks, streak check-ins, coin leaderboards. The child isn't learning a language; she's paying off debt. I didn't want to hand my daughter another one of those — so I built her one myself, called the **Voice Gallery** (声音美术馆). No tasks, no streaks. It does one thing: **turn the English she speaks into works worth collecting**.

This essay is its life story: how a read-along pipeline grew into a museum in three days.

### The former life: a read-along pipeline

Its earliest form was far plainer: <span class="hl-data">one set of cartoon story sentences a week</span>, so there was first something to read and a reason to keep reading. The read-along child voice is synthesized by local TTS (VoxCPM), the scenes are painted by an image-generation model, and the characters for key words are then cut out of the frame with SAM plus ViTMatte — when a word plays, its character bounces and lights up. Tap anything to read it: tap a word in the scene to hear the word, tap the speaker for the whole sentence, then tap the mic and read along — speech recognition in the browser (Vosk, fully local) awards stars by per-word coverage of the sentence.

![Read-along page: tap anything to hear it in a watercolor scene, the key word stripes boxed and highlighted, stars for reading along](/images/voice-gallery/read.jpg)

The generation side is a pipeline: TTS first, then four image passes and two matte passes, three pools advancing in overlapping waves, checkpointed so runs resume where they died — <span class="hl-data">a week's eight sentences finish in one run</span>. The real effort went into the matting — the models are not kind to cartoon scenes: characters and background of the same palette fuse into one blob, thin rope-like props vanish entire, and a green-screen matte that looks clean to the eye is all fuzzy edges at 4x zoom. The tuition I paid taught roughly this: **a hand-placed click is always cheaper than patching afterward** — getting the box-and-point selection right at the generation stage beats a whole round of rework later. That method has bailed me out many times since.

### Her voice, collected into the museum

Once a read-along hits the bar, a button surfaces on the sentence page: **Collect into my gallery**. One tap and her own recording is kept permanently in the local browser — her own voice reading a sentence she herself read; tap "original voice" any time to hear it again, or browse every collected card in the gallery.

![My gallery: collected reading cards with key words in yellow, tap original voice to hear her again](/images/voice-gallery/gallery.jpg)

<span class="u-sketch">That button is a watershed. Before it, this was "an English-learning tool"; after it, "the place where her own work starts to pile up."</span>

The quiz cards grew out of the same line. Only key words from sentences she read successfully enter the "quiz me" deck — see the word, hear it, close your eyes and think which picture it lives in, then the reveal: the scene and the whole sentence spread open, and whatever you tap lights up. Words she got right come back at <span class="hl-data">1, 3, 7, and 15 days</span> (<mark>Ebbinghaus, engineered</mark>: stretch the interval when she's right; a missed word comes back tomorrow). No coins, no leaderboard — the only reason to review is "I know this word."

![Quiz me: the reveal page spreads open scene and sentence; tap a yellow word to hear it, then judge for yourself — remembered or forgotten](/images/voice-gallery/quiz.jpg)

### Then came a picture frame

Then I moved it onto a picture frame. <span class="u-sketch">The frame isn't a player; it's a wall.</span> Each month is a roll of film, <span class="hl-data">some twenty frames</span>: every day her read-along hits the bar, one frame lights up — that day's sentence and picture pasted in; at month's end the full roll plays as the film of her month, and the title card on premiere day credits the director: herself. The rest of the time the wall quietly rotates, the sun and penguins and little figures inside each frame stirring faintly. It keeps its own hours: during after-school time the frame plays back yesterday's recordings — "yesterday you said…"; at ten at night it dims right on schedule and says goodnight — never a word about "remember to check in tomorrow."

An otter lies along the bottom edge of the frame, peeking out. Tap it and it pokes its head up with three choices: watch it again, listen to me, tell me a story — the frame never speaks first; it answers only when she taps.

![The frame's interactive state: the otter pokes its head over the edge with three speech-bubble choices](/images/voice-gallery/s5.jpg)

Designing this wall, I drew a few red lines for myself: <span class="u-sketch">the frame never makes demands, only states facts</span> — never "you haven't checked in today," only "your film is missing three frames"; it never speaks first, only answers when she taps; and when there's no material, the frame would rather stay quiet than fill itself with a lesson. In one line: **the frame is a wall for her work, not a board for her tasks**.

### The name is the product view

When the name was finally settled, I called it the "<mark>Voice Gallery</mark>". The three space-words step upward: the whole app is the **gallery**, where she performs her sentences is the **theater**, and her collected recordings are the **collection**. Every sound a child makes while learning a language deserves a formal place to live — the name itself is everything this product wants to say.

### Unfinished: the screen is the sandbox, the wall is the exhibit

<span class="hl-data">Three days and sixty-four commits; seven weeks of content, seventy-one sentences; sixty-six words in the quiz deck</span> — that's the present. But the museum still lives in a screen. Its real home is a wall in our house. The next step is putting the gallery's heart into a small ESP32 display: always on without being plugged in, hung in her room like a real frame — the film wall, the voice playback, the otter lying along the edge, all of it moving over.

<span class="u-sketch"><strong>The screen is the sandbox; the wall is the exhibit.</strong></span> A child's work deserves a real wall.
