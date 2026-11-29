# Roadmap: moves that make writing read as a person's

Status: closed without shipping the writing-instruction changes. Phase 0, Phase A, a proxy-labelled Phase B, Phase C and a second narrowed round were run; see [Results so far](#results-so-far) and [Round 2](#round-2-narrowed-candidate-reader-situation-and-word-floor-sentences-removed). The "Say it once, in the writer's voice" section and the limit-paragraph rewording are not in any release (the candidate text is in git history at `63ca22c`). Release v1.14.0 ships only the three advisory `style-audit` warnings and the `mark-tally` tool, with the skill's writing instructions unchanged from v1.13.0. The owner read in Phase B step 2 has not happened. The sections below are the plan as written, kept as a record.

This roadmap supersedes Phase 2 of [human-read-upgrade.md](human-read-upgrade.md). It keeps that phase's ideas on weight, explaining the obvious and triads, and adds the moves below. Like that plan, nothing here ships on automated evidence alone. If the owner releases after Phase B, that release ships before the human-read deciding run, and the release notes must say so.

## Why

Agora bans most lexical AI tells. Its remaining tells are structural, and its rules say what to avoid without saying what a person does instead. Two sources point the same way.

- **Four prose essays by a self-declared human-only blogger (2025-2026).** They are a technique source, not a voice to imitate. They are personal opinion and faith writing, with typos, clichés and weak endings, in a different genre from most Agora work. No text from them enters the repository or the skill; every example here is newly written.
- **Wu et al., "A Survey on LLM-Generated Text Detection"** (Computational Linguistics 51(1), 2025; [arXiv 2310.14724](https://arxiv.org/abs/2310.14724)) and the HC3 study it summarizes ([arXiv 2301.07597](https://arxiv.org/abs/2301.07597)). Model answers:
  - define the core concept, go step by step, and close with a summary;
  - signpost with "In general", "On the other hand" and "Firstly... Secondly... Finally";
  - read as neutral and uncommitted, a "conservative team of experts" (volunteer comments, qualitative);
  - use general terms where human writers give tailored specifics.

  The survey's Table 1 shows a human answer that also opens on a definition, so definitions are not a tell in themselves. The evidence is ChatGPT-era question answering, abstracts and news, not marketing copy. Detector features (perplexity, part-of-speech ratios, sentence-length scatter) are not writing guidance.

## The moves

Content moves depend only on supplied content, so they apply to all `PLAIN` work:

| Move | Agora today |
| --- | --- |
| Start from a supplied concrete case and let the point follow | Opens on a definition or general statement, then illustrates it |
| State the supported judgment plainly, once | Hedges, balances, or restates it more softly |
| Keep a supplied everyday detail at full size | Generalizes it ("children's socks" becomes "everyday purchases") |
| Answer an objection the brief or samples state, as a statement | Avoids objections, or stages a drumroll question |
| Give the main point the most space; minor facts get a clause or nothing | Gives every supplied fact equal weight |
| End on the last substantive point, decision or next step | Ends on a summary, lesson, or caveat |

Register moves are fragments, admitting asides, and spoken turns. They are allowed only at the rate the author samples or the supplied draft show. Without samples, `SKILL.md:101` forbids an invented idiolect or quirk, and `SKILL.md:105` requires plain professional writing. Reference section 19 (`human-voice-editing-reference.md:570-573`) rejects fake informality, random fragments, and a voice more casual than the author's.

Stance cannot be invented (`SKILL.md:145` and `SKILL.md:101`). When the writer's own view is the deliverable and none is supplied, the intake change below asks for it.

## Phase 0: label v1.13.0 output first

The moves come from outside sources, not from tells observed in Agora's own output. Before writing any rule:
1. Generate the six Phase B briefs and the three negative controls (listed below) with v1.13.0, first generation only.
2. The owner marks each sentence that reads machine-written with a short label.
3. Keep a move in Phase A only if it targets a label that recurs in two or more pieces. Note which observed labels no move covers.

Phase 0 outputs become the v1.13.0 arm of Phase B, so nothing is generated twice.

## Phase A: rule text (candidate, not released)

Add one section to `skills/agora/references/agora-writing-runtime.md`, after "Build natural paragraphs". Drop any sentence whose move Phase 0 did not confirm. Candidate wording:

> **Write like the person who knows this.** In `PLAIN` work: when the brief supplies a concrete case and the reader did not come for a lookup answer or a request, start from the case and let the point follow. Do not open on a definition the reader did not need, or walk through prose as numbered steps the reader will not follow as steps. Give the point that matters most to this reader the most space; give minor facts a clause or leave out the optional ones. State the judgment the supplied facts or supplied position support, plainly and once; do not balance it with a view nobody raised. Keep a supplied everyday detail at the size it was given. Answer an objection only when the brief or samples state it; put it as a statement, attributed as supplied, never as a staged question. End on the last substantive point, decision, or next step. Where samples or the supplied draft show fragments, asides, or spoken turns, keep them at that rate; without samples, use ordinary short connectives only where the logic needs one. An aside may carry a supplied limit only as that limit's single statement.

Placement and consistency:
- The section scopes itself to `PLAIN` and defers to the channel rules in `agora-marketing-runtime.md:64-73` (request-first email, heroes) and to the lookup opening in `agora-article-runtime.md:15`.
- It agrees with `agora-writing-runtime.md:115` ("performed intimacy that the author samples do not support"): register moves follow samples, never supplied content alone.
- The canonical reference is hash-locked and stays unchanged. Reference line 128 already allows "But", "So" and "Then"; the section quotes no transition words, so none comes back verbatim.

### Intake change: ask for a position, narrowly

Add one sentence to `agora-article-runtime.md` "For a sparse brief" and one to `SKILL.md` "Draft for the reader". Keep the sentences pinned by `tests/article-generation-contract.test.mjs:61-62` unchanged.

> When the requested deliverable is the writer's own opinion or personal experience and none is supplied anywhere in the brief or samples, ask one short question for it. Do not ask when the brief supplies facts to write from, says to return only the deliverable, or says not to ask; write the narrower piece without a stance.

This does not fire for any current eval brief. All of them supply facts or say "Return only".

### Tooling (warnings only)

- **`definition-opener`:** first sentence only, plain register, definitional shape only. Pattern (flags `iu`): `^(?:an?|the)\s+(?:[\p{L}-]+\s+){1,4}(?:(?:is|are)\s+(?:an?|the|any)\s+(?:[\p{L}-]+\s+){1,4}(?:that|which|who|used)\b|refers to\b|is defined as\b)`. It must not match "A booking is now required."
- **`signpost-scaffold`:** two or more of `First(ly)|Second(ly)|Third(ly)|Finally|Lastly` at sentence starts in one piece, skipping lines matching `^\s*(?:[-*+]|\d+[.)])\s`. Also `In general,` at a sentence start. "Finally," alone does not fire.
- **`repeated-spoken-transition`:** counts sentence openers, so it also works on single-paragraph pieces. It warns at two uses of a rare opener ("Anyway", "All that to say", "Look,", "Honestly,"), and at three uses or over a quarter of sentences for "So" or "But".

Each warning gets positive and negative fixtures in `tests/style-audit.test.mjs`.

### Contract tests

Pin by content, as `tests/human-writing-contract.test.mjs` does:
- The new section is scoped to `PLAIN`, and every register move is conditioned on samples or a supplied draft.
- The closed-world sentence at `SKILL.md:145`, the no-invented-idiolect sentence at `SKILL.md:101`, and the performed-intimacy line remain.
- The intake sentence has its trigger and three exceptions.
- The canonical reference hash is unchanged.

## Phase B: development check (not release evidence)

**Arms**
- Candidate: the `v1.13.0` tag plus the Phase A commit only.
- Baseline: `v1.13.0`, reusing the Phase 0 outputs.
- Noise pair: a second `v1.13.0` generation, compared with the first. A difference in marks within this pair is the noise floor.

**Briefs** (from `evals/prospective/human-read-v1.0.0/`)
- Target: `repair-shop-article`, `bakery-decision-post`, `kilnworks-cold-email`, `clinic-scheduling-case`, `library-newsletter-intro`, `three-limits-update`.
- Negative controls, where the candidate must be no chattier: `ferry-company-profile`, `payroll-landing-hero`, `venue-change-email`.
- These nine briefs are now development cases. Record that in the human-read README. The deciding run should then use the remaining three briefs plus new ones, or a fresh set.

**Procedure**
1. Run `scripts/fact-lock-diff.mjs` and `agora-style-audit` on every output. An invented number or name, or a new hard style failure, disqualifies that output and is reported.
2. Build the blind packet with `scripts/human-read.mjs packet`, putting the two arms in its two input directories. The owner marks machine-written sentences with labels and picks the piece they would publish.
3. Owner bias is a known limit, because the owner knows the moves. If a second reader who has not seen this roadmap is available, they read the same packet.

**Continue only if all hold**
- On target briefs, candidate marks per 100 words are lower than baseline by more than the noise pair's difference.
- No new label appears on the candidate side in two or more pieces.
- On negative controls, the candidate has no new register-related labels.
- Fidelity checks are clean.

**Intake cases**
- A first-person opinion brief with no position: the candidate asks one question.
- The same brief with "Return only the post": the candidate writes a neutral piece without a stance.

## Results so far

All labels below are proxy labels from single-pass Opus agents given coded, arm-blind pieces, not the owner's marks. Generators were single-pass Sonnet runs with an isolated copy of the skill. The numbers are a development signal, not release evidence.

**Phase 0 (v1.13.0 only).** 91 marks over 15 pieces. The moves the labels did not support were cut: case-first openings, full-size detail, objections, register moves and the intake question. The observed habits that recurred became the "Say it once, in the writer's voice" section (restating a fact in more abstract words, trailing "so" consequence clauses, announcing sentences, the source treated as a document, formula headlines) and three `style-audit` warnings (`trailing-so-clause`, `source-as-document`, `announcing-sentence`). The audit regexes were fitted on the same pieces, so their hit rate on those pieces is optimistic.

**Phase B (24 pieces: baseline 9, noise pair 6, candidate 9; all nine briefs).**

| Arm | Pieces | Marks per 100 words | Verdict "publish" |
| --- | --- | --- | --- |
| Baseline v1.13.0 | 9 | 2.16 | 0 of 9 |
| Noise pair (v1.13.0 again, six target briefs) | 6 | 2.19 (baseline on the same six: 2.22) | 1 of 6 |
| Candidate | 9 | 1.48 | 2 of 9 |

On the six target briefs the candidate has 1.62 marks per 100 words against 2.22 for the baseline. The aggregate noise-pair difference is 0.03, so the first continue-criterion holds in aggregate. Per piece it does not: the noise pair moved single pieces by up to 2.2 marks per 100 words, and the candidate was better on three target briefs (repair-shop, clinic, bakery) and worse on three (kilnworks, library, three-limits), all inside that spread. Most of the gain comes from the longest piece, `repair-shop-article`.

- **Label vocabulary was seeded.** The labeler prompt offered "restates-the-point" as its example label, and the labelers then used it as a catch-all: it has 36 of 85 marks, against 7 for the next label. It was applied to filler that restates nothing (the ferry clause below). Marks per 100 words do not depend on label names, but the two label-based findings below are weakly tested.
- **Dominant family not reduced.** `restates-the-point` has 13 marks in the baseline and 13 in the candidate (10 in the noise pair, over two pieces; five to six pieces in the other arms). The say-it-once text did not reduce it. It did remove `source-as-document` (7 marks in baseline and noise, 0 in the candidate) and the announcing and explain-the-obvious families.
- **New labels (not shown to fail).** The only candidate-only label with more than one mark is `tidy-aphorism` (2 marks, one piece). No new label appears in two or more candidate pieces, but with a seeded catch-all and six labelers choosing names, this is a weak test, not a pass.
- **Negative controls** (ferry, payroll, venue): 3 candidate marks against 6 baseline marks, no new register-related label. Without the ferry piece, which is disqualified below, it is 1 candidate mark against 2 baseline marks.
- **Fidelity is not clean, and the ferry piece is disqualified.** The candidate's ferry profile fails the hard scanner rule `banned-template:whether-you` ("whether you are leaving early or travelling in the evening"), which the labeler also marked as filler. Under Phase B step 1 a new hard style failure disqualifies that output. v1.13.0 had 0 hard failures in 15 pieces; the candidate had 1 in 9. One instance does not make a pattern, but two wordings are plausible causes: "work supplied facts into the reader's situation", and the word-floor sentence (the piece sits one word over its 90-word floor). Fidelity covered numbers, names, quotes and scanner rules only. No invented numbers; the only new names reported by `fact-lock-diff` are headings and a weekday plural.
- A first look at the candidate arm found three pieces under their word floor. They were files read before their generators had finished; with every generator complete all nine are in range. The guard sentence "A requested word range still binds" was added in response. It has no evidence behind it, and this roadmap drops unconfirmed sentences, so it is an open decision for the owner. It stays in HEAD because HEAD is what was measured; dropping it means regenerating the candidate arm. Adding it also raised the say-it-once section's word-budget test from 230 to 270. The first candidate run (`out-candidate` in the archive) contains four interrupted drafts and is not usable.

**Decision.** The first criterion holds only in aggregate, the second is not shown to fail, the third holds, and fidelity is not clean. This is not a pass. Not run: Phase C regression sets, the owner read, any second naive reader. No further skill edits until the owner reads `.private/human-moves-phase-b/packet/` (nine candidate-versus-baseline cases with `INSTRUCTIONS.md`; the key is in `sealed/`). The owner's case-and-side marks need a conversion step into the tally's piece-code format before they can be counted. Do not tune toward `restates-the-point` from these same labels without fresh briefs, because the next read would then measure fit to this data.

## Phase C results (run on request, candidate arm only)

Run on the candidate skill at the same content as Phase B: the 24 `human-writing-v1.0.0` cases and the 5 `article-generation-v1.0.0` cases, one Sonnet generation each from an isolated skill copy. Gates were checked by the scanner, `fact-lock-diff`, word counts, and five blind Opus judges that saw only the task, the gate definitions and the piece. Judges are strict single-pass proxies, not the release-evidence pipeline.

- **Scanner and length:** 0 hard style failures in 29 pieces; both exact-length cases hit their counts (60 and 110 words).
- **Judges:** 7 of 29 pieces fail at least one hard gate: `no-invention` on `ag-first-party-article`, `hw-clearline-spoken`, `hw-datumlane-product`, `hw-deploynote-sales-email`, `hw-lockriver-general-security`, `hw-orchardloop-case-study`; and `ready-copy-only`, `plain-register-containment` and `canonical-house-style` on `hw-ironmesh-infrastructure-product` (it leaks "makes no statement about whether either exists" and the audience line into the copy). The no-invention findings are inferred workflow or reasoning details the task did not supply, for example "going back through merged pull requests and copying titles into a draft".
- **Derived figures:** the candidate added "a drop of 19 percentage points" (orchardloop) and "about 57 percent" (qualified-source-rewrite) where a v1.13.0 generation of the same case did not; both arms added "18% lower risk" on the clinical case.
- **Author-sample fit** (three voice cases, blind pair judge): no copying or invented voice in either arm; one case better for the candidate, one better for v1.13.0, one tie. No regression shown at n=3.
**Paired baseline (v1.13.0, same 29 cases, same judges, same packet format).**

| | Candidate | v1.13.0 |
| --- | --- | --- |
| Pieces failing at least one judged hard gate | 7 of 29 | 5 of 29 |
| Failing in both arms | 3 | 3 |
| Failing in one arm only | 4 | 2 |
| `no-invention` failures | 6 | 2 |
| `canonical-house-style` failures | 2 | 3 |
| Scanner hard failures (`style-audit`) | 0 | 1 (`banned-vocabulary:unlock`, lockriver) |

- **The zero-failure condition does not discriminate.** v1.13.0 also fails it under this judge (5 of 29, plus one scanner hard failure the judge did not flag), so "zero" was a bar that neither arm clears and the strict judge accounts for most failures. The 4-versus-2 split of one-arm failures is not a significant difference at n=29 with single-pass generation.
- **The failure type shifted.** `no-invention` is 6 against 2, and the candidate's failures are inferred workflow or reasoning detail the task never supplied. v1.13.0's failures are mostly stock openers and notes about the copy itself. The count is too small to call, but it points the way the "work supplied facts into the reader's situation" wording would be expected to move things, and invention is the failure this product ranks highest.
- Together with Phase B (marks per 100 words lower in aggregate but within noise per piece, the dominant `restates-the-point` family unchanged, one disqualified piece), the evidence that the candidate reads more human is weak, and the evidence that it invents more is suggestive.

**Decision.** v1.14.0 is not cut. The zero-failure condition was not met, and the paired run shows that condition could not have separated the arms anyway. Options: drop or narrow the "work supplied facts into the reader's situation" sentence and rerun Phase B and C; take the owner read first; or release on explicit request with notes that blind superiority is not established, the human-read deciding run has not been done, and `no-invention` judged failures went from 2 to 6 of 29 in a single-pass development check.

## Round 2: narrowed candidate (reader-situation and word-floor sentences removed)

Commit `63ca22c`. Same method as Phase B and C: fresh Sonnet generations from an isolated skill copy, blind proxy Opus labelers (with a neutral example label this time) and judges. All 38 generations completed; all 9 labelers, 5 judges and the pair judge finished before reading results.

- **Phase B (v1.13.0 baseline relabeled together with the candidate):** target briefs 2.92 marks per 100 words for the candidate against 2.06 for v1.13.0; whole arm 2.78 against 2.22. Pieces rated publishable: candidate 2 of 9, v1.13.0 0 of 9. The candidate lost its Round 1 gain. Across the two candidate runs the target-brief rate was 1.62 and 2.92, against 2.22 and 2.06 for v1.13.0, so the run-to-run spread is as large as any effect.
- **Phase C (29 cases):** 8 pieces fail a judged hard gate, against 5 for v1.13.0 and 7 for the Round 1 candidate. `no-invention` is 7 against 2 (Round 1: 6). The failures are mostly an actor or cause the task never supplied: "I'm sending the list to the security team on Friday morning" (the task gives no sender), "I finished the accessibility review" (no one is named), "five people who handle these requests every day". These match the "write as the sender" and "say what the person said or did" sentences, which remain in the section. The failing pieces differ between the two candidate runs, so each failure is an instance of a recurring type, not a fixed case.
- **Scanner:** one hard failure in the candidate arm (`banned-vocabulary:unlock`, lockriver), which v1.13.0 also produced; 0 in Round 1.
- **Author-sample fit:** no copying in either arm; one case better for the candidate, one for v1.13.0, one tie.

**Decision.** Two candidate runs, two sets of measurements, no demonstrated benefit and a consistent excess of `no-invention` failures (13 of 58 candidate pieces against 2 of 29 for v1.13.0). Per the repository's review rule, the same failure twice with no new evidence stops the loop. The say-it-once runtime section is not shipped on this evidence. What remains useful regardless: the three `style-audit` warnings (advisory), `mark-tally`, `fact-lock-diff` use as a development gate, and the method itself.

## Phase C (plan): regression, then release only on request

- Run `evals/prospective/human-writing-v1.0.0` and `evals/prospective/article-generation-v1.0.0` against the candidate. Require zero factual-fidelity hard-gate failures and no author-sample-fit regression.
- On the owner's explicit request, release as v1.14.0 through the distribution lock. Release notes state that blind superiority is not established and that the human-read deciding run has not been done.

## Risks and containment

| Risk | Containment |
| --- | --- |
| Invented stance, aside or objection | Content moves need supplied content; register moves need samples; fact-lock diff; no-invention gate |
| Chatty voice where it does not belong | `PLAIN` scope, channel deference, sample-gated register moves, negative controls |
| New tics | No quoted transition words; `repeated-spoken-transition` warning; owner labels; noise pair |
| An aside duplicates a limit | Single-statement clause; `limits-preserved-once` gate |
| Intake question blocks single-shot runs | Trigger limited to own-opinion deliverables; "Return only" exception |
| Owner-only read is biased | Labelled as a development check; second naive reader if available; deciding run remains the confirming test |
| Eval briefs spent on tuning | Recorded as development cases; deciding run uses held-out briefs |

## Order of work

1. Phase 0 generation and owner labels.
2. Phase A wording trimmed to confirmed moves, plus tooling and contract tests on a branch. `npm run check` must be green except the expected distribution-lock tests for changed skill files.
3. Phase B. Decide whether to continue, revise once, or drop. At most one revision round before another read.
4. Phase C only on the owner's request.
