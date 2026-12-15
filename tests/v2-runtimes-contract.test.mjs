import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  CANONICAL_CONNECTIVES,
  CANONICAL_SIGNIFICANCE_TAILS,
} from "../scripts/style-audit-core.mjs";
import { GENERIC_AI_VOCABULARY } from "../scripts/voice/lexicon.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFile(join(ROOT, ...path.split("/")), "utf8");
const words = (text) => text.trim().split(/\s+/u).filter(Boolean).length;

const [
  skill,
  writingRuntime,
  humanVoiceRuntime,
  craftRuntime,
  legalRuntime,
  financialRuntime,
  scienceRuntime,
  discoverabilityRuntime,
  articleRuntime,
  marketingRuntime,
  canonical,
] = await Promise.all([
  read("skills/agora/SKILL.md"),
  read("skills/agora/references/agora-writing-runtime.md"),
  read("skills/agora/references/agora-human-voice-runtime.md"),
  read("skills/agora/references/agora-craft-runtime.md"),
  read("skills/agora/references/agora-legal-runtime.md"),
  read("skills/agora/references/agora-financial-runtime.md"),
  read("skills/agora/references/agora-science-runtime.md"),
  read("skills/agora/references/agora-discoverability-runtime.md"),
  read("skills/agora/references/agora-article-runtime.md"),
  read("skills/agora/references/agora-marketing-runtime.md"),
  read("skills/agora/references/human-voice-editing-reference.md"),
]);

test("agora-human-voice-runtime stays synced to every canonical ban without detector or research bloat", () => {
  const lower = humanVoiceRuntime.toLowerCase();
  for (const word of GENERIC_AI_VOCABULARY) {
    assert.ok(lower.includes(word.toLowerCase()), `human-voice runtime missing banned word: ${word}`);
  }
  for (const phrase of CANONICAL_CONNECTIVES) {
    assert.ok(lower.includes(phrase.toLowerCase()), `human-voice runtime missing connective: ${phrase}`);
  }
  for (const tail of CANONICAL_SIGNIFICANCE_TAILS) {
    assert.ok(lower.includes(tail.toLowerCase()), `human-voice runtime missing significance tail: ${tail}`);
  }
  for (const modernTell of [
    "X is no longer Y. It is Z.",
    "It's not about X. It's about Y.",
    "Staccato micro-fragment chains",
    "Modern epistemic crutches",
    "Naming the source as a document",
    "Obvious-consequence",
    "The container-vs-content test",
    "Deliverable self-narration, redundant packaging, and prompt-brief echoing",
    "Cut modifier piles and redundant doubling",
    "Never echo production constraints into visible copy",
    "Expand internal shorthand and tie technical details to reader action",
    "Before and after: cutting packaging word salad",
  ]) {
    assert.ok(humanVoiceRuntime.includes(modernTell), `human-voice runtime missing 2026 tell: ${modernTell}`);
  }
  assert.doesNotMatch(humanVoiceRuntime, /https?:\/\//);
  assert.doesNotMatch(humanVoiceRuntime, /Detector-Panel Protocol|Reusable LLM Editing Prompt|arxiv\.org/i);
  assert.ok(words(humanVoiceRuntime) < words(canonical) * 0.25, "compact human-voice runtime must stay under 25% of full canonical reference");
});

test("core runtimes separate production constraints from visible copy and block packaging fluff", () => {
  assert.match(writingRuntime, /Separate \*\*reader copy inputs\*\*[\s\S]+from \*\*production constraints\*\*/);
  assert.match(writingRuntime, /plain-English/);
  assert.match(writingRuntime, /easy-to-read/);
  assert.match(writingRuntime, /Never announce a document's language or readability in its own title/);
  assert.match(humanVoiceRuntime, /plain-English/);
  assert.match(humanVoiceRuntime, /easy-to-read/);
  assert.match(writingRuntime, /Make every modifier earn its slot/);
  assert.match(writingRuntime, /do not compress metrics into unexplained specialist abbreviations/);
  assert.match(marketingRuntime, /Client deliverables, decks, wrap-ups, and handovers/);
  assert.match(marketingRuntime, /separate what runs automatically from what the client or their developer needs to edit/);
  assert.match(skill, /Cut deliverable self-narration, stacked or redundant modifiers, echoed prompt constraints/);
});

test("agora-craft-runtime restores emotional persuasion and dual brief modes to ordinary SELL work", () => {
  assert.match(skill, /\[references\/agora-craft-runtime\.md\]\(references\/agora-craft-runtime\.md\)/);
  assert.match(writingRuntime, /CLOSED_WORLD_STRICT/);
  assert.match(writingRuntime, /PERSUASION_FULL/);
  assert.match(writingRuntime, /Five positive human-writing mechanics/);
  for (const required of [
    "PERSUASION_FULL",
    "CLOSED_WORLD_STRICT",
    "Felt texture of a real failure",
    "Recognition through a named situation",
    "Relief through resolved ambiguity",
    "Agency through reversibility",
    "Tension inside a real constraint",
    "Big Idea",
    "Awareness and claim saturation",
    "Compose heroes as one distributed argument",
    "Never recite the hero's exact sentences a second time",
    "Match promise grammar and specificity",
    "Cold outbound emails",
  ]) {
    assert.ok(craftRuntime.toLowerCase().includes(required.toLowerCase()), `craft runtime missing: ${required}`);
  }
  assert.doesNotMatch(craftRuntime, /https?:\/\//);
  assert.doesNotMatch(craftRuntime, /\bRule \[[A-Z]\]/);
});

test("multi-domain runtimes cover legal, financial, science studies, and expanded blog genres", () => {
  // Legal
  for (const item of ["OPERATIVE_CONTRACT", "PLAIN_LEGAL_POLICY", "LEGAL_ANALYSIS_MEMO", "`shall`", "`must`", "`may`", "IRAC / CREAC", "passive voice"]) {
    assert.ok(legalRuntime.includes(item), `legal runtime missing: ${item}`);
  }
  assert.match(legalRuntime, /without appending unsolicited legal-advice disclaimers/);

  // Financial
  for (const item of ["CORPORATE_REPORTING", "MARKET_AND_MACRO", "PERSONAL_FINANCE_AND_ADVISORY", "FINTECH_AND_PRODUCT_FINANCE", "Basis points", "Percentage points", "GAAP and non-GAAP parity", "APY", "APR", "nominal vs. real"]) {
    assert.ok(financialRuntime.includes(item), `financial runtime missing: ${item}`);
  }
  assert.match(financialRuntime, /do not append unsolicited investment-advice disclaimers/);

  // Science & Technical
  for (const item of ["PRIMARY_STUDY_WRITING", "SCIENCE_COMMUNICATION", "TECHNICAL_DOCS", "Methods", "Results", "Discussion / Conclusions", "Peer-review rebuttals", "Zero interpretation, advocacy, or Discussion bleed", "statistically significant"]) {
    assert.ok(scienceRuntime.includes(item), `science runtime missing: ${item}`);
  }

  // Expanded blog/editorial genres
  for (const item of ["Opinion and thought-leadership essays", "Practical how-to and tactical guides", "Newsletters and founder notes", "Reported features and product-led editorial"]) {
    assert.ok(articleRuntime.includes(item), `article runtime missing genre: ${item}`);
  }

  // Mixed-register & auto-routing in SKILL.md
  assert.match(skill, /Infer job, register, brief mode, surface, and voice automatically/);
  assert.match(skill, /section-level register overrides in mixed-register documents/);
  assert.match(skill, /`FINANCIAL`/);
});

test("discoverability runtime covers SEO, AEO, GEO/RAG, AI-agent readiness, and strict surface isolation", () => {
  for (const item of [
    "INDEXABLE_PUBLIC",
    "WRITTEN_PRIVATE",
    "SPOKEN_ONLY",
    "Two-layer design",
    "SEO:",
    "AEO:",
    "40-to-70-word direct answer",
    "GEO:",
    "Zero orphaned section-opening pronouns",
    "AI-Agent readiness",
    "Schema.org JSON-LD Skeleton",
    "`llms.txt`",
    "Never apply search scaffolding",
  ]) {
    assert.ok(discoverabilityRuntime.includes(item), `discoverability runtime missing: ${item}`);
  }
  assert.doesNotMatch(discoverabilityRuntime, /https?:\/\//);
});

test("all new runtime files use LF endings and contain zero banned typography", () => {
  for (const [name, content] of [
    ["agora-human-voice-runtime.md", humanVoiceRuntime],
    ["agora-craft-runtime.md", craftRuntime],
    ["agora-legal-runtime.md", legalRuntime],
    ["agora-financial-runtime.md", financialRuntime],
    ["agora-science-runtime.md", scienceRuntime],
    ["agora-discoverability-runtime.md", discoverabilityRuntime],
  ]) {
    assert.doesNotMatch(content, /\r\n/, `${name} has CRLF`);
    assert.doesNotMatch(content, /[\u2014\u2018\u2019\u201c\u201d]/, `${name} has banned typography`);
  }
});
