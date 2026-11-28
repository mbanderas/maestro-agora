# Human-read evaluation set

This set asks whether people who edit or commission copy, reading blind beside human writing for the same brief, pick Agora's piece less often. Human readers are the primary signal. The automated pairwise judge is secondary.

The set makes no authorship or detector claim. Its results cover these briefs and these readers only.

## People

- **Control writers:** three or four working copywriters, each taking at most four cases. One writer across all twelve would let a reader learn that person's style instead of judging the prose. The operator does not write controls. Writers get the brief only, follow the same no-invention rule and length range as the brief, use no AI assistance, and work inside a stated time box.
- **Readers:** at least two, preferably three, for a baseline. They edit or commission copy, and they have not written, collected or read any control or any Agora output. A different set of readers is needed for a deciding run.
- **Operator:** runs every step except the writing and the reading.

## Run it

1. **Export the briefs for control writers.**

   ```text
   node scripts/human-read.mjs briefs --manifest evals/prospective/human-read-v1.0.0/manifest.json --out <briefs-dir>
   ```

   The export removes the skill invocation and adds a format note: straight quotes, no em dashes. Agora follows those rules by house style, so the note stops typography from revealing the source. The key records that controls were format-constrained.

2. **Collect and screen the controls.** Save each one as `<controls-dir>/<case-id>.md`, outside this repository. Run `node scripts/fact-lock-diff.mjs <brief> <control>` on each and replace any control that invents facts. Otherwise the human side could win on vivid detail the brief never supplied.

3. **Generate Agora output.**
   - For the baseline, use the current released skill (v1.13.0 or later), for example a `git worktree` at its tag or the published package, and record the version. Do not use a working tree with unreleased edits.
   - Use one fresh context per case, pass only the prompt file, and keep the first generation without regenerating or picking.
   - Save each output as `<agora-dir>/<case-id>.md`, outside the repository.

4. **Build the blind packet.**

   ```text
   node scripts/human-read.mjs packet --manifest evals/prospective/human-read-v1.0.0/manifest.json --agora <agora-dir> --controls <controls-dir> --out <packet-dir> --key <key.json> --readers 3
   ```

   Write the key outside the packet and keep it from readers until every read is recorded. The packet straightens curly quotes in both pieces. Each reader gets their own `reads-rN.json` with a different case order. The command prints cases where the pieces differ in a way a reader could spot without reading: dashes, headings, bold, bullets, or a large length gap. Fix those controls or note the difference before reading.

5. **Read.** For each case in their file, the reader records:
   - `publish`: `A` or `B`;
   - `why_not_other`: in their own words;
   - optionally `machine_guess` (`A` or `B`) and `machine_confidence` (1 to 5).

   Set `reader` to a code and `prior_exposure` to `true` if the reader saw any output, score or key beforehand. Those reads are excluded.

6. **Code tags before opening the key.** The operator adds short `tags` to each read from its reason, for example `tidy close`, `hedging`, `generic benefit`, or `explains the obvious`. Coding before the key is opened keeps the tags blind.

7. **Summarize.**

   ```text
   node scripts/human-read.mjs summarize --manifest evals/prospective/human-read-v1.0.0/manifest.json --key <key.json> --reads <reads-r1.json> --reads <reads-r2.json> --reads <reads-r3.json> > baseline-summary.json
   ```

## Baseline run

A baseline makes no pass or fail decision. It reports:
- how often readers did not choose Agora's piece, with a one-sided 95% upper bound;
- how many machine guesses readers made and how many were correct;
- confirmed tags;
- every verbatim reason.

A tag is confirmed when two different readers cite it, or when one reader cites it in three or more cases. Confirmed tags are the main output: each one becomes a prospective case and, where it can be stated lexically, a `style-audit` warning.

With 12 reads, 6 not chosen has an upper bound of about 0.75, so a single small run decides nothing about rates.

## Deciding run

A deciding run uses fresh readers, the candidate skill, and `--mode deciding --baseline baseline-summary.json`. The candidate passes only if all of these hold:
- at least 3 readers and 36 reads;
- Agora's piece is not chosen in at most half of the reads (18 of 36, upper bound about 0.65);
- if the baseline rate was above 0.5, the not-chosen rate drops by at least 0.20;
- no confirmed baseline tag is confirmed again;
- no reader from the baseline run takes part.

The candidate must also show zero factual-fidelity hard-gate failures and no author-sample-fit regression on the existing blind sets. The summary lists those checks but cannot run them.

Reads are correlated within a reader and within a case, so the bounds are optimistic. Freeze the rule before the first deciding read.

## Development use of nine briefs

Nine of these twelve briefs were used to develop the unreleased human-moves candidate rules: their v1.13.0 outputs were labeled sentence by sentence and the candidate was checked against the same briefs (see `docs/plans/human-moves-roadmap.md`). They are development cases from then on, not fresh evidence. A deciding run that claims to measure the candidate must use briefs the candidate was not developed on, or the three briefs that were never generated, plus new briefs written for the run.

## Secondary automated judge

`judge-instructions.md` and `judge-schema.json` add `committed-emphasis` and `unsubstitutable-specificity`. A test checks that `scripts/blind-judge-prompt.mjs` builds a prompt from this manifest and that `validateAdjudicationRecords` accepts records scored on all twelve dimensions. The full ingest and custody pipeline has not been run on this set. Prefer a judge from a different model family than the generator.
