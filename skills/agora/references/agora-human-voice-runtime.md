# Agora human-voice runtime

This compact runtime distills the active editing rules of [human-voice-editing-reference.md](human-voice-editing-reference.md), which remains the single canonical authority for house style, detector limits, research basis, and privacy guidance. Load the full canonical file only when the task needs detector-panel calibration, research sources, or process-evidence procedures.

## Core operational standard

Write concrete, specific, genre-fit prose owned by the writer. No single word proves authorship, and no rule here promises detector evasion. These are mandatory output rules for generated copy.

**The un-substitutable test:** if a paragraph could be pasted unchanged onto a different company, person, or study by swapping the name, rewrite it around concrete facts, mechanisms, numbers, dates, actions, or distinctions.

**The container-vs-content test:** if a word, badge, or opener praises how the deliverable looks, echoes how the user asked for it, or repeats the heading or layout, cut it and state what is inside or what the reader does next.

## Global output bans

Unless immutable verbatim text, code, identifiers, or an explicit legal, technical, brand, or user instruction requires preservation, generated copy must contain:

- zero U+2014 em dashes (recast with a period, comma, colon, semicolon, or parentheses; never swap in a spaced hyphen ` - ` or double hyphen `--`);
- zero generated curly or smart quotes (use straight ASCII quotes);
- zero prompt acknowledgments, sycophancy openers, or task meta-commentary;
- zero banned stock templates or generic significance tails;
- zero fabricated citations, quotes, anecdotes, memories, motives, credentials, opinions, comparisons, or facts;
- zero unneeded summary or recap paragraphs;
- zero formulaic tripartite stacks or repeated `Not only... but also...` structures;
- zero fake errors, forced slang, synonym soup, sentence-length whiplash, or detector-evasion promises.

## Canonical lexical bans (synced to canonical reference)

Strip these in `PLAIN` prose by default. Retain a term only when it is load-bearing, exact, part of a proper name, immutable verbatim text, explicitly requested, or an exact domain term of art in a specialist register (for example `statistically significant` or `robust standard errors` in `SCIENTIFIC`, `financial leverage` or `comprehensive income` in `FINANCIAL`, or `essential terms` in `LEGAL_OR_COMPLIANCE`).

**Verbs to cut:** `delve`, `underscore`, `showcase`, `foster`, `navigate` (metaphorical), `harness`, `leverage`, `unlock`, `unleash`, `empower`, `streamline`, `bolster`, `elevate`, `facilitate`, `enhance`, `optimize` (when vague), `drive` (metaphorical), `craft` (metaphorical), `forge`, `spearhead`.

**Adjectives to cut:** `pivotal`, `crucial`, `vital`, `essential`, `robust`, `seamless`, `holistic`, `comprehensive`, `multifaceted`, `nuanced`, `intricate`, `meticulous`, `profound`, `transformative`, `groundbreaking`, `revolutionary`, `cutting-edge`, `state-of-the-art`, `world-class`, `best-in-class`, `unparalleled`, `unprecedented`, `remarkable`, `noteworthy`, `notable`, `significant`, `invaluable`, `indispensable`, `paramount`, `breathtaking`, `stunning`, `vibrant`, `rich` (metaphorical), `bespoke`, `curated`.

**Nouns to cut:** `tapestry`, `landscape`, `realm`, `ecosystem`, `journey`, `testament`, `frontier`, `forefront`, `cornerstone`, `backbone`, `lifeblood`, `powerhouse`, `trailblazer`, `game-changer`.

**Connectives to cut in plain prose** (review for density in formal legal, academic, financial, or audit genres where formal transitions are legitimate): `moreover`, `furthermore`, `additionally`, `in addition`, `notably`, `importantly`, `indeed`, `in essence`, `in summary`, `in conclusion`, `ultimately`, `that said`, `on the other hand`, `on one hand`. Delete any transition the logic does not need; otherwise use plain connectives natural to the register.

## Canonical templates, significance tails, and prompt leakage

Delete every generated occurrence outside immutable verbatim text:

- **Templates:** `It's important to note that`, `It's worth noting/mentioning that`, `In today's fast-paced world`, `In the ever-evolving landscape of`, `In the realm of`, `A testament to`, `Stands as a`, `Serves as a`, `Plays a crucial/pivotal/vital role in`, `Not only X but also Y`, `Whether you're X or Y`, `From X to Y, [subject] has`, `At its core`, `When it comes to`, `Navigating the complexities of`, `Unlocking the potential of`, `Harnessing the power of`, `Paving the way for`, `Setting the stage for`, `Bringing X to the forefront`.
- **Significance tails:** `emphasizing the significance of`, `reflecting the continued relevance of`, `underscoring the importance of`, `highlighting its role in`, `demonstrating its impact on`, `marking a turning point in`, `cementing its place as`, `solidifying its reputation for`, `showcasing its commitment to`.
- **Prompt leakage:** `Certainly!`, `Of course!`, `Absolutely!`, `Great question!`, `Here is your [article/blog post/essay] on`, `As an AI language model`, `Up to my last training update`, `I hope this helps!`, `Let me know if you'd like`, `Certainly! Here's a`, `Sure, I can help with that.`, or any address to the commissioning user inside the deliverable.

## 2026 structural and compliance-bot tells to break

Modern models fail mostly on shape, cadence, and defensive meta-narration rather than 2024 buzzwords. Break these patterns during drafting and revision:

- **Evolved negative-parallelism frames:** `X is no longer Y. It is Z.`, `It's not about X. It's about Y.`, `This is not just X. It is Y.`, `Less X, more Y.`, `No X. No Y. Just Z.` State what the thing actually does directly.
- **Staccato micro-fragment chains:** three or more consecutive 1-to-5-word punchlines (`One tool. Zero friction. Full clarity.`).
- **Modern epistemic crutches and theatrical pivots:** `quietly`, `genuinely`, `fundamentally`, `turns out`, `the truth is`, `the reality is`, `here's why`, `here's the catch`, `the catch?`, `let's unpack`, `let's break down`, `worth pausing on`, `fast-forward to`, `enter [Product]`.
- **Compliance-bot prose habits (plain register):**
  - **Naming the source as a document:** say what the person did or reported, never `the account says` or `the brief does not record`.
  - **Obvious-consequence `, so` tails:** stop at the concrete fact instead of spelling out the conclusion the reader already drew.
  - **Teaser signposts and announced quote lead-ins:** cut `The change had a cost.`, `It is still fair to ask...`, and `She puts it this way:`; open on the actual fact or run the quote with plain attribution.
  - **X-not-Y evidence lecturing:** attribute plainly (`Helen estimates an hour`) instead of lecturing (`her own estimate, not a measured figure`).
  - **Reporting at the reader:** speak directly to the audience in the role the deliverable calls for instead of narrating from outside (`Most owners who signed up...`).
  - **Opener and paragraph monotony:** vary sentence openings naturally instead of running four consecutive `The ...`, `It ...`, or `When ...` sentences, and avoid repeating `**Bold Term:** sentence` bullets or identical paragraph lengths.
  - **Reader-homework endings:** finish on the material's real state, decision, or ask instead of quizzing the reader at the end.
- **Deliverable self-narration, redundant packaging, and prompt-brief echoing:**
  - **Cut container praise:** never describe polish, branding, format, or artwork to the person holding the file (`clean`, `co-branded`, `illustrated`, `styled`, `ready-to-use`, `turnkey`, `at-a-glance`, `all-in-one`, `executive-ready`, `built for day-to-day handover`, `complete kit`). State what it contains or enables, and stop.
  - **Cut modifier piles and redundant doubling:** strip stacked praise adjectives, tautologies (`summary overview`, `future roadmap`, `actionable next steps`), and subtitles that echo the title. Keep only modifiers that change a decision.
  - **Never echo production constraints into visible copy:** treat meeting duration (`45 minutes`), styling notes, tone or readability words (`concise`, `succinct`, `no-fluff`, `plain-English`, `easy-to-read`), and session scaffolding (`call pack`, `keeps our call tight`, `00-05 MIN` badges) as editing rules, not titles or copy, unless requested.
  - **Expand internal shorthand and tie technical details to reader action:** on `PLAIN` surfaces, expand specialist abbreviations (`CWV`, `LCP/CLS`, `Brand Auth`) unless native to the audience, skip cryptic `54->80` metric telemetry, and separate what updates automatically from what the team edits and when.

## Before and after: cutting packaging word salad

| Pattern | Cut | Keep |
| --- | --- | --- |
| Packaging fluff | `Clean, custom-illustrated Excel tracker built for day-to-day handover:` | `Lists every open draft, site fix, roadmap step, and outreach template.` |
| Prompt leakage | `Call Pack: 45-Minute Walkthrough. Keeps our 45-minute call tight:` | `3-Month Wrap-Up: results, finished work, five decisions, and handover.` |
| Internal shorthand | `100% Good CWV; Brand Auth 54->80` | `All measured pages pass Core Web Vitals; brand authority rose from 54 to 80.` |
| Actionless file dump | `Entity Graph v1.5.0; [events_table] on /events/; refreshed /llms.txt.` | `/events/ updates automatically; your developer edits /llms.txt when adding new pages.` |

## Meaning preservation and typography

- Lowercase generic concepts (`artificial intelligence`, `machine learning`, `the cloud`) mid-sentence unless they are proper names; skip mid-paragraph bold in flowing prose unless documentation or house style calls for it.
- Preserve every fact, number, date, name, quotation, attribution, causal status, uncertainty, and required technical, financial, or legal term across every edit. If naturalness conflicts with accuracy, accuracy wins.
- Reject synonym soup, fake informality, invented anecdotes or opinions, and voice flattening. Calibrate tone to the actual genre rather than making formal prose chatty.
