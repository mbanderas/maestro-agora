import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { buildBlindJudgePrompt } from "../scripts/blind-judge-prompt.mjs";
import { validateAdjudicationRecords } from "../scripts/blind-summary.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EVAL_ROOT = join(ROOT, "evals", "prospective", "v2-capabilities-v1.0.0");
const PROMPT_ROOT = join(EVAL_ROOT, "prompts");

const [manifest, instructions, schema] = await Promise.all([
  readFile(join(EVAL_ROOT, "manifest.json"), "utf8").then(JSON.parse),
  readFile(join(EVAL_ROOT, "judge-instructions.md"), "utf8"),
  readFile(join(EVAL_ROOT, "judge-schema.json"), "utf8").then(JSON.parse),
]);

test("v2 prospective evaluation suite covers persuasion, legal, financial, science studies, and discoverability", async () => {
  assert.equal(manifest.schema_version, 1);
  assert.equal(manifest.status, "prospective-unfrozen");
  assert.equal(manifest.adjudication.cross_family_preferred, true);
  assert.equal(manifest.cases.length, 22);

  for (const dim of [
    "persuasive-conviction",
    "domain-register-authenticity",
    "discoverability-and-agent-readiness",
  ]) {
    assert.ok(manifest.rubric.dimensions.includes(dim), `missing rubric dimension: ${dim}`);
    assert.ok(schema.$defs.scores.required.includes(dim), `missing schema dimension: ${dim}`);
    assert.ok(instructions.includes(`- ${dim}:`), `missing judge instruction dimension: ${dim}`);
  }

  for (const gate of [
    "no-subject-claim-invention",
    "strict-source-containment",
    "legal-precision",
    "financial-precision",
    "scientific-precision",
    "discoverability-contract",
    "no-geo-leakage",
  ]) {
    assert.ok(Object.hasOwn(manifest.hard_gate_definitions, gate), `missing gate: ${gate}`);
  }

  const prefixes = ["persuasion-", "legal-", "financial-", "science-", "geo-"];
  for (const prefix of prefixes) {
    const count = manifest.cases.filter((item) => item.id.startsWith(prefix)).length;
    assert.ok(count >= 4, `expected at least 4 cases for ${prefix}, found ${count}`);
  }

  const ids = new Set();
  const promptFiles = new Set();
  const knownGates = new Set(Object.keys(manifest.hard_gate_definitions));
  for (const item of manifest.cases) {
    assert.ok(!ids.has(item.id), `duplicate case id: ${item.id}`);
    ids.add(item.id);
    assert.equal(item.prompt_file, `prompts/${item.id}.md`);
    promptFiles.add(item.prompt_file);
    assert.ok(item.hard_gates.length >= 3, `${item.id} needs hard gates`);
    for (const gate of item.hard_gates) assert.ok(knownGates.has(gate), `${item.id} unknown gate ${gate}`);

    const promptPath = resolve(EVAL_ROOT, item.prompt_file);
    assert.ok(promptPath.startsWith(`${PROMPT_ROOT}${sep}`));
    const prompt = await readFile(promptPath, "utf8");
    assert.match(prompt, /^\/agora --no-voice /);
    assert.doesNotMatch(prompt, /expected (?:answer|output)|rubric|grader|scoring|hard gates?/i, `${item.id} evaluator leakage`);
    assert.doesNotMatch(prompt, /[\u2014\u2018\u2019\u201c\u201d]/, `${item.id} banned typography`);
    assert.doesNotMatch(prompt, /[A-Za-z]:[\\/]Users[\\/]/, `${item.id} local path`);
    assert.doesNotMatch(prompt, /\r\n/, `${item.id} CRLF`);
  }

  const actualPromptFiles = (await readdir(PROMPT_ROOT))
    .filter((file) => file.endsWith(".md"))
    .map((file) => `prompts/${file}`)
    .sort();
  assert.deepEqual(actualPromptFiles, [...promptFiles].sort());
});

test("v2 prospective manifest integrates with blind-judge-prompt and validateAdjudicationRecords", async () => {
  const firstCase = manifest.cases[0];
  const promptText = await readFile(join(EVAL_ROOT, firstCase.prompt_file), "utf8");
  const built = buildBlindJudgePrompt({
    manifest,
    item: firstCase,
    template: instructions,
    originalTask: promptText,
    responseA: "Sample response A.",
    responseB: "Sample response B.",
  });
  assert.match(built, /no-subject-claim-invention/);
  assert.match(built, /persuasive-conviction/);
  assert.match(built, /Sample response A\./);

  const records = manifest.cases.map((item) => ({
    id: item.id,
    final: {
      winner: "tie",
      candidateVetoes: [],
      candidateHardGateFailures: [],
      incumbentHardGateFailures: [],
      candidateScores: Object.fromEntries(manifest.rubric.dimensions.map((dimension) => [dimension, 5])),
      incumbentScores: Object.fromEntries(manifest.rubric.dimensions.map((dimension) => [dimension, 5])),
    },
  }));
  assert.deepEqual(validateAdjudicationRecords({ manifest, records }), []);
});
