# Agora discoverability and AI-agent readiness runtime

Load this compact runtime automatically whenever the publication surface is `INDEXABLE_PUBLIC` (public websites, landing pages, product pages, pricing pages, comparison pages, public blogs, guides, and public technical documentation). Never load or apply these rules to `WRITTEN_PRIVATE`, `PUBLIC_NON_INDEXABLE_WRITTEN`, or `SPOKEN_ONLY` deliverables.

Discoverability sits at priority 7 behind factual accuracy, audience fit, comprehension, voice, and argument. These practices improve eligibility, extraction, citation accuracy, and agent usability; they never guarantee ranking, citation, recommendation, or traffic.

## Two-layer design: protect human voice while feeding machines cleanly

Never flatten a hero or editorial opening into a robotic encyclopedia stub. Split the work cleanly:

- **First screen / opening lead:** optimize for human recognition, emotional stakes, and persuasion.
- **Body sections, answer blocks, comparison tables, and spec blocks:** carry explicit definitions, direct answers, chunk-resilient context, and unambiguous machine-parseable facts for search engines, answer engines, generative models, and autonomous AI agents.

## Layer A: Built-in prose architecture (always on for `INDEXABLE_PUBLIC`)

### 1. SEO: search intent, semantic headings, and information gain

- Match the reader's primary and secondary search intent (informational, commercial comparison, transactional, or technical lookup) from the opening structure onward.
- Build one clean semantic heading tree: single `H1`, descriptive `H2` sub-questions or decision blocks, and `H3` sub-points without skipping heading levels. Avoid vague mystery headings on search pages.
- Front-load discriminating nouns and comparisons in titles and headings without stuffing keywords.
- Prioritize **information gain** over consensus paraphrase: concrete numbers, exact decision thresholds, edge cases, failure modes, and honest `"Choose X when / choose Y when"` tradeoffs that a generic summary cannot replicate.

### 2. AEO: answer-first capsules and structured extraction

- Under informational `H1` titles and question-shaped `H2` headings, open with a crisp **40-to-70-word direct answer (BLUF capsule)** naming the canonical entity, the direct verdict or mechanism, and the main boundary condition before unpacking details.
- Use clean Markdown tables for multi-attribute comparisons, pricing tiers, and compatibility matrices, and numbered steps for procedures. Never pad prose with repetitive `**Bold Term:** sentence` bullet lists.

### 3. GEO: RAG chunk resilience and entity consistency

Retrieval and AI-search pipelines slice pages into ~200-to-500-word chunks, usually along `H2`/`H3` boundaries.

- **Zero orphaned section-opening pronouns:** never begin a new `H2` or `H3` section with `"It..."`, `"This..."`, `"That..."`, or `"They..."` pointing back to an earlier heading. Anchor the canonical entity name naturally in the section's opening sentence so the passage survives standalone extraction.
- **Canonical Entity-Attribute-Value naming:** keep one consistent brand, product, tier, and category name across the page instead of cycling vague synonyms (`the platform`, `our solution`, `this tool`) that break entity linking.
- **Co-located bounds and provenance:** keep metrics, denominators, explicit dates (`as of November 2026` rather than `recently`), scope conditions, and named primary sources inside the same passage as the claim they qualify.

### 4. AI-Agent readiness: unambiguous constraints and action contracts

Autonomous shopping, procurement, research, and coding agents parse public pages to verify fit against hard user constraints and choose actions. On commercial, product, pricing, financial, and technical pages, make every supplied operational constraint explicit and machine-parseable in visible copy or scannable tables:

- Exact category noun and primary operation (what the product or service actually is and does).
- Exact pricing, currency, billing unit, billing cadence, trial duration, card requirement, setup fees, and cancellation or refund rules.
- Eligibility, supported regions and languages, integrations, APIs, compliance or coverage limits, and explicit exclusions (`Does not support MySQL or MongoDB`).
- Exact CTA action and destination contract (`Start a 14-day trial`, `Request an Enterprise scoping call` with adjacent microcopy stating whether it opens a form or books immediately).

## Layer B: Optional machine-readable companion artifacts

Return ready-to-use visible copy only by default. Emit clearly separated companion blocks after the visible copy **only** when the user asks for a publishable web package, SEO metadata, structured data, or agent-discovery files:

1. **SEO Metadata Block:** Title tag, Meta description, suggested URL slug, and canonical entity summary.
2. **Schema.org JSON-LD Skeleton:** Eligible structured data (`Article`, `Product`/`Offer`, `SoftwareApplication`, `FAQPage`, `HowTo`, `Organization`) strictly mirroring visible page facts. Never invent ratings, review counts, URLs, prices, or publication dates; omit any field the brief does not supply.
3. **`llms.txt` / Agent Summary Block:** A compact Markdown summary (`Entity`, `Category`, `Core Capabilities`, `Pricing and Terms`, `Coverage and Exclusions`, `Primary Action`) derived strictly from visible page copy.
4. **Technical Publication Flags (when publication readiness is requested):** server-rendered HTML primary content, robots and AI-crawler access parity, canonical consistency, visible-to-JSON-LD parity, and accessible headings.

## Hard boundaries

- Never apply search scaffolding, metadata blocks, FAQ padding, or JSON-LD to private emails, internal memos, private decks, or spoken scripts.
- Never stuff keywords, add synthetic FAQs nobody asked for, invent statistics for apparent authority, or end every section with a miniature recap sentence.
