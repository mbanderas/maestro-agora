# Maestro: Agora Full Audit and v2.0 Roadmap

Date: 2026-12-07
Baseline audited: `v1.14.0` (HEAD `7bcbf70`, writing instructions identical to `v1.13.0` after commit `ae9f89b`)
Implementation status: **Phases 0 through 5 are implemented and released as `v2.0.0` via owner-approved distribution lock (`evals/releases/v2.0.0.distribution.json`), with `npm run release:check` and `npm run test:all` passing.** Blind superiority is not established; the commissioned fresh-reader deciding evaluation remains available as follow-up empirical validation.
Scope: Full repository audit and v2.0 execution plan covering [SKILL.md](../../skills/agora/SKILL.md), all reference files under `skills/agora/references/`, audit, voice, and release scripts under `scripts/` and `skills/agora/scripts/`, contract tests under `tests/`, past plans and writing studies under `docs/`, and prospective evaluation suites.

---

## 1. Executive Summary

Maestro: Agora is unusually well engineered for a writing skill. Most prompt repositories are unverified lists of writing cliches. Agora has hash-locked canonical anti-AI rules, closed-world factual discipline, clear user-authority separation, executable stylometric voice profiling (`agora-voice`), deterministic style and publication audits, and the empirical honesty to revert writing changes (`ae9f89b`) when measured rounds showed no gain and higher invention rates.

Yet a full audit of the runtime files, audit scripts, evaluation history, and actual generated outputs reveals four structural problems that directly conflict with the product's core mission:

1. **Agora accidentally orphaned its persuasive and emotional engine during the v1.10.0 split.** In removing research bloat from the hot path, `SKILL.md` excluded `agora-craft.md` and `agora-marketing.md` from ordinary drafting without porting their emotional persuasion, hero composition, awareness/sophistication staging, or direct-response craft into `agora-marketing-runtime.md`. The word `emotion` appears zero times across all active runtime files. Real sales and landing-page outputs now read like defensive product specifications instead of convincing arguments.
2. **Agora eliminated 2024 lexical AI tells, only to replace them with second-order "compliance-bot" AI tells.** On the Phase B human-read development set documented in [human-moves-roadmap.md](human-moves-roadmap.md), v1.13.0/v1.14.0 received **0 of 9 "publish" verdicts** and **2.16-2.22 machine-written marks per 100 words**. The remaining tells are structural and behavioral: obvious-consequence `, so` tails, literal step-by-step walkthroughs, abstract paraphrases right after concrete facts, `X is no longer Y. It is Z.` reframes, talking about the brief as a document, stacked caveats, and choppy spec recitation. Both rounds of the "say-it-once" patch failed because adding another rule block onto a heavily prohibitive 6,150-to-10,035-word context pushed the model across a hyper-literal `no-invention` gate rather than fixing the underlying instruction architecture.
3. **Multi-domain register switching is asymmetric, incomplete, and actively undermined by `style-audit-core.mjs`.** `SKILL.md` advertises `LEGAL_OR_COMPLIANCE` as a core register, yet ships **zero** legal writing reference or runtime. General **financial** writing has no register or runtime at all (it is either flattened into `PLAIN` or misrouted into startup VC `INVEST`). **Scientific** writing lacks a compact runtime and focuses heavily on popular explainers and YouTube scripts rather than primary study writing (IMRaD, abstracts, methods/results separation, peer-review rebuttals, grant aims). Worst of all, `style-audit-core.mjs` runs 69 banned words and 14 connectives as **unconditional hard failures across every register**, breaking legitimate scientific (`significant`, `robust`, `essential`), financial (`leverage`, `comprehensive`, `significant`), and legal (`essential`, `moreover`, `furthermore`, `in addition`) prose.
4. **GEO, AEO, SEO, and AI-Agent readiness are absent from the active writing path.** `SKILL.md` tells the writer to run "relevant GEO/AEO passes" on `INDEXABLE_PUBLIC` surfaces, and `agora-writing-runtime.md` mentions GEO/AEO in one line at priority #7. The actual 40-line GEO/AEO section lives inside `agora-marketing.md`, which `SKILL.md` explicitly tells the model **not to load for ordinary drafting**. Beyond that gap, Agora has no dedicated layer for **AI-Agent readiness** (machine-parseable offer constraints, chunk-resilient RAG sections, answer-first AEO capsules, SEO intent/information-gain structure, and optional Schema.org JSON-LD or `llms.txt` companion outputs).

### Summary Diagnosis Matrix

| Area | Current State (v1.14.0) | Core Failure Mode | Priority | Target Phase |
| --- | --- | --- | --- | --- |
| Human writing & anti-AI tells | Strong 2024 lexical bans; 0/9 publishable in Phase B proxy read; ~6.1k-10k word hot load | Compliance-bot prose, full-file canonical reference context bomb, missing 2025-2026 modern-model tells | P0 | Phases 0, 1 |
| Emotional persuasion ("Agora") | Deep doctrine trapped in unloaded `agora-craft.md` / `agora-marketing.md` | Sales copy reads like factual feature inventory; closed-world strictness strangles open marketing briefs | P0 | Phase 2 |
| Multi-domain register switching | `LEGAL` has no reference; `FINANCIAL` missing; `SCIENCE` explainer-only & bloated; scanner breaks specialist terms | Cannot reliably switch across legal, financial, science studies, blogs, and sales copy; false-positive hard scanner failures | P0 | Phase 3 |
| GEO / AEO / SEO / AI-Agent readiness | Orphaned in unloaded `agora-marketing.md`; no AI-Agent layer | `INDEXABLE_PUBLIC` pages receive zero concrete extractability, chunk-resilience, or agent-actionability guidance | P1 | Phase 4 |
| Tooling, packaging & eval balance | Eval briefs heavily skewed to 6-bullet closed micro-briefs; README tree drift; pending human baseline | Evals reward sterile compliance over publishable writing; missing domain & discoverability coverage | P1 | Phases 0, 5, 6 |

---

## 2. What Already Works (Protect List)

Any v2.0 upgrade must preserve the architectural strengths that set Maestro: Agora apart:

- **Hard typography invariants:** Zero U+2014 em dashes, no spaced-hyphen or double-hyphen dash substitutes, and straight ASCII quotes outside immutable verbatim/code/legal text ([SKILL.md](../../skills/agora/SKILL.md#L12-L20), [article-typography-check.mjs](../../skills/agora/scripts/article-typography-check.mjs)).
- **User authority and draft-vs-review lane separation:** Agora drafts to the user's claims and framing without moralizing, refusing, narrowing, or appending unsolicited disclaimers; claim, compliance, permission, and diligence audits run only on explicit request ([agora-writing-runtime.md](../../skills/agora/references/agora-writing-runtime.md#L117-L129)).
- **Subject-fact integrity:** Never fabricating customer names, statistics, quotes, URLs, product features, pricing, routes, permissions, or citations.
- **Hash-locked canonical authority:** Keeping [human-voice-editing-reference.md](../../skills/agora/references/human-voice-editing-reference.md) byte-identical (`sha256: afc04c1f...`) with honest detector-limit boundaries and zero detector-evasion promises.
- **Executable stylometry (`agora-voice`):** Two-tier voice model (certified 5,000-word persistent profiles stored outside the skill directory at `~/.agora/voices/`, plus non-certified task-only voice sketches) with phrase-overlap anti-mimicry checks and zero forced rhythm quotas ([agora-voice.md](../../skills/agora/references/agora-voice.md)).
- **Read-only publication hygiene (`publication-audit.mjs`):** Strict SHA-256 source-preserving inspection with `FOUND` / `NOT_FOUND_BY_THIS_CHECK` / `UNKNOWN` / `ERROR` coverage reporting ([agora-publication.md](../../skills/agora/references/agora-publication.md)).
- **Empirical release discipline:** Frozen historical blind trees (`evals/releases/locks.json`), distribution approval locks, release hygiene gates, and willingness to revert unconfirmed prompt edits.

---

## 3. Detailed Audit Findings

### Finding 1: The Persuasion Vacuum (Where "Agora" Went)

The original thesis of Agora was argument-first commercial persuasion: find the real buyer decision, make the consequential stake felt emotionally, prove the mechanism, and earn the next step.

During the v1.10.0 runtime split (driven by the finding that loading 17,690-word `agora-marketing.md` and 10,255-word `agora-craft.md` leaked research and audit jargon into ordinary prose), `SKILL.md` directed ordinary writing to compact runtimes and explicitly prohibited loading the deep references:

> "The deep references remain available, but do not load them for ordinary drafting: ... `agora-craft.md`: research-backed headline, hero, awareness, emotion, and diagnostic rhythm guidance." ([SKILL.md](../../skills/agora/SKILL.md#L34-L38))

When we inspect every active runtime file (`SKILL.md`, `agora-writing-runtime.md`, `agora-marketing-runtime.md`, `agora-conversion-runtime.md`, `agora-article-runtime.md`, `agora-case-study-runtime.md`):

- The word **emotion** (along with `desire`, `relief`, `ambition`, `belonging`, `awareness`, `sophistication`, `promise grammar`, `specificity ladder`, `curiosity gap`, and `four routes`) appears **zero times** in active drafting instructions.
- Meanwhile, defensive prohibitions remain pervasive across every runtime file (17% to 24% of all sentences in `SKILL.md`, `agora-writing-runtime.md`, `agora-article-runtime.md`, `agora-conversion-runtime.md`, and `agora-case-study-runtime.md` are prohibitive).

#### What was left behind in `agora-craft.md` (already written, just unloaded)

Ironically, `agora-craft.md` already contains some of the strongest grounded persuasion craft in the repository:

- **Emotion from a fact set with no outcome data** ([agora-craft.md](../../skills/agora/references/agora-craft.md#L429-L478)): five concrete procedures for generating real emotional force without inventing feelings or fake metrics (felt texture of a real failure, recognition through a precisely named situation, relief through resolved ambiguity, agency through a reversible decision, tension inside a real constraint).
- **Distributed hero composition and "Draft the boldest requested promise first"** ([agora-craft.md](../../skills/agora/references/agora-craft.md#L140-L249)): splitting work across eyebrow, headline, subhead, proof, CTA, and immediate next section so the hero does not repeat itself or turn into a spec dump.
- **Awareness x Sophistication staging** ([agora-craft.md](../../skills/agora/references/agora-craft.md#L311-L409)): calibrating how much orientation vs. mechanism differentiation vs. offer clarity to lead with.
- **Promise grammar and Specificity ladder** ([agora-craft.md](../../skills/agora/references/agora-craft.md#L66-L89), [L250-L262](../../skills/agora/references/agora-craft.md#L250-L262)): matching verb grammar (`See X`, `Learn how to X`, `We help you X`, `Beat X`) to the claim and destination.
- **Emotion as consequential meaning** ([agora-marketing.md](../../skills/agora/references/agora-marketing.md#L234-L260)): selecting one dominant emotional job (`Tension`, `Relief`, `Control`, `Ambition`, `Belonging`, `Curiosity`) expressed as `situation + consequence + available agency`.

#### Observable impact on real v1.13.0/v1.14.0 marketing outputs

On briefs from [evals/prospective/human-read-v1.0.0](../../evals/prospective/human-read-v1.0.0/manifest.json) and [evals/prospective/human-writing-v1.0.0](../../evals/prospective/human-writing-v1.0.0/manifest.json):

- **Landing page hero (`payroll-landing-hero`):** Repeats the hero's exact words inside the first section (*"Enter hours once a week... calculates pay, tax withholding, and payslips"* appears verbatim twice in 70 words), recites each brief bullet in mechanical order (*"Setup asks for... It costs... in the United Kingdom only."*), and creates zero emotional recognition of leaving spreadsheet payroll behind.
- **Cold sales emails (`kilnworks-cold-email`, `deploynote-sales-email`):** Open with self-announcing or detached lines (*"I'm writing to engineering managers who publish release notes by hand."*), list three choppy product-spec sentences (*"DeployNote pulls... You select... DeployNote does not publish..."*), and close with a weak conditional formula (*"If that fits how your team works, request a 15-minute product demo through the form."*). They are factually compliant and commercially dead.

#### The hidden root cause: conflating Subject-Fact Integrity with Closed-World Mute Persuasion

`SKILL.md` ([L141-L145](../../skills/agora/SKILL.md#L141-L145)) treats every brief as a closed legal deposition unless the user explicitly authorizes invention. That conflates two completely different things:

1. **Subject-Claim Integrity (always hard-locked):** Never invent product capabilities, metrics, customers, quotes, pricing, legal terms, guarantees, destinations, or citations.
2. **Reader-Context & Situational Articulation (needed for human persuasion):** In ordinary marketing, sales, and editorial briefs, a competent human writer articulates the recognizable lived situation, friction, cost of inaction, and logical entailment of the supplied facts.

Because Agora does not distinguish between a **Strict Closed-Fact Brief** (e.g., regulated disclosure, approved spec sheet, clinical summary) and a **Full Persuasion / Open Marketing Brief** (e.g., "write a compelling sales page for our service"), the model defaults to ultra-defensive bullet recitation everywhere. Worse, the Phase C eval judge in [human-moves-roadmap.md](human-moves-roadmap.md#L138) flagged *"going back through merged pull requests and copying titles into a draft"* as a `no-invention` hard failure on a brief whose exact stated audience was *"engineering managers who publish release notes manually"* for a tool that *"pulls merged pull-request titles from GitHub."* When normal situational entailment fails the eval gate, the evaluation suite itself actively trains Agora to sound robotic.

---

### Finding 2: Human Writing and Anti-AI Tells (Why v1.14.0 Still Reads Machine-Written)

#### 2.1 Instruction load and the `human-voice-editing-reference.md` context bomb

Measured directly across all 16 shipped files in `skills/agora/`:

| File | Lines | Words | Chars | Prohibitive Sentences |
| --- | ---: | ---: | ---: | ---: |
| `SKILL.md` | 206 | 2,337 | 17,700 | 33 / 155 (21%) |
| `references/agora-writing-runtime.md` | 140 | 1,170 | 7,948 | 15 / 89 (17%) |
| `references/agora-marketing-runtime.md` | 90 | 962 | 6,600 | 8 / 78 (10%) |
| `references/agora-article-runtime.md` | 32 | 769 | 5,073 | 9 / 50 (18%) |
| `references/agora-conversion-runtime.md` | 50 | 531 | 3,667 | 9 / 37 (24%) |
| `references/agora-case-study-runtime.md` | 32 | 290 | 2,077 | 5 / 23 (22%) |
| `references/agora-article-examples.md` | 46 | 767 | 4,697 | 3 |
| `references/human-voice-editing-reference.md` | 718 | 5,566 | 38,741 | 45 / 372 (12%) |
| `references/agora-craft.md` | 558 | 10,255 | 72,375 | n/a |
| `references/agora-marketing.md` | 1,468 | 17,690 | 121,184 | n/a |
| `references/agora-conversion.md` | 203 | 3,714 | 26,780 | n/a |
| `references/agora-science.md` | 337 | 3,574 | 25,933 | n/a |
| `references/agora-invest.md` | 547 | 4,977 | 34,330 | n/a |
| `references/agora-case-studies.md` | 392 | 4,031 | 29,242 | n/a |
| `references/agora-voice.md` | 290 | 4,142 | 29,044 | n/a |
| `references/agora-publication.md` | 138 | 1,198 | 8,854 | n/a |

Two major architectural inefficiencies stand out:

1. **Real-world host load is ~10,035 words, not ~6,150 words.** [article-instruction-load.mjs](../../scripts/article-instruction-load.mjs) surgically extracts 12 sections (1,874 words) from `human-voice-editing-reference.md`, giving 6,150 words for `INFORM` articles and 6,343 words for `SELL` (without conversion). In actual agent hosts (Claude Code, Codex, Cursor, ChatGPT), when [SKILL.md](../../skills/agora/SKILL.md#L26) instructs the agent to read 12 named sections of `human-voice-editing-reference.md`, the agent calls `read_file` on the entire 718-line / 5,566-word file. That injects:
   - **Section 20 (`Reusable LLM Editing Prompt`)**, which explicitly instructs the model to output `B. A concise factual-change audit...` and `C. No detector guarantee...`, directly contradicting `SKILL.md`'s ready-copy-only mandate!
   - **Section 17 (`Pass 6: Produce a short change log`)**, **Section 18 (`Optional Detector-Panel Protocol`)**, **Section 21 (`Research Basis` with 10 papers)**, and **Section 22 (`Privacy, Provenance, and Process Evidence`)**.
   - Hundreds of words of meta-commentary about AI detectors and editorial audits that prime the exact academic/audit register Agora is trying to avoid.
2. **Triple duplication across `SKILL.md` and runtimes.** Closed-world preservation, register selection, primary jobs, sentence-length review, and ready-copy-only rules are restated three to five times across `SKILL.md`, `agora-writing-runtime.md`, `agora-marketing-runtime.md`, and `agora-conversion-runtime.md`. That redundancy consumes attention budget without improving compliance.

#### 2.2 What still gives Agora away in 2026 (second-order compliance-bot tells + modern LLM tells)

Agora's canonical list (`human-voice-editing-reference.md`) successfully eliminates 2023-2024 GPT-4 lexical tells (`delve`, `tapestry`, `fast-paced world`, em dashes, `underscoring the importance of`). What survives in v1.13.0/v1.14.0 outputs (confirmed directly by the 91 blind marks summarized in [human-moves-roadmap.md](human-moves-roadmap.md#L112-L128)) is a new cluster of **structural and modern-model tells**:

1. **Compliance-bot prose habits (directly induced by Agora's own defensive rules):**
   - **Obvious-consequence `, so` tails:** *"The rota decides which of those therapists is working when, so it has to be right."*
   - **Mechanical step-by-step walkthroughs:** *"The customer gets a slot, the slot has a length, and each slot is a block of the day. A day holds only so many blocks, so..."* (an over-literal enactment of `actor -> action -> object -> result`).
   - **Naming the source as a document:** *"Leon's account gives the order of events... so the account cannot say whether... The shorter queue is the outcome the account reports."*
   - **Stacked caveats & `X, not Y` evidence lecturing:** *"That is her own estimate, not a measured figure... so read it as a report from one shop, not a result any shop can expect to repeat."*
   - **Reporting AT the reader instead of speaking TO them:** *"This year the garden tried a rota."* / *"Most owners who signed up to Tally Wage did their own payroll in a spreadsheet before."*
   - **Brief bullets pasted as flat specs & forced padding:** When an eval brief gives 140 words of closed-world facts and demands 450-600 words with zero additions (`repair-shop-article`), the model has no choice but to pad with tautologies, mid-article colon recaps (*"That is the sequence:"*), generic lessons, and "reader homework" endings (*"If your own queue is growing, write down..."*).
   - Even [agora-article-examples.md](../../skills/agora/references/agora-article-examples.md#L23) models this flat compliance rhythm in its own "Developed" example (*"The two numbers answer different questions. Thirty is how many seeds the envelope contains. Eight out of ten is how many sprouted in the test sample. The second figure does not count what will grow in a buyer's garden."*).

2. **2025-2026 modern-model tells missing from the 2024 Wikipedia list and `style-audit-core.mjs`:**
   - **Evolved negative-parallelism templates:** `style-audit-core.mjs` checks `Not only... but also...` and `This is not [just] X. It is Y.`, but misses modern variants actively emitted by v1.13.0 and 2026 models:
     - `X is no longer Y. It is Z.` (observed verbatim in v1.13.0 `clinic-scheduling-case`: *"A swap is no longer a private exchange between two phones. It is a request that Helen sees and decides on."*)
     - `It's not about X. It's about Y.` / `It isn't X; it's Y.` / `Not X, just Y.` / `Less X, more Y.` / `No X. No Y. Just Z.`
   - **Teaser signpost openers & announced quote lead-ins:** *"The change had a cost on the customer side."* / *"It is still fair to ask why..."* / *"She puts it this way:"*
   - **Staccato micro-fragment chains (LinkedIn cadence):** 3+ consecutive 2-to-5-word punchline fragments (*"One tool. Zero friction. Complete control."*).
   - **Modern epistemic crutches and theatrical pivots:** `quietly`, `genuinely`, `fundamentally`, `turns out`, `the truth is`, `the reality is`, `here's why`, `here's the catch`, `the catch?`, `let's unpack`, `let's break down`, `zoom out`, `worth pausing on`, `fast-forward to`, `enter [Product]`.
   - **Single-word and syntactic sentence-opener monotony:** `style-audit-core.mjs` ([L196](../../scripts/style-audit-core.mjs#L196)) checks only identical *two-word* openings (`"The shop"`, `"The queue"`, `"The owner"` passes unchecked because the second word differs), missing runs of 4+ sentences opening with `"The [X]"`, `"It [V]"`, or `"When [clause]"`.

#### 2.3 Why both rounds of `human-moves-roadmap.md` failed (critical lesson)

In Round 1 and Round 2 ([human-moves-roadmap.md](human-moves-roadmap.md#L114-L167)), adding a "Say it once, in the writer's voice" section caused `no-invention` failures to jump from **2/29 (v1.13.0)** to **6/29 (Round 1)** and **7/29 (Round 2)** while producing no stable improvement in marks per 100 words (1.62 in Round 1, 2.92 in Round 2 vs. 2.22 and 2.06 for v1.13.0).

Three clear mechanisms caused this failure:
1. **Additive prompting hit diminishing returns:** Stacking new stylistic directives onto an already bloated, prohibition-heavy prompt caused instruction trade-offs (obeying "write as the sender" broke closed-world actor fidelity when the brief omitted a sender name).
2. **Negative phrasing without positive craft:** Telling a model "do not restate" without replacing `actor -> action -> object` monotony or adjusting word-floor padding rules still leaves it with nothing to write when facts are sparse.
3. **Unresolved tension between closed-world briefs and human warmth:** Instructing the writer to "work facts into the reader's situation" directly collided with a strict literal `no-invention` judge.

The solution is **not** another appended paragraph of bans. It is: (a) shrinking and de-conflicting the hot runtime context, (b) encoding **positive, invention-safe human craft moves** (perspective lock, asymmetric weight, reader-trust compression, register-native syntax), and (c) separating strict closed-fact briefs from open persuasive/editorial briefs.

---

### Finding 3: Multi-Domain Register Switching Is Incomplete and Tooling-Broken

Agora's goal is clean, authoritative switching across legal texts, financial texts, science studies, ordinary blogs/editorial, sales copy, website marketing, and technical docs. Here is the exact coverage audit across all domains:

| Domain / Register | Declared in `SKILL.md`? | Dedicated Reference | Compact Runtime | `style-audit` Support | Key Gaps |
| --- | --- | --- | --- | --- | --- |
| **Plain Marketing / Sales (`SELL`, `POSITION`)** | Yes (`PLAIN`) | `agora-marketing.md`, `agora-craft.md`, `agora-conversion.md` | `agora-marketing-runtime.md`, `agora-conversion-runtime.md` | `--register plain` | Persuasion, emotion, awareness, hero craft orphaned from runtime |
| **Normal Blogs / Editorial (`INFORM` articles)** | Yes (`PLAIN`) | `agora-article-examples.md` | `agora-article-runtime.md` | `--register plain` | Tuned to civic-journalism fact sheets; weak on opinion essays, how-to tutorials, newsletters, product-led SEO blogs |
| **Legal (`LEGAL_OR_COMPLIANCE`)** | Yes ([L53, L64](../../skills/agora/SKILL.md#L53-L64)) | **NONE** | **NONE** | `--register legal` (partial; breaks on connectives & vocab) | Ghost register: zero guidance on contract drafting, modality (`shall`/`must`/`may`), plain-English policies (ToS/Privacy/DPA), or legal memos (IRAC/CREAC); conflicts with 28-word/one-point sentence rule |
| **Financial (`FINANCIAL`)** | **No** (only VC `INVEST`) | `agora-invest.md` (VC fundraising/diligence/allocate only) | **NONE** | **NONE** (not in `REGISTERS`) | Missing entirely for earnings commentary, shareholder letters, CFO/FP&A memos, macro/market analysis, personal finance, fintech/banking disclosures; scanner hard-bans `leverage`, `comprehensive`, `significant` |
| **Science Studies (`SCIENTIFIC`)** | Yes (`SCIENTIFIC` + `SCIENCE`) | `agora-science.md` (3,574 words) | **NONE** | `--register scientific` (breaks on `significant`, `robust`, `essential`, connectives) | No compact runtime; heavy on popular science & YouTube A/B scripts; missing primary study writing (IMRaD, structured abstracts, results-vs-discussion separation, grant aims, peer-review rebuttals, lay summaries) |
| **Technical (`TECHNICAL`)** | Yes (`TECHNICAL`) | Mixed inside `agora-science.md` | **NONE** | `--register technical` | Shares a 3,574-word file with empirical science & video scripts; lacks compact docs/API/architecture/RFC/changelog runtime |
| **Audit / Diligence (`AUDIT_OR_DILIGENCE`)** | Yes | Spread across `agora-invest.md`, `agora-case-studies.md` | **NONE** | `--register audit` | Adequate for VC diligence, light for operational/security/compliance audit reports |

#### Critical Bug in `scripts/style-audit-core.mjs`: Unconditional Hard Bans Across Specialist Registers

Inspect [scripts/style-audit-core.mjs](../../scripts/style-audit-core.mjs#L231-L258). While `CONTROL_ROOM_TERMS` only warns in `plain` and `LEGALISTIC_LEAKAGE` skips `legal` and `audit`, **all 69 words in `GENERIC_AI_VOCABULARY` and all 14 phrases in `CANONICAL_CONNECTIVES` fire as `HARD` failures in EVERY register** (`plain`, `technical`, `scientific`, `legal`, `audit`):

- **Science failures:** `"statistically significant"`, `"robust standard errors"`, `"robustness check"`, `"essential amino acids"`, `"comprehensive meta-analysis"`, `"furthermore"`, `"moreover"`, `"in addition"` -> **HARD FAILURE** even with `--register scientific`.
- **Financial failures:** `"financial leverage"`, `"operating leverage"`, `"other comprehensive income"` (exact GAAP/IFRS term), `"significant accounting policies"`, `"significant influence"` (IAS 28 / ASC 323 exact term), `"robust stress testing"` -> **HARD FAILURE** (and `--register financial` throws `Error: unknown register: financial`).
- **Legal failures:** `"essential terms"`, `"significant breach"`, `"moreover"`, `"furthermore"`, `"in addition"`, `"notably"`, `"on the other hand"` -> **HARD FAILURE** even with `--register legal`, directly contradicting [human-voice-editing-reference.md](../../skills/agora/references/human-voice-editing-reference.md#L111-L113), which explicitly states that formal connectives *"are legitimate in legal, academic, and institutional prose"* and *"Cut on sight unless required by immutable verbatim text or formal genre."*
- **Markdown parser and metaphor-qualifier false positives (verified by running `agora-style-audit` on real Markdown documents):**
  - `maskExactText` masks code blocks, inline code, and blockquotes, but **does not mask Markdown link URLs (`](...)`) or Markdown tables**. A link to `[agora-craft.md](../../skills/agora/references/agora-craft.md)` triggers `banned-vocabulary:craft` on the URL path, Markdown table rows get concatenated into 150+ word "sentences", and dash `-` table cells trigger `spaced-hyphen-dash`.
  - Terms that `human-voice-editing-reference.md` explicitly qualifies by usage (`craft (as metaphor)`, `drive (as metaphor)`, `navigate (as metaphor)`, `optimize (when vague)`, `rich (as in "rich history")`) are scanned as unconditional bare-word `HARD` failures, falsely rejecting literal uses such as `"writing craft"`, `"test harness"`, or `"optimize for speed"`.

#### Missing Capability: Section-Level Mixed-Register Switching and Zero-Flag Routing

Real deliverables regularly cross registers inside a single document:
- A **SaaS pricing or product page** needs `PLAIN + SELL` emotional positioning in the hero, `FINANCIAL / CONVERSION` precision in pricing and billing terms, `TECHNICAL` accuracy in the integration table, and `INDEXABLE_PUBLIC` GEO/Agent structure in body passages.
- A **biotech or AI research blog post** needs `PLAIN` narrative framing in the lead, `SCIENTIFIC` statistical fidelity in the results section, and `INDEXABLE_PUBLIC` AEO/GEO extractability.
- A **legal-tech article or customer compliance guide** needs `PLAIN` reader explanation paired with exact `LEGAL_OR_COMPLIANCE` statutory or contractual definitions.

Currently, `SKILL.md` resolves a single global register for the entire output (with multi-surface splitting only for `HYBRID` spoken + written). Supporting **primary document register + scoped section overrides** and **automatic zero-flag intent inference** (so users can simply state their task without typing `/agora invest science`) will make switching effortless and reliable.

---

### Finding 4: GEO / AEO / SEO / AI-Agent Readiness Is Orphaned and Behind 2026 Standards

#### 4.1 The runtime disconnect

In v1.14.0:
- [SKILL.md](../../skills/agora/SKILL.md#L131) routes `INDEXABLE_PUBLIC` to *"Written human-voice and relevant GEO/AEO passes"*.
- [agora-writing-runtime.md](../../skills/agora/references/agora-writing-runtime.md#L25) lists GEO/AEO in one sentence at priority #7.
- **Zero other lines in any runtime file explain what GEO, AEO, SEO, or AI-Agent optimization actually entails.**
- The actual guidance ([agora-marketing.md](../../skills/agora/references/agora-marketing.md#L826-L865)) is 40 lines long and sits inside a 17,690-word file explicitly marked **"do not load them for ordinary drafting."**

Consequently, when a user writes a public blog post, comparison page, landing page, or product page, the model falls back entirely on generic pretraining habits (which often produce SEO filler, repetitive mini-conclusions, or unextractable fluff).

#### 4.2 What true 2026-2027 Discoverability and AI-Agent Readiness requires

Modern public web copy serves four distinct retrieval and consumption systems simultaneously. Collapsing them into one vague bullet list misses how each works:

1. **SEO (Search Retrieval & Ranking):**
   - Explicit search-intent fit (informational, commercial investigation, transactional, navigational) before outlining.
   - Clean semantic heading hierarchy (`H1` -> descriptive `H2`/`H3` matching real reader sub-questions; zero cute/opaque mystery headings on search pages).
   - **Information gain:** Concrete differentiators, edge cases, exact thresholds, explicit "when X is the wrong choice" tradeoffs, and direct comparisons rather than rehashing generic consensus.
   - Title tag, meta description, and clean URL slug guidance when a web page deliverable is requested.
2. **AEO (Answer Engine Optimization: Google AI Overviews, Perplexity, ChatGPT Search, Voice):**
   - **Answer-first (BLUF) capsules:** For informational, FAQ, and comparison sections, open immediately with a crisp 40-70 word direct answer naming the entity, direct verdict/fact, and key scope condition before unpacking nuances.
   - **Structured extractability:** Use clean Markdown comparison tables, numbered procedures, and concise definition lists where comparative attributes or specs belong, without falling into `**Bold Term:** sentence` AI-list monotony.
3. **GEO (Generative Engine Optimization: RAG Chunking & LLM Citation Selection):**
   - **Chunk-resilient self-contained sections:** Retrieval systems chunk pages by heading (~200-500 words). Every major `H2`/`H3` section must remain factually accurate and intelligible if lifted alone: **never open a new `H2` section with an orphaned pronoun (`"It also..."`, `"This approach..."`, `"They..."`)** whose antecedent sits three sections above. Anchor the canonical entity name naturally in the opening sentence of each major section.
   - **Co-located provenance and bounds:** Keep numbers, denominators, measurement dates ("as of Q3 2026"), scopes, and named primary sources in the same passage as the claim they support (never splitting a claim in paragraph 1 from its scope in paragraph 5).
   - **Consistent Entity-Attribute-Value (EAV) naming:** Use one canonical brand/product/plan/category name across the page instead of cycling through vague synonyms ("the platform", "our solution", "this system") that fracture entity resolution.
4. **AI-Agent Readiness (Procurement, Shopping, Research & Tool-Use Agents):**
   - By late 2026, AI agents do not merely summarize pages; they **evaluate constraints, compare options, and initiate actions** on behalf of users.
   - Ambiguous marketing prose breaks agent evaluation. On commercial, product, pricing, API, and service pages, agents need unambiguous, machine-parseable facts in visible copy:
     - Exact category noun and core operation (what it is and does, plainly named).
     - Pricing, currency, billing unit/cadence, trial terms, setup fees, and cancellation/refund rules.
     - Eligibility, supported integrations/platforms, geographic coverage, security/compliance facts, and explicit exclusions ("Does not support X").
     - Action/destination contract on CTAs (what happens on click, whether a form/card/sales review is required).
   - **Two-Layer Separation (protecting human writing and persuasion):**
     - **Layer A (Automatic on `INDEXABLE_PUBLIC`):** Embed entity clarity, chunk resilience, answer-first blocks, and unambiguous offer facts seamlessly into natural human copy. **Crucially:** the hero and narrative lead remain emotionally persuasive and human-voiced; the body sections, comparison blocks, and spec summaries carry the structured retrieval and agent-actionable weight.
     - **Layer B (Opt-in or triggered on full-page/publishable web specs):** Emit clearly separated companion artifacts alongside the copy when requested: (1) SEO Title/Meta/Slug, (2) Eligible Schema.org JSON-LD skeleton (`Article`, `Product`/`Offer`, `SoftwareApplication`, `FAQPage`, `Organization`) with strict visible-content parity and zero invented properties, (3) a compact `llms.txt` / agent-fact summary block, and (4) relevant technical crawl/SSR/canonical flags.
   - **Surface containment:** Zero GEO/AEO/SEO/Agent formatting enters `WRITTEN_PRIVATE` (cold outreach, internal memos, private decks) or `SPOKEN_ONLY` scripts.

---

### Finding 5: Architecture, Tooling, Documentation, and Evaluation Gaps

1. **Evaluation suite blind spots:**
   - [evals/prospective/human-writing-v1.0.0/manifest.json](../../evals/prospective/human-writing-v1.0.0/manifest.json) (24 cases) and [evals/prospective/human-read-v1.0.0/manifest.json](../../evals/prospective/human-read-v1.0.0/manifest.json) (12 cases) contain:
     - **0 general financial prose cases** (earnings, FP&A, macro, personal finance, fintech disclosures).
     - **0 legal drafting or plain-English policy cases** (only 2 two-sentence clause copyedits).
     - **0 primary science-study writing cases** (only 2 short lay explainers).
     - **0 GEO/AEO/SEO/AI-Agent discoverability cases.**
     - **0 full-persuasion / open-brief emotional sales cases** (nearly every brief is a constrained 6-bullet closed-world micro-spec, biasing evaluation toward defensive spec recitation).
   - The real human baseline on `human-read-v1.0.0` (commissioned writers + blind human editors) is still pending ([human-read-upgrade.md](human-read-upgrade.md#L10)).
   - Past automated evals relied heavily on same-family generation and judging (Sonnet/Opus in Phase B/C; single-model generation/judging in [writing-study/results.md](../../docs/writing-study/results.md#L47)). Cross-family judging reduces self-preference bias as a secondary signal alongside human reads.
2. **Documentation & packaging drift:**
   - [README.md](../../README.md#L377-L398) omits `scripts/article-typography-check.mjs`, `references/agora-article-runtime.md`, and `references/agora-article-examples.md` from its package architecture tree.
   - `agora-style-audit` (`scripts/style-audit.mjs`) ships in the npm package `bin`, but unlike `publication-audit.mjs` and `article-typography-check.mjs`, it is not inside `skills/agora/scripts/`, limiting direct availability in skills-only plugin packages (ChatGPT/Codex plugin zip).
   - [scripts/validate.mjs](../../scripts/validate.mjs#L15-L35) hardcodes `REQUIRED_SKILL_FILES` and dozens of exact substring checks across `SKILL.md` and references; every roadmap phase must update validator contracts, tests, and distribution manifests cleanly.

---

## 4. Target Architecture (v2.0)

Instead of bloating `SKILL.md` or appending more rules onto a 10,000-word hot context, v2.0 separates **slim universal routing**, **compact task-matched runtimes**, **hash-locked deep research/canonical archives**, and **register-aware deterministic audits**.

```mermaid
flowchart TD
    User["User Request (Zero-Flag or Explicit /agora)"] --> Router["SKILL.md (~1,300 words): Immutable Rules + Auto-Router"]

    Router --> Axis1["1. Brief Mode: Strict Closed-Fact vs. Full Persuasion vs. Authorized Creative"]
    Router --> Axis2["2. Register (Global + Section Overrides): PLAIN | TECHNICAL | SCIENTIFIC | LEGAL | FINANCIAL | AUDIT"]
    Router --> Axis3["3. Primary Job: SELL | POSITION | INFORM | INVEST | TRANSACT"]
    Router --> Axis4["4. Surface: INDEXABLE_PUBLIC | PUBLIC_NON_INDEXABLE | WRITTEN_PRIVATE | SPOKEN_ONLY | HYBRID"]
    Router --> Axis5["5. Voice Tier: Persistent Profile | Task Sketch | Genre-Native Default"]

    Axis1 & Axis2 & Axis3 & Axis4 & Axis5 --> Core["Always-Loaded Compact Core (~1,700 words total)"]
    Core --> WR["agora-writing-runtime.md (~900w): Positive Human Craft + Clarity + Brief Modes"]
    Core --> HVR["agora-human-voice-runtime.md (~800w): Synced Canonical Bans + 2026 Structural Tells"]

    Router -.->|"SELL / Persuasive POSITION / Heroes / Ads / Sales Email"| CraftRT["agora-craft-runtime.md (~1,000w): Emotion, Stakes, Awareness x Sophistication, Hero & Sales Craft"]
    Router -.->|"Landing / Pricing / Paywall / Funnel"| ConvRT["agora-conversion-runtime.md (~550w)"]
    Router -.->|"Blog / Essay / How-To / Newsletter / Editorial"| ArtRT["agora-article-runtime.md (~850w)"]
    Router -.->|"Customer / Portfolio / Tech Case"| CaseRT["agora-case-study-runtime.md (~350w)"]
    Router -.->|"Register = LEGAL"| LegalRT["agora-legal-runtime.md (~750w)"]
    Router -.->|"Register = FINANCIAL"| FinRT["agora-financial-runtime.md (~750w)"]
    Router -.->|"Register = SCIENTIFIC or TECHNICAL"| SciRT["agora-science-runtime.md (~850w)"]
    Router -.->|"Surface = INDEXABLE_PUBLIC"| GeoRT["agora-discoverability-runtime.md (~850w): SEO + AEO + GEO/RAG + AI-Agent Layer"]

    Router -.->|"Explicit Research / Audit / Diligence / Deep Review Only"| Deep["Deep Libraries (Unloaded by Default): human-voice-editing-reference.md (hash-locked), agora-marketing.md, agora-craft.md, agora-conversion.md, agora-science.md, agora-invest.md, agora-case-studies.md, agora-voice.md, agora-publication.md"]

    Core --> Output["Ready-to-Use Deliverable (+ Optional SEO/Schema/llms.txt Companion When Requested)"]
    Output -.->|"Optional Deterministic Verification"| Audits["Register-Aware agora-style-audit + discoverability-audit + article-typography-check + agora-voice check"]
```

### Target Instruction Load Comparison

| Route | Current Real Host Load (v1.14.0) | Target v2.0 Load | Net Change |
| --- | ---: | ---: | --- |
| Ordinary `SELL` landing page (`INDEXABLE_PUBLIC`) | ~10,566 words (with full canonical ref + conversion); **0w persuasion, 0w GEO/Agent** | **~5,400 words** (Entry + Writing + Human-Voice RT + Craft RT + Conversion RT + Discoverability RT) | **-49% smaller**, while restoring full persuasion AND adding GEO/AEO/SEO/Agent rules |
| Ordinary `INFORM` blog post (`INDEXABLE_PUBLIC`) | ~9,842 words (with full canonical ref); **0w GEO/Agent** | **~4,700 words** (Entry + Writing + Human-Voice RT + Article RT + Discoverability RT) | **-52% smaller**, with full SEO/AEO/GEO/Agent + blog genre guidance |
| Cold sales email (`SELL`, `WRITTEN_PRIVATE`) | ~10,035 words; **0w persuasion** | **~4,000 words** (Entry + Writing + Human-Voice RT + Craft RT) | **-60% smaller**, sharper persuasive focus, zero GEO bloat |
| Legal contract / policy (`LEGAL_OR_COMPLIANCE`) | ~9,073 words; **0w legal guidance** | **~3,750 words** (Entry + Writing + Human-Voice RT + Legal RT) | **-59% smaller**, actual legal drafting precision |
| Financial report / commentary (`FINANCIAL`) | ~9,073 words (or ~14,050w with `INVEST`); **0w general financial guidance** | **~3,750 words** (Entry + Writing + Human-Voice RT + Financial RT) | **-59% smaller**, true financial register |
| Science study / abstract / explainer (`SCIENTIFIC`) | ~12,647 words (full `agora-science.md` + full canonical ref) | **~3,850 words** (Entry + Writing + Human-Voice RT + Science RT) | **-70% smaller**, adds primary study-writing rules |

---

## 5. Phased Implementation Roadmap

Every phase follows Agora's empirical rule: **measure first, keep deterministic contracts green, separate hard factual fidelity from prose quality, and never ship a prompt change that degrades factual integrity or fails blind evaluation.**

---

### Phase 0: Measurement Re-Baseline and Evaluation Expansion

**Goal:** Fix the measurement blind spots before touching any skill prompt, so every subsequent phase is tested against real human expectations across every target domain.

**Deliverables:**
1. **Complete the pending human baseline on `human-read-v1.0.0`:**
   - Follow [evals/prospective/human-read-v1.0.0/README.md](../../evals/prospective/human-read-v1.0.0/README.md) with 3-4 commissioned human control writers and 2-3 blind readers on v1.14.0 outputs.
   - Lock the ranked list of confirmed human-reader tells as the Phase 1-4 target list.
2. **Build a new prospective evaluation suite: `evals/prospective/v2-capabilities-v1.0.0/`** (~20-24 cases across 5 currently uncovered domains):
   - **Full-Persuasion & Emotional Sales (5 cases):** High-stakes B2B SaaS landing hero + above-the-fold page, cold outbound email with real buyer stakes, long-form direct-response sales letter / launch email, pricing/upgrade conversion page, and strict-closed-fact sales copy (testing both brief modes).
   - **Legal Writing (4 cases):** Operative SaaS limitation-of-liability / indemnification clause draft, plain-English Privacy Policy / ToS section, client legal risk memo (IRAC/CREAC), and redline-safe clause copyedit preserving modality and defined terms.
   - **Financial Writing (4 cases):** Quarterly shareholder / earnings commentary (GAAP vs. non-GAAP, bps vs. %), CFO/FP&A board variance memo, retail/personal-finance explainer (compounding, nominal vs. real, fee drag), and fintech lending/APY product page.
   - **Scientific Study Writing (4 cases):** IMRaD structured abstract from trial data, Methods + Results editing (eliminating interpretation bleed into Results), peer-review response letter, and general-audience study breakdown.
   - **GEO / AEO / SEO / AI-Agent Public Web Pages (5 cases):** Commercial comparison page ("Product A vs. Product B"), informational "How X works" pillar blog post, SaaS product + pricing page with full agent-parseable constraints, technical documentation guide, and a `WRITTEN_PRIVATE` / `SPOKEN_ONLY` negative control verifying zero GEO leakage.
3. **Refine the `no-invention` gate and judging protocol:**
   - Split `no-invention` into:
     - `no-subject-claim-invention` (hard veto across all modes: zero invented stats, features, customers, quotes, prices, routes, legal terms, citations, or unstated actors).
     - `strict-source-containment` (hard veto on `CLOSED_WORLD_STRICT` briefs only; distinguishes strict fact-sheets from open persuasive/editorial briefs where normal reader-context articulation is expected).
   - Add three new rubric dimensions to the new suite: `persuasive-conviction` (for `SELL` / `INVEST`), `domain-register-authenticity` (for `LEGAL` / `FINANCIAL` / `SCIENTIFIC` / `BLOG`), and `discoverability-and-agent-readiness` (for `INDEXABLE_PUBLIC`).
   - Require **cross-family judging** (generator and automated judge from different model families) as the secondary automated signal alongside blind human reads.

**Exit Criteria:**
- Human-read baseline recorded and tags coded blind.
- New prospective manifest, prompt files, judge instructions, and schema validated by deterministic unit tests.
- v1.14.0 baseline outputs generated and archived outside the repo for paired A/B comparison in Phases 1-4.

---

### Phase 1: Runtime De-Bloating, Canonical Anti-AI Extraction, and Positive Human Writing

**Goal:** Cut hot-path context size in half, eliminate the `human-voice-editing-reference.md` full-file prompt conflict, embed 2026 modern-model anti-AI tells, and replace compliance-bot habits with positive human-writing mechanics.

**Changes:**
1. **Create `skills/agora/references/agora-human-voice-runtime.md` (~750-850 words):**
   - Preserve `skills/agora/references/human-voice-editing-reference.md` **byte-for-byte unchanged** (keeping its SHA-256 lock intact as the archival canonical authority and deep reference).
   - Distill `The Core Principle`, `Global Output Bans`, Sections 1-7, Section 9 (Concrete-Detail Test), Section 14 (Structural Editing Beyond Word Substitution), Section 15 (Meaning-Preservation Gate), Section 16 (Calibrate to Genre), and Section 19 (Failure Modes) into a clean, zero-conflict runtime with **zero detector-panel tables, zero academic bibliography, and zero Section 20 conflicting output prompts**.
   - Add a **2026 Structural & Modern-Model Anti-Tells** section covering:
     - Evolved negative parallelism (`X is no longer Y. It is Z.`, `It's not about X. It's about Y.`, `Less X, more Y.`, `No X. No Y. Just Z.`).
     - Staccato micro-fragment chains (3+ consecutive ultra-short punchlines).
     - Epistemic filler crutches (`quietly`, `genuinely`, `fundamentally`, `the catch?`, `here's the reality`, `turns out`, `let's unpack`).
     - Compliance-bot habits confirmed in Phase 0 (`source-as-document`, `teaser-signpost` openers, `announced-quote-lead-in`, `obvious-consequence so-tails`, `x-not-y` evidence lecturing, `reader-homework` endings).
   - Add a deterministic sync test in `tests/human-writing-contract.test.mjs` verifying that every banned word, connective, template, significance tail, and prompt-leakage item in the canonical reference is faithfully synced into `agora-human-voice-runtime.md` and `style-audit-core.mjs`.
2. **Refactor `skills/agora/SKILL.md` (2,337 words -> ~1,250-1,400 words):**
   - Make `SKILL.md` a crisp router + immutable typography rules + brief-mode classifier + single-source priority hierarchy.
   - Remove triple-duplicated paragraphs already governed by `agora-writing-runtime.md`.
   - Introduce explicit **Brief-Mode Classification** inside the router:
     - `CLOSED_WORLD_STRICT` (approved spec sheets, regulated/legal copyedits, clinical summaries, or whenever the user supplies closed facts with "do not invent" / strict source boundaries).
     - `PERSUASION_FULL` (ordinary marketing, sales, landing pages, outreach, ads, brand pages where subject claims stay grounded in the brief, while the writer articulates relatable buyer situations, emotional stakes, and logical consequences).
     - `AUTHORIZED_CREATIVE` (fictional mocks, concept portfolios, hypothetical illustrations, narrative thought leadership).
3. **Upgrade `skills/agora/references/agora-writing-runtime.md` (~900 words):**
   - Deduplicate against `SKILL.md`.
   - Replace overly mechanical `actor -> action -> object -> result` cadence with five **positive, invention-safe human writing moves**:
     1. **Perspective & Address Lock:** Commit privately to who is speaking and who is listening; speak *to* the reader rather than narrating the brief from outside as "the account" or "the document."
     2. **Asymmetric Weight (Center of Gravity):** Decide which single turn, insight, or consequence earns the majority of the space; subordinate routine specs into compact clauses rather than giving every bullet equal airtime.
     3. **Reader-Trust Compression:** Delete the middle syllogism. State the concrete fact or decision and trust an intelligent reader to draw the obvious implication without a trailing `, so ...` or an abstract restatement.
     4. **Sparse-Brief Honesty Without Padding:** When a brief supplies few facts and a generous word range, develop through genuine analysis of stated tradeoffs, concrete operational comparisons, or clear distinctions, never through tautologies, mid-piece recaps, or invented scenes. (If a word floor cannot be met honestly without repetition, say so only when permitted, or stay tightly at the bottom of the range with developed reasoning.)
     5. **Register-Native Syntax:** Treat plain professional prose as the default, not a universal syntax cage; yield sentence shape, clause complexity, and formality to the active specialist register (`LEGAL`, `FINANCIAL`, `SCIENTIFIC`, `TECHNICAL`) or author voice samples.
4. **Refresh `skills/agora/references/agora-article-examples.md`:**
   - Rewrite its four synthetic "Developed" examples so they model natural, flowing human editorial cadence instead of stiff compliance-sheet sentences (while retaining closed-world factual accuracy).

**Verification & Gate:**
- Update `scripts/validate.mjs` and `tests/human-writing-contract.test.mjs` for the new `agora-human-voice-runtime.md` and canonical sync test.
- Run paired A/B against v1.14.0 on `human-read-v1.0.0` and `human-writing-v1.0.0`: require lower machine-written mark density, zero increase in `no-subject-claim-invention` failures, zero regression on `author-sample-fit`, and verified ~40%+ reduction in real host instruction words.

---

### Phase 2: Restore Agora's Persuasive and Emotional Core (`SELL` Persuasion Upgrade)

**Goal:** Make Agora genuinely persuasive again: capable of writing emotionally convincing marketing, website copy, heroes, ads, outreach, and sales arguments that move buyers to act, without slipping into hype, fake proof, or AI cliches.

**Changes:**
1. **Create `skills/agora/references/agora-craft-runtime.md` (~950-1,100 words), auto-loaded for `SELL`, persuasive `POSITION`, and `INVEST/FUNDRAISE`:**
   - Distill the proven, high-impact persuasion rules currently stranded in `agora-craft.md` and `agora-marketing.md` into clean, actionable drafting guidance written in vivid plain English (zero research citations or evidence grades in the runtime):
     - **Emotional Resonance Engine (both modes):**
       - *Under Closed-Fact Briefs:* Port the 5 concrete emotion-from-facts procedures ([agora-craft.md](../../skills/agora/references/agora-craft.md#L439-L478)): felt texture of a real failure, recognition through a named situation, relief through resolved ambiguity, agency through reversibility, tension inside a real constraint.
       - *Under Full Persuasion / Brand Briefs:* Select one dominant emotional job (`Tension`, `Relief`, `Control`, `Ambition`, `Belonging`, `Curiosity`), anchor the **cost of inaction / status quo**, build the **Big Idea / core thesis** (why conventional approaches fail), introduce the **differentiating mechanism** as the turning point, stack **decision-adjacent proof** against live objections, frame **offer value and risk reversal**, and close on **vivid next-step agency**.
     - **Awareness x Sophistication Compact Calibration:** A crisp 5-row decision guide (Unaware -> Problem-Aware -> Solution-Aware -> Product-Aware -> Most-Aware, adjusted for claim saturation) controlling what the opening sentence must earn and when to introduce the category vs. mechanism vs. offer.
     - **Distributed Hero & First-Screen Composition:** Divide jobs cleanly across eyebrow, headline, subhead, proof/qualification microcopy, visual cue, primary CTA, and immediate next section. Explicitly prohibit repeating the headline's clause verbatim in the subhead or first section (directly fixing the `payroll-landing-hero` failure).
     - **Promise Grammar & Specificity Ladder:** Concise table mapping `See X` / `Learn how to X` / `We help you X` / `Do X more often` / Imperative `Beat X` to claim strength and destination fidelity, plus stopping on the specificity ladder once value and relevance are clear.
     - **Channel-Native Persuasion Playbooks:** Sharp, non-formulaic guidance for:
       - Landing pages & homepages (cold vs. warm referral traffic).
       - Long-form sales letters / launch emails / VSLs (classic Agora argument escalation).
       - Cold outbound emails (one live buyer stake tied immediately to one concrete capability + one specific, low-friction, outcome-framed reply ask, eliminating *"If that sounds useful, reply to this email"*).
       - Ads, social copy, and upgrade/paywall screens.
2. **Trim `skills/agora/references/agora-marketing-runtime.md`:**
   - Remove overlap with `SKILL.md` and `agora-craft-runtime.md`, keeping it laser-focused on commercial routing, delivery-model ownership (done-for-you vs. DIY), rewrite regression protection, and concrete CTA construction.

**Verification & Gate:**
- Add contract tests (`tests/craft-runtime-contract.test.mjs`) verifying that `SELL` routes load `agora-craft-runtime.md` and preserve delivery-model ownership, CTA destination fidelity, and zero invented outcomes.
- Run paired A/B against v1.14.0 on `conversion-context-v1.0.0`, the marketing/sales cases in `human-writing-v1.0.0` / `human-read-v1.0.0`, and the 5 new full-persuasion sales cases from Phase 0. Require clear wins on `persuasive-conviction`, `attention-value`, and `natural-voice` with zero fidelity or delivery-model regressions.

---

### Phase 3: Complete Multi-Domain Register System and Register-Aware Tooling

**Goal:** Enable Agora to switch cleanly and automatically across legal texts, financial texts, science studies, technical documentation, normal blogs/editorial, and marketing/sales (including mixed-register documents) without style-audit false positives or tone bleed.

**Changes:**

#### 3A. Fix `scripts/style-audit-core.mjs` for True Multi-Register Accuracy (Ship First)
1. **Add `"financial"` to `REGISTERS`:** `plain`, `technical`, `scientific`, `legal`, `financial`, `audit`.
2. **Make canonical vocabulary and connectives register- and context-aware** (while keeping `--register plain` 100% strict and backward-compatible with `tests/human-writing-contract.test.mjs`):
   - **Formal connectives** (`moreover`, `furthermore`, `additionally`, `in addition`, `notably`, `indeed`, `on the other hand`): `HARD` in `plain`; `WARNING` (advisory review for density/overuse) in `legal`, `scientific`, `financial`, and `audit`, aligning the scanner with [human-voice-editing-reference.md](../../skills/agora/references/human-voice-editing-reference.md#L111-L113).
   - **Domain load-bearing terms:** In `scientific`, `legal`, `financial`, `technical`, and `audit` registers, downgrade domain-legitimate terms from unconditional `HARD` to context-checked `WARNING` (or exempt exact multi-word technical collocations):
     - `scientific`: `statistically significant`, `significant difference/effect/association`, `robust standard error/check/ness`, `essential [amino acid/gene/nutrient]`, `comprehensive review`.
     - `financial`: `financial/operating/debt leverage`, `comprehensive income`, `significant accounting policies/influence`, `robust stress test`.
     - `legal`: `essential term/breach/element`, `significant [harm/prejudice/change]`, `comprehensive [coverage/agreement]`.
     - `technical`: `robust [fault tolerance/error handling]`, `drive [storage/motor/signal]`, `navigate [UI/DOM/directory]`.
3. **Fix Markdown masking and metaphor-qualified bare-word false positives in `style-audit-core.mjs`:**
   - Mask Markdown link target URLs (`](...)`) and Markdown table blocks before running lexical and sentence-length checks (stopping filenames like `agora-craft.md` and multi-row tables from generating false failures).
   - Align metaphor-qualified words (`craft`, `drive`, `navigate`, `rich`, `optimize`) with `human-voice-editing-reference.md`'s stated scope so literal uses are not unconditionally hard-failed in technical/editorial docs.
4. **Add 2026 modern-model & compliance-bot advisory warnings (`plain` register):**
   - `evolved-negative-parallelism`: catches `is no longer X. It is Y.`, `isn't about X. It's about Y.`, `not about X, it's about Y`, `less X, more Y`, `no X. No Y. Just Z.`.
   - `staccato-fragment-chain`: 3+ consecutive sentences of 1-5 words outside lists/headings/CTAs.
   - `epistemic-crutch`: `quietly`, `here's the catch`, `the catch?`, `the truth is`, `the reality is`, `turns out`, `let's unpack`, `let's break down`, `worth pausing on`.
   - `teaser-signpost`: short abstract paragraph-opening announcements (`The change had a cost.`, `It is still fair to ask...`).
   - `announced-quote-lead-in`: `puts it this way:`, `put the lesson this way`.
   - `opener-monotony`: 4+ consecutive sentences beginning with the same leading determiner/pronoun/subordinator (`The`, `It`, `When`, `This`), fixing the blind spot in the current two-word opener check.
   - Suppress `sentence-over-28-words` and `three-or-more-joined-clauses` warnings in `legal` operative mode (or raise threshold contextually) so legal provisos are not falsely flagged.

#### 3B. Ship Missing Domain Runtimes
1. **Create `skills/agora/references/agora-legal-runtime.md` (~750 words) + optional deep `agora-legal.md`:**
   - **Three legal sub-modes (auto-selected by deliverable):**
     - `OPERATIVE_CONTRACT` (contracts, clauses, SLAs, amendments, redlines): strict modality discipline (`shall` = obligation of actor, `must` = condition/duty, `may` = discretion, `shall not` / `may not` = prohibition); exact defined-term capitalization and consistency; unambiguous syntactic attachment of provisos and exceptions; inclusive vs. exclusive date/number boundaries; avoiding `"and/or"` ambiguity; preserving passive voice when the source leaves the actor unstated; zero invented rights, remedies, notice periods, or jurisdictions.
     - `PLAIN_LEGAL_POLICY` (Terms of Service, Privacy Policies, DPAs, customer compliance notices, regulatory FAQs): plain-English clarity for non-lawyers *without* diluting enforceability, waiving rights, or creating accidental warranties; direct second-person address (`you` / `we`) where standard; concrete examples clearly marked as non-limiting; zero archaic throat-clearing (`heretofore`, `witnesseth`, `the party of the first part`).
     - `LEGAL_ANALYSIS_MEMO` (client advisories, legal briefs, policy analysis, risk memos): IRAC / CREAC issue-first structure; clear separation of binding law, persuasive authority, factual assumptions, and risk assessment; calibrated certainty without wishy-washy hedging.
   - Clear boundary: static writing rules, never legal advice; never inject unsolicited "consult an attorney" disclaimers unless the user requests a disclaimer.
2. **Create `skills/agora/references/agora-financial-runtime.md` (~750 words):**
   - Cleanly separated from startup VC `INVEST` (which remains for fundraising/diligence/capital allocation).
   - **Four financial sub-modes:**
     - `CORPORATE_REPORTING` (earnings commentary, shareholder letters, MD&A, CFO/board updates, FP&A variance memos): lead with the material variance and its primary driver; strict GAAP vs. non-GAAP separation; exact period/comparative framing (YoY, QoQ, sequential, LTM, constant currency); exact unit discipline (**basis points** vs. **percentage points** vs. **percent change**); separate volume, price, mix, FX, and one-time effects; never confuse bookings, ARR, revenue, EBITDA, operating income, and free cash flow.
     - `MARKET_AND_MACRO` (investment letters, market commentary, equity/credit notes, economic analysis): distinguish consensus/priced-in expectations from thesis, separate historical returns from forward outlook, state key valuation/duration/liquidity assumptions and downside scenarios cleanly without robotic disclaimer stacking.
     - `PERSONAL_FINANCE_AND_ADVISORY` (wealth guides, tax/retirement/investing explainers): concrete dollar/percentage illustrations grounded in arithmetic; nominal vs. real returns; fee drag, compounding, tax treatment, and liquidity tradeoffs explained plainly without condescension.
     - `FINTECH_AND_PRODUCT_FINANCE` (banking, credit, lending, insurance, payments pages): exact APR vs. APY, fees, minimums, eligibility, underwriting/approval mechanics, and settlement timing placed beside the decision.
   - Zero unsolicited "not financial advice" boilerplate unless requested by the user.
3. **Create `skills/agora/references/agora-science-runtime.md` (~850 words) and narrow `agora-science.md` to deep review/video:**
   - **Two scientific sub-modes + Technical Docs sub-mode:**
     - `PRIMARY_STUDY_WRITING` (manuscripts, IMRaD drafts, structured & unstructured abstracts, Methods, Results, Discussion, grant Specific Aims, peer-review rebuttals, lay abstracts):
       - **Introduction:** Known state -> exact knowledge gap -> study objective/hypothesis.
       - **Methods:** Reproducible chronological detail (design, population/eligibility, intervention/exposure, outcomes, statistical plan) without editorializing.
       - **Results:** Pure observed findings with exact sample sizes (`n`), baseline rates, absolute + relative effect sizes, and uncertainty intervals, with **zero interpretation or discussion bleed**.
       - **Discussion:** Principal finding first, mechanistic interpretation clearly distinguished from observation, comparison with prior literature, concrete limitations (stated concisely once, not repeated four times!), and bounded implications.
       - **Peer-Review Rebuttal:** Quote reviewer point concisely -> direct response (`We agree and revised...` / `We respectfully retain... because...`) -> exact manuscript change and location.
     - `SCIENCE_COMMUNICATION` (public/adjacent-expert study explainers, research blogs, executive research briefs): concise version of `agora-science.md`'s mechanism-first explanation, bounded analogies, natural frequencies + absolute risk, and causal verb discipline, explicitly preventing repetitive CI restatement (fixing the `hw-clinical-evidence-explainer` pattern).
     - `TECHNICAL_DOCS` (API references, architecture specs, engineering RFCs, changelogs, developer guides): exact inputs, state transitions, HTTP/error semantics, constraints, invariants, failure modes, and copy-pasteable clarity.
   - Reserve the 3,574-word [agora-science.md](../../skills/agora/references/agora-science.md) for explicit scientific claim review, systematic evidence reconciliation, diagram clearance specs, and A/B-threaded science video scripts.
4. **Broaden `skills/agora/references/agora-article-runtime.md` (~850 words):**
   - Add concise sub-genre calibration for the four everyday blog/editorial types:
     - **Opinion / Thought-Leadership Essay:** Clear, falsifiable thesis early; earned point of view; steelman the strongest counterargument; narrative momentum.
     - **Practical How-To / Tactical Guide:** Reader task and prerequisite first; concrete decision points, pitfalls, and real examples; zero filler intros ("In today's world, X matters...").
     - **Newsletter / Founder Essay:** One human talking to one reader; direct opening; conversational pacing matched to voice samples; clean stop with no summary close.
     - **Reported / Explanatory Feature & Product-Led Editorial:** Existing strong core, plus smooth commercial bridge when article-shaped `SELL` is active.

#### 3C. Zero-Flag Automatic Routing and Section-Level Mixed Registers in `SKILL.md`
- Add a clean **Implicit Intent & Register Resolution Table** to `SKILL.md` so prompts without explicit mode/register flags automatically route accurately (e.g., "Draft a GDPR DPA subprocessor clause" -> `LEGAL_OR_COMPLIANCE / OPERATIVE_CONTRACT`; "Write our Q3 CFO board memo" -> `FINANCIAL / CORPORATE_REPORTING`; "Edit our clinical trial Results section" -> `SCIENTIFIC / PRIMARY_STUDY_WRITING`; "Write a homepage that converts enterprise ops teams" -> `SELL + PLAIN + PERSUASION_FULL + INDEXABLE_PUBLIC`).
- Add **Mixed-Register Section Scoping:** Allow a single deliverable to carry a primary register (e.g., `PLAIN`) while preserving exact specialist rules inside delimited sections (e.g., a legal disclosure box, a scientific methods/stats block, a financial fee table, or a technical API snippet).

**Verification & Gate:**
- Full unit tests in `tests/style-audit.test.mjs` verifying register-aware exemptions (`scientific`, `financial`, `legal`, `technical`, `audit`), Markdown URL/table masking, strict `plain` backward compatibility, and positive/negative fixtures for all 6 new 2026 structural tell warnings.
- Contract tests for `agora-legal-runtime.md`, `agora-financial-runtime.md`, and `agora-science-runtime.md`.
- Paired A/B evaluation on the Phase 0 Legal, Financial, Science, and Blog prospective cases (measuring `domain-register-authenticity`, `technical-or-legal-precision`, `natural-voice`, and `factual-fidelity`).

---

### Phase 4: GEO / AEO / SEO / AI-Agent Readiness Layer

**Goal:** Make every `INDEXABLE_PUBLIC` deliverable automatically tuned for traditional search (SEO), answer engines (AEO), generative citation/RAG retrieval (GEO), and autonomous AI agents, while keeping human writing natural, emotionally persuasive, and completely free of search scaffolding on private or spoken surfaces.

**Changes:**
1. **Create `skills/agora/references/agora-discoverability-runtime.md` (~850 words), auto-loaded whenever Surface = `INDEXABLE_PUBLIC`:**
   - **Layer A: Built-In Prose Architecture (always on for `INDEXABLE_PUBLIC`):**
     - **Hero vs. Body Split:** First-screen heroes and editorial leads aim for human attention, emotional recognition, and persuasion. Structured definitions, answer capsules, spec tables, and citable details live in the body and decision blocks immediately below, never crushing a hero into a Wikipedia stub.
     - **SEO Intent & Information Gain:** Match the query's primary and secondary task; use a strict, descriptive semantic heading tree (`H1` -> `H2` -> `H3`); front-load discriminating terms in titles/headings without keyword stuffing; prioritize concrete comparisons, decision thresholds, and tradeoffs over generic summaries.
     - **AEO Answer-First Capsules:** Under informational `H1`s and question-shaped `H2`s, lead with a crisp 40-70 word direct answer naming the entity, core verdict/mechanism, and primary boundary condition before elaborating.
     - **GEO / RAG Chunk Self-Containment:** Every `H2`/`H3` section must remain accurate and self-explanatory when extracted as a standalone ~200-500 word chunk. Never open a major section with an orphaned pronoun (`It`, `This`, `They`) whose antecedent sits in an earlier section. Keep entity name, metric, denominator, timeframe/date, scope, and primary source co-located in the same passage. Use consistent canonical entity naming throughout.
     - **AI-Agent Actionability (Commercial, Product, Pricing, Service, Docs Pages):** Make machine-evaluated constraints explicit and unambiguous in visible copy or scannable attribute tables: exact category noun, what the product does, pricing/currency/billing cadence/trial terms, eligibility/geographic scope, supported integrations/APIs, explicit exclusions, and exact CTA action/destination contracts.
   - **Layer B: Optional Machine-Readable Companion Artifacts (emit only when user asks for a web-ready / publishable page package, SEO/GEO/Agent metadata, or schema, preserving ready-copy-only by default):**
     - **Web Metadata Block:** SEO Title tag, Meta description, suggested URL slug, canonical entity summary.
     - **Schema.org JSON-LD Skeleton:** Eligible structured-data template (`Article`, `Product`/`Offer`, `SoftwareApplication`, `FAQPage`, `HowTo`, `Organization`) strictly mirroring visible page facts (zero invented ratings, prices, review counts, or dates; omit unsupported fields cleanly).
     - **AI-Agent / `llms.txt` Summary Block:** Concise, deterministic Markdown entity summary (`Name`, `Category`, `Core Capabilities`, `Pricing/Terms`, `Constraints/Exclusions`, `Primary Action`) built strictly from visible page facts.
     - **Technical Publication Checklist (only when publication readiness is requested):** SSR/HTML delivery, robots/AI-crawler access parity, canonical consistency, visible-to-JSON-LD parity, accessible landmarks.
   - **Strict Negative Boundaries:** Zero GEO/AEO/SEO/Agent rules load or leak onto `WRITTEN_PRIVATE`, `PUBLIC_NON_INDEXABLE_WRITTEN`, or `SPOKEN_ONLY`. Never stuff keywords, add synthetic FAQs when unrequested, invent statistics for "authority," or write miniature recap conclusions under every heading.
2. **Build deterministic `scripts/discoverability-audit.mjs` (and wire `--surface indexable-public` into `agora-style-audit`):**
   - Purely report-only structural checks on Markdown/HTML public drafts:
     - `orphaned-section-pronoun`: warns when an `H2`/`H3` body opens with `"It "`, `"This "`, `"That "`, `"They "`, or `"These "` without naming an entity in the first sentence.
     - `heading-hierarchy-skip`: warns on broken heading levels (e.g., `H1` -> `H3` without `H2`) or multiple `H1`s.
     - `heading-body-restatement`: warns when the opening sentence duplicates >75% of the content words of its immediate heading.
     - `unanchored-relative-time`: warns on `"recently"`, `"last month"`, `"this year"`, `"soon"` in public evergreen copy lacking an explicit date/year nearby.
     - `vague-cta-destination`: warns on `Learn more`, `Click here`, `Get started`, `Submit` inside Markdown links/buttons.
     - `jsonld-visible-parity`: when a fenced `json` / `ld+json` block is present, verifies key declared fields (`name`, `price`, `priceCurrency`, `headline`) appear in the visible text.
3. **Update `skills/agora/references/agora-marketing.md`:**
   - Keep `agora-marketing.md` aligned with the new `agora-discoverability-runtime.md` (and update its evidence register with current 2026 crawler, structured-data, and AI-agent discovery boundaries).

**Verification & Gate:**
- Unit tests in `tests/discoverability-audit.test.mjs` and contract tests in `tests/discoverability-contract.test.mjs`.
- Paired A/B on the 5 new `INDEXABLE_PUBLIC` + negative-control cases from Phase 0: verify strong gains on `discoverability-and-agent-readiness`, zero degradation on `natural-voice` or `persuasive-conviction`, and zero leakage on `WRITTEN_PRIVATE` / `SPOKEN_ONLY` negative controls.

---

### Phase 5: Voice Engine, Plugin Parity, and Repository Hygiene Polish

**Goal:** Close packaging gaps across npm, Claude Code, Codex, and ChatGPT plugin hosts, strengthen task-only voice sketches, and keep documentation and validators synchronized.

**Changes:**
1. **Improve `scripts/task-voice-sketch.mjs`:**
   - Expand observable qualitative/quantitative habits extracted from 3-10 task samples (while remaining strictly `certified: false`, task-only, and anti-mimicry-checked):
     - Sentence-opening diversity and top opening classes (using existing `voice/features.mjs` opening classifier).
     - Question frequency, parenthetical/semicolon usage, and directness/hedge-to-booster ratio (`HEDGES` vs. `BOOSTERS` already in `scripts/voice/lexicon.mjs`).
     - Clean prompt-ready summary block that guides expression without turning numbers into generation quotas.
2. **Audit Script Packaging Parity:**
   - Evaluate bundling a zero-dependency or self-contained `style-and-discoverability-audit` entry inside `skills/agora/scripts/` (or clearly exposing it in `skills/agora-start/SKILL.md` and plugin manifests) so skills-only hosts (ChatGPT/Codex plugins) have consistent access to style and discoverability checks alongside `publication-audit.mjs` and `article-typography-check.mjs`.
3. **Synchronize Packaging, Metadata, and Docs:**
   - Fix [README.md](../../README.md#L377-L398) package architecture tree and update capability tables for Legal, Financial, Science Studies, Persuasion, and GEO/AEO/SEO/AI-Agent readiness.
   - Update `SKILL.md` frontmatter `description` (staying strictly under the 1,024-character limit checked by `scripts/validate.mjs`) to include legal texts, financial communication, research study writing, blogs, and GEO/AEO/SEO/AI-agent web optimization triggers.
   - Update [skills/agora-start/SKILL.md](../../skills/agora-start/SKILL.md), [skills/agora/agents/openai.yaml](../../skills/agora/agents/openai.yaml), `.claude-plugin/plugin.json`, `.codex-plugin/plugin.json`, `package.json`, `scripts/validate.mjs`, and `scripts/pack-check.mjs`.

**Verification & Gate:**
- `npm run check` (`validate`, full `node --test` suite, `pack:check`, `plugin:check`, `hygiene:check`) passes with zero warnings or drift.

---

### Phase 6: Deciding Blind Human Evaluation and v2.0.0 Release Gate

**Goal:** Earn empirical proof before cutting a v2.0.0 release, avoiding the trap of shipping unverified prompt edits.

**Procedure:**
1. Freeze a candidate snapshot (no further skill edits once the deciding run begins).
2. Run **two deciding evaluations**:
   - **Human-Read Deciding Run** (fresh readers, >=36 blind forced-choice reads against commissioned human controls on held-out briefs, never reusing the 9 development briefs from `human-moves-roadmap.md`, checking the predeclared pass rule in [evals/prospective/human-read-v1.0.0/README.md](../../evals/prospective/human-read-v1.0.0/README.md#L65-L76)).
   - **Multi-Domain, Persuasion, and Discoverability Blind Run** on `v2-capabilities-v1.0.0` (v2.0.0 candidate vs. v1.14.0 baseline, cross-family judging + blind human spot-audit across Legal, Financial, Science, Blog, Sales/Marketing, and GEO/AEO/SEO/Agent web pages).
3. Run regression gates on legacy sets (`human-writing-v1.0.0`, `article-generation-v1.0.0`, `conversion-context-v1.0.0`):
   - Zero `no-subject-claim-invention` or `factual-fidelity` hard-gate regressions.
   - Zero `author-sample-fit` regressions.
   - Zero U+2014 / smart-quote / prompt-leakage failures.
4. Generate `evals/releases/v2.0.0.distribution.json` (and optional blind evidence package) and verify `npm run release:check`, `npm pack --dry-run`, and `npm run plugin:pack`.

**Go / No-Go Rule:**
- If any individual runtime (e.g., a domain runtime or a discoverability pass) improves its target domain while regressing human naturalness or fidelity elsewhere, isolate and revise only that module; do not ship bundled regressions.

---

## 6. Prioritization Matrix (Quick Wins vs. Structural Bets)

| Initiative | Impact | Effort | Risk | Ship Dependency |
| --- | --- | --- | --- | --- |
| **Register-aware `style-audit-core.mjs`** (fix hard false positives on `scientific`/`legal`/`financial` + add 2026 tell warnings) | High | Low | Very Low | Can ship independently (tooling-only, no prompt risk) |
| **Extract `agora-human-voice-runtime.md`** (stop 5,566-word canonical ref & Section 20 prompt leak in hosts) | Very High | Low-Med | Low | Contract sync test + Phase 1 A/B check |
| **Restore `agora-craft-runtime.md`** (bring emotion, hero composition, awareness/sophistication back to `SELL`) | Very High | Medium | Low-Med | Phase 2 A/B on sales + conversion sets |
| **Add `agora-discoverability-runtime.md` + `discoverability-audit.mjs`** (GEO/AEO/SEO/AI-Agent layer) | High | Medium | Low-Med | Phase 4 A/B + negative-control check |
| **Ship `agora-legal-runtime.md`, `agora-financial-runtime.md`, `agora-science-runtime.md` + mixed-register routing** | Very High | Med-High | Medium | Phase 3 domain evals + register-fit gates |
| **Dual Brief-Mode & Positive Human Writing overhaul + Deciding Human-Read Evaluation** | Very High | High | Medium | Phase 0 human baseline + Phase 6 fresh-reader deciding run |

---

## 7. Bottom-Line Recommendation on Order of Execution

If you want the highest return per engineering hour without repeating the reverted v1.14.0 loop:

1. **Start immediately with two low-risk, high-signal steps in parallel:**
   - Run the **Phase 0 human-read baseline** and expand the prospective eval prompts to cover Legal, Financial, Science Studies, Full-Persuasion Sales, and GEO/AEO/SEO/AI-Agent pages.
   - Ship the **register-aware `style-audit-core.mjs` upgrade** (fixing the hard-ban bugs on scientific, financial, and legal vocabulary, fixing Markdown URL/table masking, and adding 2026 structural tell advisories).
2. **Next, fix the runtime context architecture (Phase 1):** extract `agora-human-voice-runtime.md` (keeping `human-voice-editing-reference.md` hash-locked), trim `SKILL.md` duplication, and introduce the Brief-Mode split (`CLOSED_WORLD_STRICT` vs. `PERSUASION_FULL`) plus positive human-writing mechanics.
3. **Then restore the soul of Agora (Phase 2):** put emotional persuasion, awareness/sophistication calibration, and hero composition back into the active `SELL` path via `agora-craft-runtime.md`.
4. **Then complete the multi-domain and discoverability runtimes (Phases 3 and 4):** ship Legal, Financial, and Science-Study runtimes, section-level mixed-register routing, and the two-layer GEO/AEO/SEO/AI-Agent discoverability runtime + audit.
5. **Finally, prove it blind (Phases 5 and 6):** polish plugin/CLI parity and pass the fresh-reader deciding human evaluation before tagging `v2.0.0`.
