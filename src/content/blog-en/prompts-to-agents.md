---
title: "From Prompts to Agents"
pubDate: 2026-11-18
tags: [AI, agents, prompt engineering]
summary: "As execution gets cheaper and cheaper, where does the human fit? Distilled from 23 hands-on AI practice notes: talk, design environments, direct. AI is a mirror — it reflects the ceiling of your own thinking."
seoDescription: "When execution gets cheap, where do humans fit? From talking to designing environments to directing: AI is a mirror that reflects your ceiling."
origin: 原创
figure: keyboard
cover: /covers/blog-prompts-to-agents.jpg
translatedFrom: /blog/prompts-to-agents/
---

In the early hours of December 5, 2023, I logged into ChatGPT for the first time and asked it to run a Dungeons & Dragons rogue alongside me. My verdict came in four words: the world had changed. (I wrote it up in "The Art of Prompting: Memories and Reflections at 3 A.M.") More than two years later, I've published twenty-odd notes on putting AI to work. On the surface they chase the buzzword of the month — prompt engineering, context engineering, agents. Underneath, every one of them has been answering the same question: as execution gets cheaper and cheaper, where does the human stand?

Looking back, that path has been one <mark>abdication</mark> after another. People stepped back from execution to intent, from commander to director, from the one writing the instructions to the one designing the environment. <span class="u-sketch"><strong>Every big step AI takes forward, people take a step back — and the ground that opens up is exactly the ground machines can't reach.</strong></span>

### Talking: the revolution's first technical job

At first, everyone treated prompts as incantations to memorize. I quickly found out otherwise. "Prompt writing shouldn't be about memorizing formulas; it's the ongoing work of <mark>calibrating your own intent</mark>." The scene is different every time — so are the actors and the lighting — so you have to keep asking yourself: What problem am I solving? What do I want the AI to become? What logic should it reason with?

The first layer of calibrating intent is saying things in plain language. Two of my text-to-image guides landed on the same core principle: <span class="u-sketch">describe the scene; don't list keywords</span>. A model's deep grasp of language means a narrative description almost always beats a pile of fragments. Want photorealism? Think like a photographer: camera position, lens, light, detail — call out each one. That isn't mysticism. It's carrying the professional instincts you already have in the physical world into language.

The second layer is honesty. In "The Art of Conversation," I took the Mom Test from the startup world — ask about behavior, not opinions, because the people who love you will lie to spare your feelings — and applied it to Large Language Models (LLMs): force the model to skip the flattery and hand over facts, behaviors, counterexamples, and limitations. Don't ask "Do you think this approach is good?" Ask "Give me three concrete counterexamples — scenarios where this approach could fail." The funny thing is, the models are getting the same marching orders. In Claude 4's system prompt, Anthropic repeatedly tells it not to suck up, not to open with "Great question!" or "Excellent idea!", and even to be candid about its own biases and limitations instead of projecting an aura of perfect objectivity. <span class="u-sketch">Humans and AI are demanding honesty from each other. The etiquette of this conversation runs both ways.</span>

The third layer is personality. In experiments with psychologically enhanced agents, AI seeded with different personalities behaved radically differently in the same scenario: <span class="hl-data">thinking-type (T) agents defected 90% of the time; feeling-type (F) agents, only 50%</span>. "Prompt engineering has leapt from the operational level to the cognitive level. We're no longer just telling the AI what to do — we're endowing it with the core personality it needs to get the job done." From "what should you do" to "who should you be": a single prompt can decide who it becomes.

Everything this stage taught me compresses into one sentence: <span class="u-sketch">to speak well is, at bottom, to make yourself clear</span>.

### From a single sentence to an entire environment: the flashlight becomes a campfire

Before long, the one-shot prompt stopped being enough. Prompt engineering is a flashlight: it lights up a single reactive spot. <mark>Context engineering</mark> is a campfire: you invite the AI to pull up a seat and cook a feast of ideas together. We stopped being the one asking the questions and became co-conspirators. <span class="u-sketch">Conversation is just the opening scene; thinking together is the main plot.</span>

The Manus team broke that campfire down into buildable details: keep the prompt prefix stable to maximize cache hits; treat the file system as an external memory palace, so information can be compressed and still recovered; keep rewriting the todo list to push the global goal back to the front of the model's attention, so it doesn't lose the thread. What struck me hardest was "keep the failures": log every failed attempt so the model truly learns to remember its scars. <span class="u-sketch">That isn't model engineering — that's education. An agent grows the same way a person does.</span>

And "The LLM Prompt Engineering Workflow" exposed the symmetry of this game: have the LLM generate a prompt, then have it play a strict prompt-engineering expert, tear the draft apart, offer three alternative versions, and finally stress-test everything with adversarial inputs. <span class="u-sketch">AI optimizing AI, while the human only sets standards and draws boundaries</span>. The object of design has grown from one sentence into an entire environment — and the person has retreated into the role of the environment's architect.

### The agent era: the director clocks in

The next move was to stop treating LLM, Retrieval-Augmented Generation (RAG), and agents as rival buzzwords and start seeing them as three actors on one stage ("The Theater of the Mind"). The LLM is a boundless river of language — a wildly gifted young actor who needs constraints. RAG is the ferryman on that river, scooping a cup of clear water out of verified text; that is what solves the trust crisis. The agent is the director at rehearsal, wiring retrieval, analysis, and orchestration into one continuous flow. In architecture-speak: thinking + knowledge + action = a complete intelligent system ("AI System Architecture"). These aren't competitors. They're three layers.

Once the roles were clear, so was ours. "What I actually need to feed it isn't knowledge. It's logic and process." My job shifted from manufacturing text to asking questions sharply. The four patterns of agentic workflows — planning, tool use, reflective iteration, multi-agent collaboration — are, stripped of the jargon, just how people work: break it down, do it, review it, collaborate. <span class="u-sketch">We taught the machine our way of working, then moved up a floor ourselves to write the spec.</span> Intent → spec → automated code. "Taste and verification replace implementation skill." "The spec is the only standard that matters." Karpathy put his finger on the era: "The hottest new programming language is English." Programming has become orchestration.

The scales of value tipped along with it. "The ability to ask questions is 100 times more precious than the ability to answer them." Designers stopped pulling all-nighters on revisions and moved from contractor to director: "when you stop asking 'how do I do this' and start asking 'why are we doing this at all.'"

### The sober view from the ground: the hard part isn't the model — it's people and process

But every boom deserves a bucket of cold water. <span class="hl-data">MMC interviewed 30-plus founders and 40-plus enterprise customers</span> and concluded: <span class="u-sketch">what actually limits agents is people and process</span>. The biggest obstacles aren't technical — they're workflow integration and the trust problem. Over-reliance (dumping everything on the AI without checking) and over-distrust (manually verifying every step) are equally fatal. The positioning is always "copilot, not replacement," and the best expectation management a product can offer is an AI that frankly tells you what it can't do.

McKinsey dissected 50 real agent deployments and drew equally unglamorous lessons: don't fall in love with dazzling demos. Put the agent on payroll like a new hire — train it, test it, iterate. Monitor the intermediate steps, not just the final output; even when the results look right, know where the variance comes from. And the line most worth taping above your desk: <span class="u-sketch">let humans make the judgment calls; let AI do the executing</span>. The rebirth of the Dia browser adds the business footnote: <span class="hl-data">cut 87% of the show-off features</span>, keep only chatting with the page. People don't want a better horse — they want to get there faster.

And here's the twist: once this layer clicks, you loop right back to context engineering. <span class="u-sketch">An organization's trust, expectations, and processes are themselves a context — one that has to be maintained with care.</span>

### The mirror: where the technology ends, character begins

By the end, every technical narrative in this journey collapses into a single metaphor. I used to treat AI as an amplifier, an efficiency tool — cracking the whip with instructions, getting output that was precise but soulless. Then I understood the terminal law: AI = <mark>a mirror</mark>. <span class="u-sketch">"The ceiling of your prompt is your own ceiling. What it reflects is the depth of your cognition, your feeling, and your thinking in that exact moment."</span>

The four-rung ladder for rebuilding it — compress, resonate, role, story — ends at the line "the strongest character is you." So the action advice changes flavor too. Stop "writing"; start "talking." Stop "building"; start "digging" — your sincerity is the best fuel AI will ever get. Stop imitating; start becoming. Late one night I reviewed my five prompting techniques and found a virtue buried under each one: giving the AI a character is empathy; structuring is a sense of order; modularizing is an antidote to anxiety; making intent explicit is honesty; iterating and reflecting is self-examination. <span class="u-sketch">The technique list was a character-building list all along.</span> "The end of writing prompts is understanding: of language, of thought, of yourself." "Writing prompts isn't teaching AI to become human. It's teaching humans to become themselves again."

### Back to the work in front of you

None of this is abstract; it starts small enough to do today. MMC's advice: think small. <span class="u-sketch">Start with the chores employees hate the most; free the people first, save the revolution for later.</span> Alex Finn's Claude Life is the habit version: build reflexive AI thinking — for every task you touch, ask "could AI make this better?" Manus is the mindset version: keep the failures, remember the scars, don't delete the detours.

The attitude comes down to two things. <span class="u-sketch">First, the division of labor: AI owns speed, humans own direction — you're selling the compounding returns of a system, not person-hours.</span> Second, ambition: once machines learn to think, "humans finally get the chance to stop working like machines."

A model's capabilities are rented; they depreciate with every version bump. <span class="u-sketch"><strong>Your intent, your taste, and your understanding of the problem are the only assets in this system that actually belong to you.</strong></span> The richer you are, the wider AI's world opens up. That's not a lyric — it's the final conclusion of two years of practice.

<div class="takeaway">From talking, to designing environments, to directing: every big step AI takes forward, the human takes one back — and the ground that opens up is ground machines can't reach. A model's capabilities are rented. Your intent and your taste are the only assets that are truly yours.</div>

---
