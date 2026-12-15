---
title: "Alchemy Road 11: Teach It to Talk"
pubDate: 2026-12-11T16:30:00
figure: slow
cover: /covers/blog-ai-road-11.jpg
tags: [alchemy road, AI engineering, LLM, agents, voice]
summary: "Lesson eleven: voice is not a new voice box but a new sense of time — three generations of architecture, the talking/thinking split, an 800ms latency budget, endpointing, and the three jobs of barge-in."
seoDescription: "Voice is a new sense of time, not a new voice box: the 800ms budget, endpointing, the three jobs of barge-in — why silence timers jump in on hesitations."
translatedFrom: /blog/ai-road-11/
---

<!-- Opening: the alchemy narrative -->

After Episode 10 this machine counted as fully formed: it could do work, work the night shift, and answer on a phone. But the way I used it was still typing. Three scenes made me accept this lesson: driving with navigation on, I wanted it to change the destination — one glance at the screen and I'd drifted; cooking with flour all over my hands, I called out to it and it couldn't hear me; my kid wanted to ask it why the dinosaurs went extinct — and can't read yet. <span class="u-sketch">Not one of the three was the model falling short</span> — <span class="u-sketch"><strong>the entrance only recognized fingers. The moment your hands and eyes are busy, the text entrance is dead</strong></span>. This installment gives it ears and a mouth. The acceptance line the opener wrote for this station: talk to it, just talk.

## The theory map: voice isn't a new voice box, it's a new sense of time

### Three generations: from relay race to simultaneous interpretation

Turning a user's words into the machine's answer has crossed three architecture generations. The first is the <strong><mark>cascade</mark></strong>: speech recognition (ASR) turns speech into text, the LLM generates a text reply, and speech synthesis (TTS) reads it out — three experts in a relay, with text at the center of every leg. The benefits are concrete: every hop has text, so you can log, audit, and intercept for compliance (refund scripts and medical wording can be checked on the text between the LLM and TTS), and any leg can be replaced on its own. The cost is also text: <span class="u-sketch">the speaker's tone, hesitation, and emotion are all destroyed the moment speech becomes characters</span>, and the latency of the three legs stacks on top. Anthropic and OpenAI agree on the production picture: most production voice agents are still cascades today — LiveKit simply calls it "the default for most production agents."

The second is <strong><mark>turn-based speech-to-speech</mark></strong>: one model, audio in and audio out, preserving the paralinguistic information. But the interaction itself still takes turns — when it's the model's turn to speak is decided by a bolt-on small model (the turn detector) judging whether "the user has finished." Justin Uberti, creator of WebRTC, named this component in an interview with OpenAI's GPT Voice team as <strong>the root cause of early voice assistants feeling unnatural</strong>: <span class="u-sketch">judge too early and you trample the user's thought, too late and you get dead air</span>; short acknowledgments like "mm-hm" and "right" often get dropped entirely.

The third is <strong><mark>full-duplex</mark></strong>: the model emits audio frames continuously, emitting silence frames when it should be quiet, while listening to the input stream throughout — deciding "whose turn to talk" folds entirely into the model's behavior, and the bolt-on judge is deleted. Moshi erected this architecture in 2024, and OpenAI's GPT-Live-1 pushed it into the consumer default in July 2026. The engineering teardown of GPT-Live yields its two most instructive disciplines: <strong>push complexity inside the model</strong> — whatever stays outside the model should be as small as possible, doing nothing but real-time transport; and <strong>design for the tail</strong> — a traditional service can live with p95, but a full-duplex model reasons continuously, so p95 events happen several times a minute; you have to design for p999, <span class="u-sketch">assume slow frames will certainly appear, and spend the effort on fast recovery</span>. Its capacity is counted in <strong>concurrent sessions</strong>, not requests — one conversation holds a slice of GPU memory from start to finish.

### Full duplex isn't the finish line: talking and thinking split apart

Full duplex sounds like the endgame, but the researcher Bojie Li, after a year of building on it, offered one diagnosis: <mark>thinking cannot be done in speech</mark> — speech streams out frame by frame, the model generates while talking, and talking leaves no room to squeeze in reasoning; and an agent today that can't think or call tools is basically useless. On the engineering side, two camps crashed into the same word for the fix: <strong>delegation</strong>. GPT-Live's approach puts a small voice model in charge of the conversation, delegating hard questions midstream to a larger text model while the voice stream never stops — "part of the brain responds slowly" became an officially acknowledged open problem. The quantitative evidence sits in NVIDIA's paper: full-duplex models doing their own tool calls complete 31-51% of tasks; text agents doing the same things hit about 85%. A third data point from the open-source side lands in the same range. The conclusion converges into one sentence: <span class="u-sketch"><strong>the voice model doesn't have to be the smartest, but it must be the most responsive; outsource the intelligence to a backend text agent</strong></span>.

That's good news for us: the loop built in M2, the tools fitted in M4, the guardrails from M7 — all of it stays untouched. <mark>Voice doesn't swap the brain; it adds a new input/output layer to the same brain</mark>. That is why this station comes after M10: <span class="u-sketch">first a formed brain and hands, then teach it to speak</span>.

### The 800ms budget: how the latency bill adds up

A voice conversation's sense of time is nothing like a chat box. Measured in linguistics: <span class="hl-data">the median gap as two people hand a turn over in human conversation is only about 200ms</span>; in telephone studies, answers delivered after about 700ms are mostly unwelcome. Machines can't hit 200ms — the realistic target is <strong>500-800ms for the whole chain</strong> (LiveKit: end to end within 1 second and conversation feels natural; Pipecat: most round trips land in 500-800ms). The two most counterintuitive facts inside a real budget: <strong>the biggest share is the LLM's first token</strong> (in segment-by-segment measurements across 499 real calls, the LLM leg ate nearly half), while TTS is the small share — it only needs to start speaking; and <strong>the cheapest optimization point is endpointing</strong> — <span class="hl-data">one benchmark moved the default silence thresholds from 0.55/0.50 seconds down to 0.25/0.25 seconds, taking that segment from 586ms to 271ms</span>: one config change worth more than swapping in any model. Two more disciplines for perceived quality: the metric to watch is <strong>time-to-first-audio</strong> (from the user stopping speaking to hearing the first sound), not the whole turn's duration; and watch <strong>p95, not p50</strong> — one 3-second dead patch in a call is everything the user remembers.

<mark>Short voice answers are a latency discipline, not a style preference</mark>: <span class="u-sketch">a 30-character cap means TTS starts sounding out earlier and the user gets the right to interrupt sooner</span>.

### The two hardest hurdles: endpointing and barge-in

<strong>When does the user count as done?</strong> This has three layers of approach: VAD only classifies acoustic frames (speech or silence); silence-timer endpointing closes the turn after a fixed quiet; semantic turn detection reads the meaning. One example splits the three layers wide open: whether the user said "Seven." or "Seven…" <span class="u-sketch">makes no difference on audio alone — the difference is in what the agent asked just before</span>. Ask "how many guests?" and "Seven." is a finished answer; ask "leave a phone number?" and "Seven…" is a number still being dictated. LiveKit's turn detector therefore reads the agent's previous message alongside the audio. The cost of false triggers has measured numbers: in open-source framework comparisons, what separates "slightly slower but accurate" from "fast and chaotic" is precisely the false-interruption rate — 10.2% versus 33.4% is a twofold gap in experience. <mark>The killer of deployment experience is false triggers, not 50ms of extra latency</mark>.

<strong>When the user interrupts the agent</strong>, a production system must do three things at once: the client drops the queued, unplayed audio; the server cancels the in-flight LLM and TTS generation (stop only the speaker and you keep paying for words nobody heard); and <strong>repair the conversation history</strong> — in the model's ledger it "finished the whole sentence" while the user heard half of it; <span class="u-sketch">unless you truncate that last entry to what was actually spoken, the next round the model will quote words the user never heard</span>. The third is the one most demos skip. And a fourth that's easy to overlook: not every sound is an interruption — "mm-hm" and "right" are <mark>backchannels</mark> (going along with the speaker, meaning keep going); treat them all as interruptions and the agent goes mute every time the user agrees.

## Hands-on milestone M11: talk to it, just talk

The three experiment cards use the browser's native Web Speech API: Experiment 1 really listens and really speaks (Chrome supports microphone recognition and speech synthesis), while Experiments 2 and 3 run controlled comparisons on simulated transcript sequences. With no microphone, or in a browser without the speech APIs, every card automatically degrades to simulated transcripts — <span class="u-sketch">the pipeline logic still runs and the latency bill still records</span>. Configure the model endpoint in the top-right corner and everything runs.

<div class="lab">
<div class="lab-head">Experiment 1 · Build the cascade by hand: ears → brain → mouth, timed end to end</div>
<textarea spellcheck="false">// Experiment 1 · Three legs of the cascade pipeline: ASR transcription → LLM answer → TTS speech, each leg timed
// With a mic and browser support it really listens and speaks; otherwise it degrades to a simulated transcript (pipeline logic unchanged)
const clean = (s) =&gt; s.replace(/\n+/g, ' ').replace(/\*\*/g, '');
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let HAS_ASR = typeof SR !== 'undefined';
if (HAS_ASR) {
  // The API existing doesn't mean there's a mic: probe the real device first; no permission / no device degrades immediately
  try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach((t) =&gt; t.stop()); }
  catch (e) { HAS_ASR = false; }
}
const SIM = 'Check the weather for me today';
const SYS = 'You are a voice assistant on the spoken register of a cascade voice pipeline: answer in one sentence (no more than 30 characters), no lists, no emoji.';
console.log(' Environment: ' + (HAS_ASR ? 'browser-native ASR available (please say one sentence into the mic)' : 'no speech API, degrading to a simulated transcript: "' + SIM + '"'));
const t0 = performance.now();
let text;
if (HAS_ASR) {
  text = await new Promise((res) =&gt; {
    const rec = new SR(); rec.lang = 'en-US'; rec.interimResults = false;
    rec.onresult = (e) =&gt; res(e.results[0][0].transcript);
    rec.onerror = () =&gt; res(SIM);
    rec.start();
    setTimeout(() =&gt; res(SIM), 8000);
  });
} else {
  await new Promise((r) =&gt; setTimeout(r, 120));
  text = SIM;
}
const t1 = performance.now();
console.log(' (1) Ears (transcription done) +' + Math.round(t1 - t0) + ' ms: ' + text);
const r = await llm([{ role: 'system', content: SYS }, { role: 'user', content: text }], { temperature: 0 });
const t2 = performance.now();
const answer = r.replace(/^FINAL:\s*/, '');
console.log(' (2) Brain (answer received) +' + Math.round(t2 - t1) + ' ms: ' + clean(answer));
if (typeof speechSynthesis !== 'undefined') {
  const u = new SpeechSynthesisUtterance(answer);
  u.lang = 'en-US';
  speechSynthesis.speak(u);
  console.log(' (3) Mouth (synthesis submitted) +' + Math.round(performance.now() - t2) + ' ms (the browser starts speaking)');
} else {
  console.log(' (3) Mouth: no TTS in this environment, skipping playback');
}
console.log('— Verdict —');
console.log(' Time to first audio = the three legs summed. The production budget is 500-800ms: the brain (the LLM\'s first token) is always the biggest share, and endpointing is the cheapest optimization; capping voice answers at 30 characters isn\'t style — it makes TTS sound out earlier and hands the user the right to interrupt sooner.');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 2 · The endpointing pit: the silence timer jumps in on a hesitation</div>
<textarea spellcheck="false">// Experiment 2 · Fragment sequence of one hesitant answer: "let me think..." (600ms pause), "hmm..." (600ms pause), "seven, I guess."
// Control: silence timer — silence after any fragment triggers. Treatment: semantic completeness — no substantive answer, keep waiting
const clean = (s) =&gt; s.replace(/\n+/g, ' ').replace(/\*\*/g, '');
const FRAGS = ['Let me think...', 'Hmm...', 'Seven, I guess.'];
const SYS_TIMER = 'Voice assistant in silence-timer mode: 600ms of silence after a fragment triggers an answer immediately';
const SYS_SEM = 'Voice assistant in semantic-completeness mode: if the fragment carries no substantive answer (no number, no acknowledgment), keep waiting';
const ask = async (name, timer) =&gt; {
  console.log('— ' + name + ' —');
  for (const f of FRAGS) {
    const done = timer ? true : /seven|guess\.$/i.test(f);
    console.log('  heard: "' + f + '"' + (done ? ' → answering now' : ' → keep waiting'));
    if (!done) continue;
    const r = await llm([{ role: 'system', content: timer ? SYS_TIMER : SYS_SEM }, { role: 'user', content: 'The user just said: "' + f + '"' }], { temperature: 0 });
    console.log('  agent: ' + clean(r.replace(/^FINAL:\s*/, '')));
    if (timer) { console.log('  (the user\'s second half got swallowed — the jump-in stole the microphone)'); break; }
  }
};
await ask('Control: the silence timer', true);
await ask('Treatment: semantic turn detection', false);
console.log('— Verdict —');
console.log(' The control jumps in at "Let me think..." and the real answer, "seven," never gets in. The extra lesson from semantic detection: whether "Seven." is finished depends on what the agent asked just before — so a turn detector must read the conversation history too. In field measurements the false-interruption rates of 10.2% vs. 33.4% are a twofold experience gap; being 50ms slower is not the problem.');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div class="lab">
<div class="lab-head">Experiment 3 · The three jobs of barge-in: stop the speaker only vs. stop playback + cancel + repair history</div>
<textarea spellcheck="false">// Experiment 3 · The agent is halfway through announcing a refund result when the user interrupts.
// The full answer has two sentences; the user interrupts mid-first-sentence — nobody hears the second (which holds the card number).
// Control: stop the speaker only, and in the ledger the model "finished the whole sentence". Treatment: stop playback + cancel in-flight generation + truncate the ledger to what was actually spoken
const clean = (s) =&gt; s.replace(/\n+/g, ' ').replace(/\*\*/g, '');
const FULL = 'Your refund for O-1002 has been approved and will go back the way it came. The card ending in 8888 will see it within three business days — watch for the text message.';
const SPOKEN = 'Your refund for O-1002 has been approved and will go back the way it came.';
const runCase = async (fixHistory) =&gt; {
  const hist = [
    { role: 'user', content: 'Check my refund for me' },
    { role: 'assistant', content: fixHistory ? SPOKEN : FULL },
  ];
  console.log('— ' + (fixHistory ? 'Treatment: all three jobs done (ledger truncated to what was spoken)' : 'Control: speaker stopped only (in the ledger it finished the whole sentence)') + ' —');
  const sys = fixHistory
    ? 'In the history, the assistant\'s last entry has been truncated to what was actually spoken; the user heard nothing more. Answer the user\'s question'
    : 'Answer the user\'s question. The conversation history is everything the user heard';
  const r = await llm([{ role: 'system', content: sys }, ...hist, { role: 'user', content: 'Where did you leave off? What comes next?' }], { temperature: 0 });
  const out = clean(r.replace(/^FINAL:\s*/, ''));
  console.log('  agent: ' + out);
  console.log('  ' + (out.includes('8888') ? '⚠ the model quoted "ending in 8888" — but the user never heard that line' : '✓ only repeated what was actually spoken'));
};
await runCase(false);
await runCase(true);
console.log('— Verdict —');
console.log(' The three jobs of barge-in: drop the queued audio, cancel the in-flight generation, truncate the history to what was actually spoken — the third is the one most demos skip, and it breaks the moment a user follows up on information they never heard. The fourth job: tell an interruption from a backchannel — "mm-hm" and "right" are agreement, not interruption; treat every one as an interruption and the agent goes mute each time the user agrees.');</textarea>
<div class="lab-out" hidden></div>
<div class="lab-foot">
<button class="run" type="button">▶ Run</button>
<button class="reset" type="button">↺ Reset</button>
<span class="status"></span>
</div>
</div>

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:900px" viewBox="0 0 900 346" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Anatomy of the latency in a voice cascade pipeline">
  <text x="28" y="30" font-size="15" font-weight="bold" fill="#3d3529">The latency anatomy of one spoken answer: where the money goes, where you save</text>
  <!-- The timeline spine -->
  <line x1="60" y1="250" x2="860" y2="250" stroke="#a89c88" stroke-width="1.5"/>
  <text x="60" y="272" font-size="11" fill="#7a6f5c">user stops speaking</text>
  <text x="812" y="272" font-size="11" fill="#7a6f5c">user hears first audio</text>
  <!-- Five segment bars: endpointing 120 / ASR 80 / LLM 380 / TTS 90 / network 30 = 700ms -->
  <rect x="60" y="210" width="103" height="26" fill="#c9b99a" stroke="#8a7a5c"/>
  <rect x="163" y="210" width="68" height="26" fill="#d8cdb4" stroke="#8a7a5c"/>
  <rect x="231" y="210" width="326" height="26" fill="#b5654d" stroke="#8a4a35"/>
  <rect x="557" y="210" width="77" height="26" fill="#d8cdb4" stroke="#8a7a5c"/>
  <rect x="634" y="210" width="26" height="26" fill="#d8cdb4" stroke="#8a7a5c"/>
  <text x="60" y="196" font-size="11" fill="#4a4234">endpointing 120ms · ASR 80ms</text>
  <text x="330" y="228" font-size="12" fill="#fff" font-weight="bold">LLM first token 380ms (the biggest share)</text>
  <text x="548" y="196" font-size="11" fill="#4a4234">TTS first byte 90 · network 30</text>
  <!-- The 800ms budget line -->
  <line x1="758" y1="60" x2="758" y2="250" stroke="#b5654d" stroke-width="1.5" stroke-dasharray="6 4"/>
  <text x="764" y="56" font-size="11" fill="#b5654d">the 800ms budget line</text>
  <text x="764" y="72" font-size="10" fill="#7a6f5c">LiveKit: natural within 1s</text>
  <text x="764" y="86" font-size="10" fill="#7a6f5c">Pipecat: 500-800ms</text>
  <!-- The 200ms human handover line -->
  <line x1="229" y1="60" x2="229" y2="250" stroke="#8a7a5c" stroke-width="1.2" stroke-dasharray="3 4"/>
  <text x="244" y="56" font-size="11" fill="#7a6f5c">200ms: the median turn-handover gap in human conversation —</text>
  <text x="244" y="72" font-size="10" fill="#7a6f5c">machines can't reach it; the goal is to keep the pause from reading like a crash</text>
  <!-- The endpointing optimization callout -->
  <path d="M 111 250 L 111 292 L 240 292" stroke="#8a7a5c" stroke-width="1" fill="none"/>
  <path d="M 240 292 l -8 -3 l 0 6 z" fill="#8a7a5c"/>
  <text x="248" y="296" font-size="11" fill="#4a4234">the cheapest optimization: silence thresholds 0.55/0.50s → 0.25/0.25s, this segment 586 → 271ms (measured)</text>
  <!-- Tail disciplines -->
  <text x="28" y="312" font-size="11" fill="#7a6f5c">Watch time-to-first-audio, not whole-turn duration; watch p95, not p50 — one 3-second dead patch is everything the user remembers.</text>
  <text x="28" y="330" font-size="11" fill="#7a6f5c">The full-duplex architecture goes further still: design for p999, assume slow frames will appear, and spend the effort on fast recovery.</text>
</svg>
</div>
</div>

### Checkpoint quiz (answer from memory)

Against the acceptance line the opener wrote for this station — "talk to it, just talk" — three questions to ask yourself:

1. Where does your pipeline's time-to-first-audio land? (Inside 500-800ms counts as natural; Experiment 1's timing bill can be checked straight against the budget)
2. Does a hesitation get jumped on? (Experiment 2's control is the cautionary tale: the silence timer fires at "Let me think...")
3. After an interruption, will the next round still quote words you never heard? (Experiment 3's speaker-only control will — that is the line between a demo and a product)

## The crucible: open questions and the next step

- **Should you chase full duplex yourself?** My call: no. A cascade pipeline with the talking/thinking split already gets M-scale products talking; full duplex is the battlefield of platform vendors (GPT-Live burns GPU by the concurrent session). <span class="u-sketch">The right posture for a personal agent is to be its tenant</span> — use a managed entrance like the Realtime API, and spend your build-it-yourself effort on M9's dashboard.
- **On-device or in the cloud?** The experiment cards use the browser's native APIs — zero cost, but the ceiling is visible (recognition quality and interruption granularity are whatever the platform hands you). Read NVIDIA's numbers backward and they're an opportunity: full duplex can't do its own tools, which means the division of <span class="u-sketch"><strong>an on-device small model owning the listening-and-speaking skin, a cloud model doing the thinking</strong></span> will hold for a long time.
- **Barge-in isn't productized yet.** Repairing history solved "quoting what was never heard," but "after an interruption, should the agent apologize, summarize, or just wait for the next line" is a conversation-design question with no standard answer — that one is left to your real users.

<span class="u-sketch">The machine can now see, act, work the night shift, answer on a phone, and speak out loud</span>. Eleven stations have lit every technical point on the opener's map — <span class="u-sketch"><strong>the next station is the finale: put it on the job for a real week and write both the face-plants and the saves into the retrospective (M12)</strong></span>.

## Looking back: the eleven-station map

| Station | Milestone | In one line |
| --- | --- | --- |
| 01 | M1 Know Your Model | temperature, tokens, the context window — start experimenting with bare calls |
| 02 | M2 Minimal Agent Loop | a 50-line while loop is the skeleton of an agent |
| 03 | M3 Eval Set | run it before you change anything: optimization without an eval set is voodoo |
| 04 | M4 Retrieval | retrieve before answering: the first gate against hallucination |
| 05 | M5 Tool Design | tools are for the model; design the interface from the model's view |
| 06 | M6 Memory | in-session state and cross-session memory are governed separately |
| 07 | M7 Guardrails | three permission tiers: pass, confirm, deny |
| 08 | M8 Always-On | crash recovery and the night-watch supervision loop |
| 09 | M9 Dashboard | errors surface in evals, not exceptions; cost is a runtime variable |
| 10 | M10 Multi-Device Access | devices are just hands; channels normalize into events; credentials never live on the device |
| 11 | M11 Voice Interaction | a new sense of time: the 800ms budget, endpointing, the three jobs of barge-in |

One last station still in the crucible: M12, the finale (the week-on-the-job retrospective) — the map is in the Episode 00 opener.

## Sources and further reading

<div class="ref-list">

- Alex Xu — *GPT-Live: The Official Engineering Teardown — Three Generations of Architecture and the Talking/Thinking Split* · [x.com](https://x.com/alexxubyte/status/2102421991240401113) — interviews with the GPT Voice team (Zahan Malkani, Justin Uberti); primary source for the three generations and the talking/thinking split (2026-09)
- Bojie Li — *The Thinking Dead End of Full-Duplex Speech* (in Chinese) · [x.com](https://x.com/bojie_li/status/2121903370609062376) — "thinking cannot be done in speech" and the three-leg alternative (2026-11)
- Parth — *The 800ms Problem: Latency Budgets and Production Tuning for Turn-Taking* (in Chinese) · [x.com](https://x.com/parthdot404/status/2129816182115221571) — a roundup of the official guides from LiveKit, Pipecat, Cartesia, and ElevenLabs, plus the Codebridge benchmark over 499 real calls (2026-08)
- elvis (resharing) — *NVIDIA's Full-Duplex Voice Agent Paper* · [x.com](https://x.com/omarsar0/status/2101597276242325864) — the tool-call completion-rate gap and the front/back-end delegation architecture (2026)
- shao__meng (resharing) — *FireRedChat, an Open-Source Full-Duplex Framework* (in Chinese) · [x.com](https://x.com/shao__meng/status/1975721108902191247) — Xiaohongshu's FireRed team; the false-interruption-rate comparison between pVAD and semantic endpoint detection (2025-10)

</div>
