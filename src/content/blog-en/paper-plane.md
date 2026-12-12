---
title: "Photo Paper Plane: One Photo's Long Journey"
pubDate: 2026-11-25
tags: [3D, experiments, indie dev]
summary: "A three.js experiment that folds a photo into a paper plane: scrub five creases back and forth, five folds each with its own personality, charge up and launch, drag to look around. The creases aren't animation but a state machine, and the photo texture folds along with the paper. Next step: let it really fly — carrying a message and an unlock code, to another person."
seoDescription: "Fold a photo into a paper plane: five scrubbable creases, creases as a state machine, photo texture folding with the paper — a three.js experiment."
figure: rail
cover: /covers/blog-paper-plane.jpg
translatedFrom: /blog/paper-plane/
---

An afternoon window, a photo spread on a wooden table, a pencil and a few blank photo sheets beside it. This isn't an album page — the photo is the paper, and over the next five creases it will turn into a paper plane, bit by bit. It's one of my three.js experiments, **Photo Paper Plane**, already in [the projects list](/projects/) — [fold one yourself](https://onemac.fun/works/paper-plane/). This essay covers how it plays, and one idea I haven't built yet.

![A photo spread on a wooden table by an afternoon window, pencil and photo sheets beside it](/images/paper-plane/photo-on-desk.jpg?v=1)

### Five creases, scrub freely back and forth

The fun of folding paper is the process, not the result. A slider at the bottom lays the whole fold out as five stages: **the diagonal, the nose lock, the second corner fold, closing the body, spreading the wings**. Drag to the middle and the back half of the photo is still flat on the table while the front half already stands up as a white wing; drag back a little and the wing slowly settles flat again. The slider isn't a play button — it's a timeline: stop anywhere, look around, zoom in on how the creases bite into each other, then keep folding forward.

![The photo half-folded: the back half still a photo, the front half already standing up as a wing](/images/paper-plane/folding-half.jpg?v=1)

### Five folds, five personalities

The classic dart, the wide-wing glider, the wide-body dart, the swallow, the flat-nose dart — five folds, not reskins. Each has its own airfoil and crease sequence: the dart is narrow and fast, the glider wide and stable, the swallow carries a tail. The differences show sharpest at the wing-spread stage: the same photo folded into a swallow and folded into a wide-body dart have completely different presence. The photo's texture travels with the paper — a folded-over section shows the back of the photo, and unfolding brings the front right back. That's the difference between "a photo being folded" and "a plane texture wrapped around a model."

### Once it's folded: charge up, let go

After "fold into a plane," click the plane to charge up, release to launch — it skims off the table while you drag to look around and zoom with the wheel, following it around the whole room. The procedural sound effects and BGM are synthesized on the spot, and the wind rises and falls with flight speed. Use your own photo: swap one in, and last autumn's lake gets folded into the sky too.

### To be continued: the paper-plane message bottle

The most exciting part of this experiment isn't built yet: **letting the plane actually fly away**. The idea goes like this — after folding a paper plane, you write a short message and send the plane off carrying it; when it lands in some stranger's hands, an unlock code is generated. You give the code to another person, and only with that code can they unfold the plane and read your message — then fold a new one and mail it back to you. Something like a message in a bottle, except a paper plane carries two things a bottle doesn't: **the folding is handmade** (your message is folded in by your own hands), and **the unlock code is addressed** (not dredged up at random, but sent to a specific person). When to build it, and what shape it takes — let this one fly around for a while first.

Fold a plane from one of your own photos: [Photo Paper Plane](https://onemac.fun/works/paper-plane/). The other builds live in [the projects list](/projects/).
