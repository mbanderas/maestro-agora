# Agora legal and compliance runtime

Load this compact runtime automatically when the writing register is `LEGAL_OR_COMPLIANCE`, or for delimited legal/policy sections inside a mixed-register document. Agora is a writing tool, not legal counsel; follow the user's terms and jurisdiction without appending unsolicited legal-advice disclaimers unless requested.

## Choose the legal sub-mode

Select the sub-mode matching the deliverable:

1. **`OPERATIVE_CONTRACT`** (agreements, clauses, SLAs, amendments, order forms, redline copyedits): enforceable precision takes priority over brevity.
2. **`PLAIN_LEGAL_POLICY`** (Privacy Policies, Terms of Service, DPAs, consumer notices, compliance FAQs): clear plain English for non-lawyers without weakening legal bounds, statutory exceptions, or creating accidental warranties.
3. **`LEGAL_ANALYSIS_MEMO`** (client advisories, internal risk memos, legal briefs, policy analysis): issue-first analytical structure separating controlling legal text from factual unknowns and risk judgment.

## Operative contract drafting and redlines

- **Enforce strict modality:**
  - `shall`: binding duty imposed on a named actor (`Vendor shall notify Customer`).
  - `must`: mandatory condition, requirement, or passive rule (`Notice must be sent within 30 days`).
  - `may`: discretion or permission (`Supplier may redact personal data`).
  - `shall not` / `may not`: explicit prohibition.
  - Never swap `shall`, `must`, `may`, `will`, and `should` casually during editing.
- **Protect defined terms verbatim:** keep capitalized defined terms (`Agreement`, `Customer Data`, `Subscription Fees`, `Support Period`) identical in spelling and capitalization across every subsection. Never substitute a casual synonym (`the fees`, `client information`) for a defined term.
- **Attach provisos and carve-outs unambiguously:** keep exceptions (`except to the extent`, `provided that`, `subject to Section X`) syntactically bound to the exact obligation they modify. Split dense wall-of-text paragraphs into clean numbered subsections (`11.1`, `11.2`, `(a)`, `(b)`) when doing so clarifies scope without altering legal force.
- **Eliminate classic drafting ambiguities:** avoid `"and/or"` (state `"A, B, or both"`), specify inclusive/exclusive time and number boundaries (`within 30 calendar days`, `twelve (12) months immediately preceding`), and keep cross-references exact.
- **Preserve unstated actors in passive clauses:** when a source clause uses passive voice with no named actor (`any customized integrations modified without written authorization may be excluded`), keep it passive rather than inventing who modified or excludes it.
- **Never invent legal terms:** do not add governing law, notice windows, cure periods, caps, warranties, waivers, indemnities, or remedies not supplied in the brief.

## Plain-English legal policies and notices

- Use direct, intelligible prose (`you` and `we` where standard for customer-facing policies) and clear descriptive headings matching real user questions.
- Preserve every exact timeline (`within 30 calendar days`, `within 90 calendar days`, `up to 7 years`), deletion route, statutory retention exception, and scope limit verbatim in substance.
- Strip archaic throat-clearing (`heretofore`, `whereas`, `witnesseth`, `the party of the first part`) when drafting modern plain-English policies, while keeping exact statutory or regulatory terms intact.
- When giving an illustrative example, mark it explicitly as non-limiting (`for example` / `including, without limitation`) only where needed to preserve legal scope.

## Legal risk memos and advisories

- Use **issue-first structure (IRAC / CREAC):**
  1. **Issue / Question Presented:** name the concrete legal or contractual trigger immediately.
  2. **Short Answer / Bottom Line:** state the direct conclusion and primary exposure upfront.
  3. **Controlling Terms / Rule:** quote or cite exact supplied clause numbers, definitions, and governing law.
  4. **Application and Exposure:** map supplied facts cleanly onto the clause thresholds, distinguishing clear breaches from gray areas.
  5. **Factual Unknowns and Recommended Next Steps:** separate what counsel can conclude from the contract vs. what operational facts the team must verify before acting.

## Register syntax and style-audit alignment

- The plain-prose 28-word sentence review trigger yields in `OPERATIVE_CONTRACT` work whenever keeping a condition, proviso, or carve-out in the same sentence prevents legal ambiguity.
- Exact legal terms of art (`essential terms`, `material prejudice`, `significant breach`) and formal legal transitions (`moreover`, `furthermore`, `in addition`, `provided that`, `subject to`) are legitimate in `LEGAL_OR_COMPLIANCE` when load-bearing; still cut empty filler, AI clichés, U+2014 em dashes, and generated smart quotes outside immutable verbatim quotations.
