---
title: "Alchemy Road 0: The Map"
pubDate: 2026-12-10T09:00:00
figure: terrain
cover: /covers/blog-ai-road-00.jpg
tags: [alchemy road, AI engineering, LLM, agents]
summary: "After reading 53 articles on agent engineering, I decided to turn them into a road you can walk: from a single raw API call to an always-on Personal Agent. A theory map and a build blueprint in one, with the code running inside the post."
seoDescription: "53 articles on agents, compressed into one walkable road: 12 stations from raw API calls to an always-on Personal Agent. The map is also the blueprint."
translatedFrom: /blog/ai-road-00/
---

<!-- Opening -->

For the past two months I've been doing one thing: reading, closely and in one sweep, the 53 best articles I could find on agent engineering — from Karpathy dissecting the guts of GPT, to Anthropic on how to build effective agents, to Stanford testing across <span class="hl-data">5 commercial fine-tuning APIs and finding new knowledge generalizes to only 37%</span>. The day I finished, I condensed the skeletons of all 53 into one master map. And staring at it, I realized something: <strong>understanding a thing is not the same as being able to build it</strong>.

Those articles taught me a thousand judgments, and not one of them ever became an agent I had built with my own hands. The knowledge sat in my head; my hands were still empty.

So I set myself the next project: follow that map and build, from zero, a <mark>Personal Agent</mark> that does real work — with memory, tool use, guardrails, and scheduled tasks; reachable not just from my laptop but from my phone and a smart speaker, taking over a real slice of my daily workflow. Every step along the way becomes an installment of this series. This opening post covers three things: what the road looks like, what artifact waits at the end, and how to walk it with me.

## What This Is: A Map Plus a Blueprint

Most tutorials stop at the map — after the theory they hand you a "go read the official docs." This series nails the map and the blueprint together:

- **The theory map**: each station's knowledge skeleton is self-contained; you don't need to go read anything else. Plain language on where models come from, how to design an agent, how to validate it, how to ship it, and where the human fits.
- **The blueprint**: every station has a hands-on milestone you can replicate, with <span class="u-sketch"><strong>the code written right into the article, running in place</strong></span> — no environment to install, no IDE to open, no copy-pasting elsewhere. Plug in a model endpoint, hit "Run," and you see the model's real output.

Who this is for: engineers who can code, have used ChatGPT, and have never built an LLM application. <span class="u-sketch"><strong>Zero LLM engineering experience is the starting point, not the bar</strong></span>. The code is JavaScript-style pseudocode, but the core loop is barely a dozen lines — an engineer in any language can read it.

The series climbs through three phases, and at the end of each one you're holding an artifact that works right then and there:

- **Phase 1 · It runs** — you can call the model, you have a loop, you have evals, and you can change a variable without flinching;
- **Phase 2 · It works** — knowledge (RAG), tools, memory, and guardrails come online, and it starts doing real jobs for you;
- **Phase 3 · On duty** — always-on, reachable from every device, listening and speaking, observable, with costs under control: genuinely on shift for you every day.

<span class="u-sketch"><strong>This is not a demo project: the series ends with an agent you use yourself every day, plus the production discipline that keeps it alive</strong></span>.

## The Bar for Success: What You'll Hold When You Finish

Three things. Missing any one of them means you're not done:

<div class="takeaway">Theory: you can explain in plain words where models come from, how to design an agent, how to validate it, how to ship it, and where the human fits — and every sentence lands as an engineering decision.</div>

<div class="takeaway">Practice: you hold a Personal Agent you use every day — evaluated, guarded, logged, able to pick itself back up after a crash — and you understand why every line is there.</div>

<div class="takeaway">Room to grow: the finale audits a week on the job and how humans and machines divide the work; a bonus installment adds a full-stack build-vs-buy map — what to rent, what to build, and when to switch sides at each layer; and the "Crucible" at the end of every station hands you open questions and next actions.</div>

## The Final Form: What We're Building

Start from the end point. The artifact waiting at the end of the series is an always-on Personal Agent — running on your own machine, collecting mail, doing work, and writing output for you every day, reachable from your laptop, your phone, and a smart speaker. Here is every component it's made of:

<div style="margin:2rem 0">
<div class="fig-scroll">
<svg style="min-width:760px" viewBox="0 0 760 320" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Architecture of an always-on Personal Agent: an inbox → loop → tools → outbox pipeline, with memory, guardrails, and timers hanging off it, and the human writing instructions and corrections at the bottom">
  <rect width="760" height="320" fill="#faf9f6" rx="10" shape-rendering="geometricPrecision"/>
  <defs>
    <marker id="arr0" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="#78716c"/>
    </marker>
  </defs>
  <text x="380" y="46" text-anchor="middle" font-family="serif" font-size="20" fill="#44403c">Every component of an always-on Personal Agent</text>
  <g font-family="sans-serif">
    <!-- four nodes of the main pipeline -->
    <rect x="40.5" y="80.5" width="130" height="46" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="105" y="108" text-anchor="middle" font-size="15" fill="#44403c">inbox</text>
    <rect x="225.5" y="80.5" width="130" height="46" rx="8" fill="#f2e7d2" stroke="#c26d4f" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="290" y="108" text-anchor="middle" font-size="15" fill="#7e4630" font-weight="bold">loop</text>
    <rect x="410.5" y="80.5" width="130" height="46" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="475" y="108" text-anchor="middle" font-size="15" fill="#44403c">tools</text>
    <rect x="595.5" y="80.5" width="130" height="46" rx="8" fill="#ffffff" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="660" y="108" text-anchor="middle" font-size="15" fill="#44403c">outbox</text>
    <path d="M 171 103 L 224 103" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr0)"/>
    <path d="M 356 103 L 409 103" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr0)"/>
    <path d="M 541 103 L 594 103" fill="none" stroke="#78716c" stroke-width="1.2" marker-end="url(#arr0)"/>
    <!-- three attachments -->
    <rect x="30.5" y="190.5" width="150" height="44" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="105" y="212" text-anchor="middle" font-size="13.5" fill="#57534e">timers</text>
    <text x="105" y="228" text-anchor="middle" font-size="11" fill="#a8a29e">works while you're away</text>
    <rect x="215.5" y="190.5" width="150" height="44" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="290" y="212" text-anchor="middle" font-size="13.5" fill="#57534e">memory</text>
    <text x="290" y="228" text-anchor="middle" font-size="11" fill="#a8a29e">filesystem = 2nd brain</text>
    <rect x="400.5" y="190.5" width="150" height="44" rx="8" fill="#f5f5f4" stroke="#d6d3cd" stroke-width="1" shape-rendering="geometricPrecision"/>
    <text x="475" y="212" text-anchor="middle" font-size="13.5" fill="#57534e">guardrails</text>
    <text x="475" y="228" text-anchor="middle" font-size="11" fill="#a8a29e">red lines need approval</text>
    <path d="M 105 189 L 105 128" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="3 3" marker-end="url(#arr0)"/>
    <path d="M 290 189 L 290 128" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="3 3" marker-end="url(#arr0)"/>
    <path d="M 475 189 L 475 128" fill="none" stroke="#a8a29e" stroke-width="1" stroke-dasharray="3 3" marker-end="url(#arr0)"/>
    <!-- the human -->
    <text x="380" y="284" text-anchor="middle" font-size="12.5" fill="#78716c">The inbox is your only way in: write instructions and corrections daily, and it runs the rest on its own</text>
  </g>
</svg>
</div>
</div>

It looks like a lot of parts, but taken apart it's really <strong><mark>five components</mark></strong>, and each one maps to a station in the series:

| Component | What it can do | Which installment |
|---|---|---|
| loop | receive an event → the model reasons → act → deliver the result | M2 |
| tools | look up data, read and write files, run commands — a tool is just a function | M2 + M5 (the MCP protocol view) |
| memory | remember across sessions who you are, where your projects live, and the last correction you made | M6 (the filesystem as a second brain) |
| guardrails | red-line actions must pass approval, and the blast radius is contained | M7 (three tiers of permissions) |
| inbox · timers | scheduled wake-ups and queued events; works even when you're away | M8 (the two primitives of always-on) |

## Twelve Milestones: A Three-Phase Heat Curve

The whole road breaks into twelve milestones across three phases. The principle of heat control is <span class="u-sketch"><strong>every step leaves you with something that runs</strong></span> — real model output in your hands from the very first post, not one big reveal saved for the end.

### Phase 1 · It runs (M1-M3)

| Milestone | What you build | Acceptance |
|---|---|---|
| M1 | Raw calls: hit an LLM straight from the browser — three experiments plus a VRAM bill computed by hand | 4 checkpoint questions |
| M2 | A minimal agent loop: the core loop + a three-tool toolbox (real lookups of real-world data) + a circuit breaker | the loop completes a real multi-step task |
| M3 | An eval set: a 10-question regression suite + a method for iterating on prompts — run it before you change anything | evals pass before anything changes |

Phase artifact: a loop that runs on its own, and a ruler to measure it.

### Phase 2 · It works (M4-M7)

| Milestone | What you build | Acceptance |
|---|---|---|
| M4 | RAG: Q&A over your personal knowledge base — chunking, retrieval, reranking, cited sources | knowledge questions answered correctly, sources attached |
| M5 | Tools: function calling + structured output + the MCP protocol view | look up data, read and write files, run commands |
| M6 | Memory: the filesystem as a second brain — indexing, reading on demand, a weekly deep clean | it remembers across sessions |
| M7 | Guardrails: three tiers of permissions + deny rules + an approval queue + defense against injection + privacy boundaries | dangerous actions get stopped |

Phase artifact: an agent that does real work for you — knows your material, uses its tools, remembers what matters, and can't burn the house down.

### Phase 3 · On duty (M8-M12)

| Milestone | What you build | Acceptance |
|---|---|---|
| M8 | Always-on: inbox / timers + the full catalog of failure modes (retries, graceful degradation, idempotency, crash recovery) | finishes the job with nobody watching |
| M9 | Production: observability (logs, traces, token metering) + cost (model routing) + deployment shape (process supervision, backups, upgrades) | restarts after a crash, and the books balance |
| M10 | Multi-device access: a served API + messaging channels + push notifications + remote access and auth | you can command it from your phone |
| M11 | Voice: an ASR / TTS pipeline + streaming + full duplex + barge-in + hardware entry points like speakers | talk to it, just talk |
| M12 | Finale: a week-on-the-job retrospective + human-in-the-loop calibration + a spectrum of agent jobs + a roadmap for going deeper, with an appendix on auditing quoted sources (how to check a citation's chain) | the retrospective report |

Phase artifact: <strong>an agent you use yourself every day — not just from your laptop but from your phone and a speaker, and you can simply talk to it — plus the production discipline that keeps it alive</strong>.

## Chapters Are Milestones: The Four Movements of Every Post

Every post runs the same four sections, and that is also how to read it:

<div class="takeaway">The alchemy narrative: why this step is hard and what pitfalls I fell into — the parts tutorials never write.<br>The theory map: a self-contained minimum knowledge set, mostly in plain language.<br>The hands-on milestone: code that runs inside the article, plus checkpoint questions.<br>The Crucible: open questions and next actions.</div>

## What to Pack for the Road

- **A model endpoint you can call**: the free route is running <mark>Ollama</mark> locally (one command to install; the first post walks you through setup). The paid route is any OpenAI-compatible API (OpenRouter, DeepSeek, Qwen — any of them).
- **A browser**: every experiment runs inside the article page, and your configuration stays in your own browser — it never touches a third-party server.
- **A machine that stays on**: a Mac, a home NAS, or a cloud server all work — Phase 3 puts it on duty 7×24. A phone and a smart speaker (if you have them) earn their keep in the multi-device and voice posts; without them you can still follow along.
- **A note-taking habit**: every station's checkpoint is answered from memory — wherever you can't answer is exactly where the heat hasn't soaked in yet.

The next post is where the real work starts: no framework installed, an LLM called straight from the browser, and sampling parameters and the system prompt turned, by your own hands, from voodoo into production parameters.


## Sources and Further Reading

<div class="ref-list">

- TMLS — *Fine-tuning vs. RAG vs. Prompting* (2025) · [tmls.nyc](https://www.tmls.nyc/research/finetune-vs-rag-vs-prompt) — the secondary source for the "37% generalization on new knowledge" figure; the primary data is Stanford's FineTuneBench

</div>
