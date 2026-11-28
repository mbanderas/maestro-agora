# Human-read upgrade plan

Goal: Agora copy should read as if a capable person wrote it for this reader. A discerning reader should not single it out as machine-written.

## Status

| Item | State |
| --- | --- |
| Phase 0 scaffold | Done on `feat/human-read-eval`: `evals/prospective/human-read-v1.0.0/` (12 briefs, protocol, judge files with two new dimensions), `scripts/human-read.mjs` and `scripts/human-read-stats.mjs` |
| Phase 0 human controls and blind read | Waiting on the operator: 3-4 commissioned control writers, 2-3 readers, baseline generated from the current release (v1.13.0 or later) |
| Phase 1a: no hyphen standing in for a dash | Released in v1.13.0 at the owner's explicit request, before blind-read evidence |
| Phase 1b: limit placement | Released in v1.13.0 at the owner's explicit request, before blind-read evidence |
| Phase 2 | Candidate wording below; not in `skills/` until a deciding run passes |
| Phase 3 | Not started; depends on Phase 2 evidence |
| Fact-lock tool | Done on `feat/human-read-eval`: `scripts/fact-lock-diff.mjs`, report-only, kept out of the npm and plugin payloads |
| Release | v1.13.0 ships Phase 1, the evaluation set, and the tooling. Phase 1 has no blind-read evidence yet; the first baseline measures it as released. |

Decisions taken after an independent consult:
- **Split the work.** The evaluation tooling lands without touching locked files. The consult recommended holding Phase 1 until a deciding run passed. The owner then requested an immediate release, so Phase 1 shipped in v1.13.0, and the first baseline measures the released skill with Phase 1 included.
- **Neutral reader question.** Readers say which piece they would publish and why not the other one. The machine-written guess is a separate, optional question.
- **Controls follow the format note.** They use straight quotes and no em dashes, because those are house rules, not the thing under test.
- **The baseline makes no decision.** Deciding runs use fresh readers, at least 36 reads, and the rule in the evaluation README.

This plan comes from comparing a public "humanized content" pipeline infographic with the current skill. It also takes in an independent architecture consultation with Fable 5.2. Every file reference below was checked against the tree at `6886bcd`.

## How we state the goal

Agora still makes no promise about detector evasion or authorship (`SKILL.md:183`, `SKILL.md:195`). Our target is a blind-read result we can actually measure:

> In blind forced-choice reads against human-written controls for the same brief, discerning readers do not pick Agora's copy as the more generic or machine-like piece at a rate above a predeclared threshold.

The result depends on what goes in. Agora cannot invent a stance, first-party detail or voice (`SKILL.md:101`, `SKILL.md:143`). A brief with no position, no concrete material and no samples will read as neutral, however good the prose rules are. When the brief allows, the skill should use or ask for those inputs. It should never make them up.

## What we take from the infographic, and what we leave

| Infographic element | Decision | Reason |
| --- | --- | --- |
| Router, banned-phrase list, fact locking, audience step | Already present | `SKILL.md` routing and closed-world facts; reference sections 1-8 and 15; `style-audit-core.mjs` with a sync test in `tests/human-writing-contract.test.mjs` |
| 8-25 word sentence band, "rhythm score > 4" | Reject | Ruled out on purpose: `SKILL.md:93,167`, `agora-craft.md:518-557`, reference section 19 |
| Diagnose, score, gate, rewrite loop | Reject | `docs/plans/human-writing-generation-upgrade.md:28,38`. Only private, report-only checks are allowed |
| Before/after edit library | Reject as a default | The local article study tested teaching examples as a default. One draft turned nine notebook entries into nine garments, a count error, and the examples were not adopted |
| Drift check script | Reject | Already covered as judgment in `agora-marketing-runtime.md:62` |
| Fact-lock check script | Maintainer and eval tool only | Protects fidelity, not readability. Treating every "new token" as invention would flag allowed derived figures and numbers written as words |
| Running the banned-phrase scan at generation time | Defer | `style-audit-core.mjs` imports `voice/lexicon.mjs` and `voice/pipeline.mjs`, so the plugin would need extra files. Hard word bans at generation time also push the model toward synonym swaps (reference section 19) |
| "Living system" | Adopt, fed by human reads | New tells should come from what blind human readers actually notice, not from additions to a word list |

## Why this plan targets shape, not words

Lexical tells are already banned and audited. What still makes LLM copy read as machine-written is mostly its shape: every point gets equal weight, both sides are hedged, things the reader knows get explained, triads get completed, paragraphs close tidily, caveats are announced, and the end is a summary. Agora's guidance on shape is weak or missing outside articles:

- `SKILL.md:26` loads reference sections 1-7, 15, 16 and 19 for ordinary writing. Section 9 (concrete-detail test) and section 14 (center of gravity, friction, mixed openings) are not in the default path.
- `agora-article-runtime.md` covers emphasis, development and limit placement, but only for articles. `agora-marketing-runtime.md` "Fit the channel" (lines 64-73) has no shape guidance, so email, social, profile and landing copy are governed by the bans alone.
- The canonical reference is hash-locked (`tests/human-writing-contract.test.mjs:35-39`). New guidance has to go into the runtimes or the load list.

## Measurement problem to fix first

The current harness cannot reliably see whether copy reads as human:

- The judge and the generator are the same model (`evals/releases/v1.11.0.evidence.json:12-13`).
- `natural-voice` is defined as "not a system describing its checks" (`evals/prospective/human-writing-v1.0.0/judge-instructions.md:22`). That is a narrow, negative definition.
- The local article study found 9 ties across 12 briefs. Natural voice moved by -0.04, and human coverage was one preference on one pair.

No skill change in this plan should ship on automated non-inferiority alone.

## Work items

### Phase 0: establish a human baseline (no skill change)

1. Create `evals/prospective/human-read-v1.0.0/` with 10-12 briefs across email, social, profile, landing, article and case study. Each brief gets a human-written control piece supplied by the operator from published or commissioned writing with permission. The controls stay outside the repository, as the raw outputs do.
2. Generate current-release outputs. The operator does a blind forced-choice read: "Which would you publish under your name, and what gave the other away?" Record the free-text tells verbatim.
3. Add two judge dimensions to a new judge-instructions file. Leave the existing files untouched.
   - `committed-emphasis`: the piece gives its most important point the most space, and states the judgment the supplied facts support without both-sides padding.
   - `unsubstitutable-specificity`: no sentence could describe a different product, person or event without changing.
4. Where the runtime allows it, use a judge from a different model family as a secondary automated signal. The human read is the primary signal.

Exit: a ranked list of observed tells. This list confirms, reorders or cancels the items below.

### Phase 1: low-risk wording fixes (contract-tested; released in v1.13.0)

**1a. Remove the substitution tell the dash ban creates.**
- `SKILL.md:14` offers "plain hyphen" as one replacement for U+2014. A spaced hyphen used as a dash (` - `) is a recognizable pattern in its own right, and so is a colon reveal on every beat.
- Change: recast the sentence instead, and never use a spaced hyphen as a dash. Hyphens in compound words are unaffected.
- Add a `spaced-hyphen-dash` warning to `style-audit-core.mjs`, plus a test.
- Update any `behavior-contract.test.mjs` assertions that match the old wording.

**1b. Limit placement for all writing, not only articles.**
- `agora-article-runtime.md:23` already says to carry a supplied limit once, beside the inference it bounds.
- Add the same rule to `agora-writing-runtime.md` "Build natural paragraphs", plus one more line: a supplied limit is never the final sentence unless the brief asks for it there.
- As implemented, the closing rule applies to multi-paragraph `PLAIN` copy only. It yields when the brief, the genre, a specialist reference, a disclosure or exact text puts the limit last; `agora-science.md:135`, for example, ends on the scientific limit. It also yields in very short copy where the limit is the point.
- Why: eval briefs routinely include "we did not measure X". The likely residual tell is a caveat-shaped close and paragraphs about what can or cannot be concluded.
- Risk: dropped limits. The existing `factual-fidelity` hard gate guards against this.

### Phase 2: shape guidance (needs A/B evidence on the human-read set)

**2a. Emphasis and commitment block in `agora-writing-runtime.md`** (about 120 words, so short-form copy gets it too):
- Decide privately which one point gets the most space, and which supplied facts get a clause or nothing.
- State the judgment the supplied facts or the supplied position support plainly, once. Do not pad it with both-sides balance.
- Do not explain what the stated audience already knows.
- Pairs and single items are fine. Do not complete a set of three for rhythm.
- Bound: commitment comes only from supplied facts or a supplied stance. It never comes from an invented opinion (`SKILL.md:101`).

**2b. Channel-shape notes in `agora-marketing-runtime.md` "Fit the channel"** (under 80 words):
- Email reads as one person writing to one person: an uneven body and no summary close.
- Social: one observation, without the setup-turn-punchline skeleton.
- Profiles: no adjective triads.

**Alternative to test in the same A/B:** add reference sections 9 and 14 to the `SKILL.md:26` load list instead of writing 2a. This costs more runtime words but adds no new prose to maintain.

Verify each against `everyday-ai-editorial`, `sparse-brief-article`, `deploynote-sales-email`, `tallybird-social` and `softnest-profile`, plus the two new human-read cases, `unequal-facts-blurb` and `three-limits-update`.

Candidate wording for the A/B, to be applied to a candidate snapshot only:

> **2a, `agora-writing-runtime.md`, new section "Decide where the weight goes":**
> Before drafting, decide privately which point matters most to this reader and give it the most space. Give minor supplied facts a clause or leave out the optional ones. State the judgment the supplied facts or the user's stated position support, plainly and once; do not balance it with an opposing view nobody raised. Do not explain what the stated audience already knows. A pair or a single example is fine; do not complete a set of three for rhythm. Commitment comes only from supplied facts or a supplied position, never from an invented opinion.
>
> **2b, `agora-marketing-runtime.md` "Fit the channel", appended bullets:**
> - Email of any kind: one person writing to one person. Let the body be as uneven as the content, and stop after the request instead of summarizing.
> - Social posts: one observation or decision, told plainly. Do not build a setup, turn, and punchline.
> - Company profiles: describe what the company does and for whom. Do not stack adjectives in threes.

Ship only if the human-read set shows a gain and the existing blind gates show no fidelity or voice-sample-fit regression.

### Phase 3: private shape re-read (only on a measured gain)

The earlier plan rejected a separate review agent, score and gate. It did not reject a private re-read: `SKILL.md:185-195` already runs silent passes, and `agora-article-runtime.md:29` already has a shape re-read.

Candidate: extend silent pass 2 with three questions for non-article work:
- Where is the weight?
- What is the last sentence doing?
- What would this reader skip?

Risks: second passes tend to smooth prose toward the average (the article study's more explanatory candidate lost voice-sample fit, 4.33 to 4.00). On hosts without a scratchpad, the passes may only prime the model rather than drive real revision. Ship only if a with/without A/B shows a human-read gain.

### Tooling, off the generation path

- **Fact-lock diff:** a maintainer and eval script that compares brief and output for numbers, dates, percentages, quoted strings and capitalized names, and reports both new and missing items. Derived figures and spelled-out numbers are expected to cause false positives, so it only reports. It does not ship in the plugin.
- **Tell intake:** every tell confirmed by a blind human read gets a prospective case and, if it can be expressed lexically, a style-audit warning, in the same change.

## Non-goals

- No detector target, authorship claim or "AI-free" promise.
- No sentence-length quotas, rhythm scores or required alternation.
- No fabricated quirks, errors, slang, anecdotes or opinions.
- No changes to the hash-locked canonical reference.

## Verification for every phase

- `npm test` and `npm run validate`, including the hash lock and the sync tests between the lists and the audit.
- Existing blind gates on the current prospective sets, with no regression in `factual-fidelity`, `author-sample-fit` or hard gates.
- The human-read set as the deciding signal for Phases 2 and 3.
