---
title: "My Kid's AI Robot, Self-Hosted"
pubDate: 2026-11-25
tags: [AI toys, ESP32, indie dev, parenting]
summary: "A 300-yuan-class Otto robot plus the open-source Xiaozhi ecosystem: six days from unboxing disaster to unplugging from the cloud and self-hosting, then four new features shipped in a single day — the hardware comparison, assembly pitfalls, server architecture, parent dashboard, and cost ledger, all in this one post."
seoDescription: "A 300-yuan robot, six days from unboxing disaster to self-hosted: hardware picks, assembly traps, server stack, parent dashboard — four features in a day."
figure: exploded
cover: /covers/blog-xiaozhi-sketch.jpg
translatedFrom: /blog/xiaozhi-robot-story/
---

The reason was simple: I wanted to give my kid a real AI companion, not another press-the-button-and-it-plays-a-recording toy. The <mark>wish list</mark> I wrote up turned out to be anything but short —

- When the kid gets home, it opens the conversation about the school day instead of forever waiting for the kid to speak first;
- It keeps up with chat and fields the endless whys — and when it doesn't know something, it talks it through rather than dodging;
- It nudges on schedule: reading time, homework time;
- The kid can leave me voice messages through it, and I can reply with voice, emoji, or pictures;
- It has a body — waves hello, dances — not a talking brick;
- It reports back to me promptly: what they talked about today, how the kid's mood ran.

<span class="u-sketch">No finished product on the market satisfies all of these at once. But assembled piece by piece, every single one has a ready-made part.</span> This post is the full record of that robot — we call him Little Buddy — from choosing parts, to unboxing, to <mark>unplugging from the cloud and self-hosting</mark>, to the explosion of new features. Six days, end to end.

### 01 · The choice: four routes, none of them perfect

After some serious research, <span class="hl-data">four routes</span> actually exist:

**Finished AI companion toys** (the various chat-bubble gadgets): they work out of the box, but their abilities are locked inside the vendor's servers — not one custom feature from the wish list is possible, and the data lives in someone else's hands. Rejected.

**Open-source complete units** (the various open-source desktop pets): the community builds look adorable, but the compute and voice stacks are generally feeble, and extending them means reinventing wheels. Rejected.

**Fully DIY** (Raspberry Pi + servos + microphone array + a voice stack built from scratch): maximum freedom, but at my rate of spare time the kid could afford to wait and the project couldn't — this is a toy for my kid, not a startup. Rejected, though it left a seed behind: <span class="u-sketch">DIY doesn't mean skip it; it means build only the server half.</span>

**An Otto robot plus the Xiaozhi ecosystem**: the Otto AI robot kit from Shanmao Tech (闪猫科技), <span class="hl-data">300-yuan class</span> — a bag of 3D-printed shell parts, an ESP32-S3 board, <span class="hl-data">six clutch servos</span>, a battery, and a speaker. It runs the Xiaozhi stack: the device firmware is open source, the cloud console configures the persona and voice, and the vendor has open-sourced the entire server side too (xiaozhi-esp32-server) — which means **the brain can move into our own house**. It moves (six servos = dancing and gestures), it's cheap, the ecosystem is mature, and the self-hosting door stays open — four wishes satisfied in one stroke.

The real reason for choosing it fits in one line: it's not a destination, it's an <mark>entrance</mark>. Cheap hardware gets the kid playing now; the server can be upgraded to our own any time.

### 02 · Unboxing: promised 30 minutes, took over an hour

What arrived was a bag of parts: 3D-printed shell pieces, an ESP32 board, six servos, a battery and speaker. The manual says "<span class="hl-data">assembles in 30 minutes</span>." It took me <span class="hl-data">over an hour</span> — not because it's hard, but because of cable routing: the wires from six servos have to run from the limbs into the main-board compartment, and tidying them alone ate a whole meal's worth of time.

![Unboxing family photo: shell parts, main board, servos](/images/xiaozhi/xiaozhi-parts.jpg?v=4)

![Assembly in progress: cable routing was the most time-consuming step](/images/xiaozhi/xiaozhi-wiring.jpg?v=4)

![Mounting the screen: the display goes back onto the face](/images/xiaozhi/xiaozhi-faceplate.jpg?v=4)

Before you build one, take three pitfalls from me — every one I stepped in first so you don't have to:

1. **The camera isn't in the kit** — buy it separately. Every later "seeing" feature (photo capture, motion judgment) depends on it, so don't skimp;
2. **Network setup requires 2.4GHz Wi-Fi** — if you use an iPhone personal hotspot, remember to switch on "Maximize Compatibility," or the device will refuse to connect no matter what;
3. After assembly the screen shows `xiaozhi.me` and a **six-digit device code** — it's a device code, not an SMS code; don't post it to a group chat and let someone else claim the device (once claimed, it lives in their account).

![Activation screen: the device code on the display](/images/xiaozhi/xiaozhi-pairing.jpg?v=4)

Once it was assembled and connected to the Xiaozhi console, with a persona, voice, and language model configured, the kid just started playing: voice wake-up, weather checks, song requests, jokes. The showstopper was shouting "do the moonwalk" or "improvise a dance of your own" and watching it actually comply — the moment those blue eyes lit up, my kid couldn't stop laughing.

![The lit-up moment: blue eyes glowing, its first dance ever](/images/xiaozhi/xiaozhi-lit-up.jpg?v=4)

### 03 · The cloud works, but it doesn't take orders

The official console lets you configure: the persona, the voice, the language model. For most families, that's enough.

But set it against the wish list and the gaps are clear: **no proactive interaction** (it will never ask the kid first, "how was school today?"), **fixed gameplay** (there's no entry point for custom interactions like "pose a quiz, judge the move"), and **no visibility into each conversation** (what the kid actually says to it, a parent sees none of). <span class="u-sketch">At the root of it: when the brain lives on someone else's server, you only get the few switches they left open.</span>

Fortunately the whole server side is open-sourced as xiaozhi-esp32-server, and the device supports switching without a reflash — change one OTA URL and the robot connects to our own server on its next boot. The self-hosting road came pre-paved.

### 04 · Self-hosting the server: moving the brain home

The post-migration architecture fits in one sentence: **Little Buddy's ears and mouth are still that ESP32, but all the understanding and answering moved to my own server-side orchestration** —

- **ASR** (speech to text): FunASR, running locally;
- **LLM** (the brain): Zhipu GLM — pay-per-use API, but the flash model is nearly free;
- **TTS** (the voice): started on EdgeTTS, later upgraded to streaming TTS, which cut response times by a wide margin;
- **Memory**: a Nano model handles long-term memory — it remembers what the kid said the day before;
- Visual judgment (photos assessed for poses/expressions) runs through a separate VLM channel.

<span class="u-sketch">The server runs on a Mac at home, and nothing in the whole pipeline leaves the house: what the kid says, what the robot answers, what the photos look like — it all stays on our own drive.</span> That's the biggest payoff of self-hosting, and it matters far more than the money saved.

Pitfalls? Plenty (I stepped in about ten; here are the three most transferable):

1. **Server restarts must carry the proxy environment variables** — I forgot once, every LLM request failed, and it took <span class="hl-data">98 logged errors</span> to pin it down. The variables are now hardcoded into the launch script;
2. **The macOS system proxy hijacks loopback requests** — even service-to-service calls on the same machine (`127.0.0.1`) get intercepted into 502s, so no_proxy has to be declared explicitly. This one is extremely sneaky, because every link looks fine in isolation;
3. **The real config file is `data/.config.yaml`**; the `config.yaml` in the repo is just a template — edit the wrong one and your changes never take effect.

### 05 · The admin dashboard: the parent's other world

Right after the server came up, I built myself an admin dashboard — <span class="u-sketch">a step that later proved to be the project's watershed</span>. **The server is the kid's world; the dashboard is the parent's world.** Check status, manage config, send messages, receive daily reports, receive push notifications — every parent-side entry point lives here.

The features I use most:

- **Activity stream**: every conversation between the kid and the robot is auto-rewritten into plain human language on a timeline (not dry logs), so I can look back any time at what they talked about today;
- **Message mailbox**: the kid records a message for me through the robot, archived in their own voice; I listen in the dashboard, record a reply, and the robot plays it back to the kid in my voice. Real voices both ways — far warmer than typing;
- **Daily report**: <span class="hl-data">at 11 p.m. each night</span> the dashboard compiles the day's data into a summary pushed to my WeChat — how many times the kid spoke, which topics came up, how the mood ran, plus the day's last snapshot;
- **Voiceprint recognition**: with the family's voiceprints registered, the robot can tell "is that Dad talking or the kid talking" and switch how it addresses them;
- **Proactive snapshots**: triggered by a manual button or on a timer, the robot takes a photo and pushes it straight to my WeChat — even out of the house all day, I can still take a look.

Once the dashboard was running, two items on the wish list — "the kid can reach me through it" and "it reports its status back to me" — were already real. The remaining gaps all clustered around "a companion that takes initiative and knows how to play" — which is exactly the next step.

### 06 · Four new features, shipped in one day

On the weekend the previous phase wrapped, I added four features to Little Buddy back to back, all built on the existing infrastructure of "server-side orchestration + visual judgment + dashboard push" — this is self-hosting's compound-interest moment: **with infrastructure in place, features ship at a pace of one a day**.

- **Motion referee**: the robot calls a challenge (pat your head, spin around, stand on one leg), counts 8 seconds while the kid does the move, snaps two photos in a burst for the VLM to judge whether it was done right; nail it and the robot leads the celebration, three challenges per round, the scorecard pushed straight to my WeChat;
- **Emotion mirror**: when things go quiet, it takes a photo and reads the expression — praise a smile, comfort a frown. But my biggest fear was it turning into a nag that chats the kid's ear off on sight, so it got **three gates**: <span class="hl-data">a 10-minute cooldown</span>, a trigger only when the expression is unmistakable, and never interrupting while the robot is mid-sentence. <span class="u-sketch">Better to trigger too little than to become annoying</span>;
- **Dance mimicry**: burst-capture a few frames of the kid dancing, then have the AI choreograph the moves for the robot to copy. The plan called for 30 frames; at a measured 18 seconds per photo, I cut it on the spot to 6 — close in spirit is close enough. It actually produced a six-step "Kid Whirlwind": leg flick, arms up, moonwalk, done in 20 seconds;

- **Time capsule**: chats, voice notes, and photos get starred or auto-collected by rules; at month's end, one click exports a growth archive, and a calendar heatmap shows at a glance which days had the liveliest talk.

Of the four, what stayed with me most was the **gate design**: <span class="u-sketch">the features themselves took a day to write, but "when not to interrupt" took just as long.</span> <span class="u-sketch"><strong>For products made for children, restraint is far harder than piling on features — and far more important.</strong></span>

### 07 · The cost ledger

For anyone wondering "how much does this cost," here's the bottom line:

| Item | Cost | Notes |
|---|---|---|
| Otto robot kit | 300-yuan class | shell + board + servos + battery and speaker |
| Camera | a few dozen yuan | not in the kit, bought separately |
| LLM (GLM flash) | nearly free | pay-per-use; everyday chat costs a few cents a day |
| ASR / TTS | ¥0 | FunASR local / EdgeTTS free tier |
| Server | ¥0 (power ignored) | an existing Mac at home, always on |

**Hardware costs under 400 yuan once, and after that the marginal cost is near zero** — the most underrated advantage of self-hosting: finished toys almost always charge subscriptions, while the only ongoing spend here is the LLM API, and the usage is small enough to ignore.

### 08 · What's next

All four features have passed validation in the mock environment at home; **real-device, full-pipeline validation is the only jump from demo to daily-use**: a real child's movement speed, the camera angle, the room's lighting — any one of them can force the parameters to be retuned. Queued after that: making the server a resident daemon (auto-restart if it crashes), disconnect detection for the game loop (so a kid who bolts mid-game doesn't leave it spinning and burning API calls), and targeted expansion of the question bank and the dance-move repertoire.

Looking back at these six days, the decision I'm most grateful for was picking an "entrance-type" solution: cheap hardware, open-source server — so <span class="u-sketch">every upgrade step was a config change, never a rebuild</span>. Everything the finished toys couldn't give, this one did — and the kid doesn't know yet that the fun part is still ahead.

---

*If you want to assemble one for your kid too, the route has already been scouted: an Otto kit + xiaozhi-esp32-server + an old computer at home. Follow the official docs, keep my pitfalls in mind (2.4GHz network setup, never share the device code, the server's proxy environment variables, the real config file is `.config.yaml`), and you can have it running in about a weekend.*

## Sources and Further Reading

<div class="ref-list">

- [xinnan-tech/xiaozhi-esp32-server](https://github.com/xinnan-tech/xiaozhi-esp32-server) — the open-source server this build self-hosts; the real config file is `.config.yaml`
- [78/xiaozhi-esp32](https://github.com/78/xiaozhi-esp32) — Xiaoge's firmware repo for the ESP32 hardware side
- [xiaozhi.me](https://xiaozhi.me) — the official console, for configuring persona, voice, and language model

</div>
