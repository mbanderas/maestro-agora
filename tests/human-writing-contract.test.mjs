import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import {
  CANONICAL_CONNECTIVES,
  CANONICAL_SIGNIFICANCE_TAILS,
  CANONICAL_TEMPLATE_PATTERNS,
  CONTROL_ROOM_TERMS,
  auditText,
} from "../scripts/style-audit-core.mjs";
import { GENERIC_AI_VOCABULARY } from "../scripts/voice/lexicon.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_ROOT = join(ROOT, "skills", "agora");
const REFERENCES = join(SKILL_ROOT, "references");
const read = (path) => readFile(join(ROOT, ...path.split("/")), "utf8");

const [skill, runtime, marketingRuntime, articleRuntime, articleExamples, conversionRuntime, science, voice, craft, canonical] = await Promise.all([
  read("skills/agora/SKILL.md"),
  read("skills/agora/references/agora-writing-runtime.md"),
  read("skills/agora/references/agora-marketing-runtime.md"),
  read("skills/agora/references/agora-article-runtime.md"),
  read("skills/agora/references/agora-article-examples.md"),
  read("skills/agora/references/agora-conversion-runtime.md"),
  read("skills/agora/references/agora-science.md"),
  read("skills/agora/references/agora-voice.md"),
  read("skills/agora/references/agora-craft.md"),
  read("skills/agora/references/human-voice-editing-reference.md"),
]);

test("the attached human-voice reference ships byte-for-byte as the canonical authority", () => {
  assert.equal(
    createHash("sha256").update(canonical).digest("hex"),
    "afc04c1f1f6fda707199d855ef74cd937c566eaa383a84ad3b09eea620223270",
  );
  assert.match(skill, /single canonical authority/);
  assert.match(skill, /human-voice-editing-reference\.md/);
});

test("no secondary reference carries a competing canonical list", async () => {
  const names = await readdir(REFERENCES);
  assert.equal(names.includes("anti-ai-writing-tells.md"), false);
  for (const name of names.filter((value) => value.endsWith(".md") && value !== "human-voice-editing-reference.md")) {
    const content = await readFile(join(REFERENCES, name), "utf8");
    assert.doesNotMatch(content, /^### AI-heavy vocabulary$/m, name);
    assert.doesNotMatch(content, /^### Stock templates and significance tails$/m, name);
  }
});

test("every canonical vocabulary item is a hard scanner rule", () => {
  const report = auditText(GENERIC_AI_VOCABULARY.map((word) => `The draft uses ${word}.`).join("\n"));
  for (const word of GENERIC_AI_VOCABULARY) {
    assert.ok(report.findings.some((item) => item.rule === `banned-vocabulary:${word}` && item.severity === "hard"), word);
  }
});

test("every canonical connective and significance tail is a hard scanner rule", () => {
  const text = [
    ...CANONICAL_CONNECTIVES.map((phrase) => `${phrase}, the team shipped.`),
    ...CANONICAL_SIGNIFICANCE_TAILS.map((phrase) => `The team shipped, ${phrase} the work.`),
  ].join("\n");
  const report = auditText(text);
  for (const phrase of CANONICAL_CONNECTIVES) assert.ok(report.findings.some((item) => item.rule === `banned-connective:${phrase}` && item.severity === "hard"), phrase);
  for (const phrase of CANONICAL_SIGNIFICANCE_TAILS) assert.ok(report.findings.some((item) => item.rule === `significance-tail:${phrase}` && item.severity === "hard"), phrase);
});

test("every canonical stock template has a strict scanner pattern", () => {
  const fixtures = [
    "It's important to note that the door is shut.",
    "It's worth mentioning that the door is shut.",
    "In today's fast-paced world, doors move quickly.",
    "In the ever-evolving landscape of doors, locks matter.",
    "In the realm of doors, locks matter.",
    "A testament to the design.",
    "Stands as a useful lock.",
    "Serves as a useful lock.",
    "Plays a pivotal role in access.",
    "Not only fast but also quiet.",
    "Whether you're buying or renting, compare the lock.",
    "From homes to offices, the lock has changed access.",
    "At its core, the lock closes.",
    "When it comes to locks, fit matters.",
    "Navigating the complexities of access takes time.",
    "Unlocking the potential of access takes time.",
    "Harnessing the power of access takes time.",
    "Paving the way for access takes time.",
    "Setting the stage for access takes time.",
    "Bringing locks to the forefront takes time.",
  ];
  assert.equal(fixtures.length, CANONICAL_TEMPLATE_PATTERNS.length);
  const report = auditText(fixtures.join("\n"));
  for (const [id] of CANONICAL_TEMPLATE_PATTERNS) assert.ok(report.findings.some((item) => item.rule === `banned-template:${id}` && item.severity === "hard"), id);
});

test("plain runtime is small, direct, strict, and ready-copy-only", () => {
  assert.ok(runtime.split(/\r?\n/).length <= 260);
  assert.doesNotMatch(runtime, /https?:\/\//);
  assert.doesNotMatch(runtime, /\bRule \[[A-Z]\]/);
  assert.match(runtime, /hard output rules, not density suggestions/);
  assert.match(runtime, /Review an ordinary sentence over 28 words for actual reading effort, not a numerical violation/);
  assert.match(runtime, /Keep a fluent longer sentence when its clauses belong together/);
  assert.match(runtime, /Return ready-to-use text first and by default/);
  assert.match(runtime, /Do not append a rationale/);
  for (const term of CONTROL_ROOM_TERMS) assert.ok(runtime.includes(term), term);
});

test("ordinary marketing, articles, and conversion load compact runtime files, not deep research", () => {
  assert.match(skill, /Use \[references\/agora-marketing-runtime\.md/);
  assert.match(skill, /ordinary `INFORM` article uses \[references\/agora-article-runtime\.md\]\(references\/agora-article-runtime\.md\) instead of the marketing runtime/);
  assert.match(marketingRuntime, /Use \[agora-article-runtime\.md\]\(agora-article-runtime\.md\) for article development/);
  assert.match(skill, /Use \[references\/agora-conversion-runtime\.md/);
  assert.match(skill, /do not load them for ordinary drafting/);
  assert.match(marketingRuntime, /The default register is `PLAIN`/);
  assert.match(conversionRuntime, /Use this compact overlay/);
});

test("technical subject words do not choose a specialized register", () => {
  assert.match(skill, /Topic alone never selects a specialized register/);
  assert.match(skill, /AI, software, data, security, or infrastructure product remains `PLAIN`/);
  assert.match(science, /Do not activate either modifier because the subject or product category includes AI, software, data, security, engineering, infrastructure/);
  assert.match(science, /An API guide is normally `INFORM \+ TECHNICAL`/);
});

test("register and both voice tiers resolve before argument planning", () => {
  assert.match(skill, /Select register and voice before planning/);
  assert.match(skill, /Task-only voice sketch/);
  assert.match(voice, /## Task-only voice sketches/);
  assert.match(voice, /With one or two samples, record cautious observations/);
  assert.match(voice, /never stored as a profile/i);
  assert.match(voice, /Never copy distinctive phrases, examples, facts, metaphors, slogans, anecdotes, or subject matter/);
  assert.doesNotMatch(voice, /Voice enters at \*\*level 6\*\*/);
});

test("forced rhythm generation is removed while diagnostics remain", () => {
  const generationSources = `${skill}\n${runtime}\n${marketingRuntime}\n${articleRuntime}\n${articleExamples}\n${craft}\n${voice}`;
  assert.doesNotMatch(generationSources, /include at least one sentence of 8 words or fewer and one of 25 or more/i);
  assert.doesNotMatch(generationSources, /aim for a coefficient of variation/i);
  assert.match(skill, /No instruction requires a 25-word sentence/);
  assert.match(skill, /Do not split a fluent sentence merely to meet a number/);
  assert.match(runtime, /Do not alternate long and short sentences mechanically or flatten an author's syntax/);
  assert.match(craft, /Numeric sentence-length and paragraph-shape measurements belong in `voice check` and optional diagnostics/);
  assert.match(voice, /Do not generate toward them/);
});

test("dash replacement recasts the sentence instead of substituting a hyphen", () => {
  assert.doesNotMatch(skill, /or plain hyphen/);
  assert.match(skill, /Never substitute a spaced hyphen \(` - `\) or a double hyphen for the dash/);
  assert.doesNotMatch(canonical, /Replace an em dash with[^.]*hyphen/);
});

test("a supplied limit is stated once and does not close plain copy by default", () => {
  assert.match(runtime, /State a supplied limit, unmeasured outcome, or caveat once, beside the statement it bounds/);
  assert.match(runtime, /In multi-paragraph `PLAIN` copy, do not make the limit the final sentence by default/);
  assert.match(runtime, /Keep the limit last when the brief, the genre, a specialist reference, a disclosure, or exact text places it there/);
  assert.match(science, /End on the supplied scientific limit/);
});

test("the say-it-once section targets observed habits, stays scoped, and licenses no invention", async () => {
  const section = runtime.slice(runtime.indexOf("## Say it once, in the writer's voice"), runtime.indexOf("## Apply every canonical anti-tell rule"));
  assert.ok(section.length > 200);
  assert.match(section, /^## Say it once, in the writer's voice/);
  assert.match(section, /In `PLAIN` work, state each supplied fact once/);
  assert.match(section, /a trailing clause that spells out a consequence the reader already draws/);
  assert.match(section, /do not refer to the source as "the account", "the notes", or "the brief"/);
  assert.match(section, /use "we" and "you" rather than a third-person report/);
  assert.match(section, /They never license an invented detail, opinion, or step/);
  assert.match(section, /A requested word range still binds: saying a fact once never takes the copy under its minimum/);
  assert.ok(section.split(/\s+/).length <= 270);
  // Teaching examples must be newly written, not phrases from the evaluation briefs.
  const promptDir = join(ROOT, "evals", "prospective", "human-read-v1.0.0", "prompts");
  const prompts = (await Promise.all((await readdir(promptDir)).map((name) => readFile(join(promptDir, name), "utf8")))).join("\n");
  for (const [, example] of runtime.matchAll(/\("([^"]{8,})"\)|\(", ([^"]+)"\)/g)) {
    if (example) assert.equal(prompts.includes(example), false, example);
  }
  for (const example of ["Nobody counted the visitors.", "by her estimate", "a late bus means a long wait"]) {
    assert.equal(prompts.includes(example), false, example);
    assert.ok(runtime.includes(example), example);
  }
  // Fragments, asides, and spoken turns stay gated on samples; no transition words are quoted.
  assert.doesNotMatch(section, /\b(?:Anyway|All that to say|Honestly)\b/);
  assert.doesNotMatch(section, /\b(?:fragment|aside|slang|typo)/i);
  // The closed-world and no-idiolect rules the section must not weaken remain.
  assert.match(skill, /Never invent a name, figure, quotation, outcome, credential, permission, URL, product behavior, destination, or intermediate step/);
  assert.match(skill, /Never invent an idiolect, personality, biography, opinion, quirk, error, or slang/);
});

test("limit wording and endings are merged into one paragraph with the v1.13.0 placement rule", () => {
  assert.match(runtime, /as a plain fact in the writer's own words/);
  assert.match(runtime, /Do not stack formal caveat sentences or add a note on how to read the evidence/);
  assert.match(runtime, /not on a general lesson or on tasks or questions for the reader the brief did not ask for/);
  assert.match(runtime, /Keep the limit last when the brief, the genre, a specialist reference, a disclosure, or exact text places it there/);
  assert.equal((runtime.match(/State a supplied limit, unmeasured outcome, or caveat once/g) ?? []).length, 1);
});

test("ready-copy output and factual fidelity remain hard requirements", () => {
  assert.match(skill, /Never invent a name, figure, quotation, outcome, credential, permission, URL, product behavior, destination, or intermediate step/);
  assert.match(skill, /Return one ready-to-use result by default/);
  assert.match(skill, /Do not expose internal planning/);
  assert.match(skill, /Apply fact checking, source review, claim review, permission review, disclosure review, compliance, legal review, or diligence only when the user asks/);
});
