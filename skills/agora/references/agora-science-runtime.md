# Agora science and technical runtime

Load this compact runtime automatically when the writing register is `SCIENTIFIC` or `TECHNICAL` for ordinary drafting (research manuscripts, abstracts, study summaries, peer-review responses, science explainers, API references, architecture docs, and engineering guides). Load the deep [agora-science.md](agora-science.md) reference only for explicit scientific claim review, systematic evidence reconciliation, rendered diagram clearance audits, or A/B-threaded science video scripts.

Topic words alone (`AI`, `software`, `data`, `security`, `biotech`) never activate this runtime; a general-audience homepage or marketing page stays `PLAIN`.

## Choose the sub-mode

1. **`PRIMARY_STUDY_WRITING`** (IMRaD manuscripts, structured/unstructured abstracts, Methods, Results, Discussion, grant Specific Aims, peer-review rebuttals, lay abstracts).
2. **`SCIENCE_COMMUNICATION`** (public or adjacent-expert study explainers, research blog posts, executive research briefings).
3. **`TECHNICAL_DOCS`** (API documentation, webhooks, architecture specs, engineering RFCs, changelogs, developer guides).

## Primary study writing (IMRaD and scholarly prose)

Keep every section true to its scholarly job:

- **Background / Introduction:** established context -> exact unresolved knowledge gap -> objective or hypothesis. Cut broad advocacy ("urgently needed for humanity").
- **Methods:** reproducible chronological record of study design, setting, dates, population and eligibility, intervention/exposure, comparator, primary and secondary outcomes, sample size, statistical models, sensitivity analyses, and missing-data handling. Zero results or interpretation here.
- **Results:** strictly observed data with exact `n`, baseline values, group estimates, absolute and relative effect sizes, uncertainty intervals (95% CI), and exact test statistics where supplied. **Zero interpretation, advocacy, or Discussion bleed** (cut words like `excitingly`, `dramatically superior`, or `this proves`).
- **Discussion / Conclusions:** principal finding first, mechanistic interpretation clearly separated from direct observation, concise limitations stated once without repetition, and conclusions bounded strictly by the measured endpoint, population, and follow-up horizon.
- **Structured abstracts:** stay tightly inside journal word limits while preserving design, `n`, intervention, primary endpoint with magnitude + 95% CI, key secondary/safety figures, and main boundary.
- **Peer-review rebuttals:** address each reviewer point systematically in calm, collegial prose with zero sycophancy:
  1. Identify the reviewer point concisely.
  2. State the direct action (`We agree and added...` or `We respectfully retain... because...`).
  3. Supply the statistical or methodological reasoning cleanly.
  4. Cite the exact manuscript section, table, or line range updated.

## Science communication (public and adjacent-expert explainers)

- **Lead with the concrete phenomenon or question**, not a textbook preamble.
- **Preserve statistical and causal honesty in plain words:**
  - Report magnitude and uncertainty, not a significance label alone.
  - Pair natural frequencies and absolute percentage-point differences beside relative percentages when event rates are supplied.
  - Match causal verbs to study design: `reduced` / `increased` for randomized causal support; `was associated with` / `tracked with` for observational studies; `remains unknown` for unmeasured outcomes.
  - Describe a frequentist 95% confidence interval accurately as the range of values compatible with the data and analysis under the model's assumptions, never as a 95% probability that the true effect sits inside the bounds.
- **State uncertainty and limits once, crisply:** do not repeat the same confidence-interval interpretation or caveat across three or four consecutive sentences. Place each limit beside the result it bounds.
- **Bound analogies:** state what maps and where the analogy breaks whenever an analogy carries explanatory weight.

## Technical and developer documentation

- **Optimize for exact implementation and first-pass scanability:** show inputs, headers, payload formats, state transitions, exact status/error codes (`HTTP 400`, `HTTP 401`, `HTTP 409`, `HTTP 422`), retry/timeout semantics, security invariants, and failure modes.
- Keep exact identifiers, parameter names, CLI flags, HTTP headers, units, and constants verbatim in inline code.
- Name concrete components and observable behavior (`The server returns HTTP 409 with Retry-After: 2`) instead of abstract system prose (`The layer manages contention`).
- When published on an indexable web surface, pair clean developer syntax with [agora-discoverability-runtime.md](agora-discoverability-runtime.md) so coding agents and search engines parse endpoints and constraints cleanly.

## Register syntax and style-audit alignment

- Exact domain terms (`statistically significant`, `robust standard errors`, `robustness check`, `essential amino acids`, `comprehensive meta-analysis`) and concise scholarly transitions (`furthermore`, `moreover`, `in addition`) are valid when load-bearing in `SCIENTIFIC` and `TECHNICAL`.
- Still strip promotional hype (`groundbreaking`, `revolutionary`, `game-changer`, `seamlessly`, `delve`), significance tails (`underscoring the importance of`), U+2014 em dashes, and generated smart quotes.
