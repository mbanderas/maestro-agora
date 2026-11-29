import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { buildBlindJudgePrompt } from "../scripts/blind-judge-prompt.mjs";
import { validateAdjudicationRecords } from "../scripts/blind-summary.mjs";
import { diffFacts } from "../scripts/fact-lock-diff.mjs";
import { buildPacket, exportBriefs, formatDifferences, isInside, planPacket, readerBrief, readerOrder, straightenQuotes } from "../scripts/human-read.mjs";
import { confirmedTags, summarizeReads, upperBound } from "../scripts/human-read-stats.mjs";
import { tallyMarks } from "../scripts/mark-tally.mjs";
import { auditText } from "../scripts/style-audit-core.mjs";

// Registered through tests/blind-summary.test.mjs so the locked package.json
// test list does not change.

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EVAL_ROOT = join(ROOT, "evals", "prospective", "human-read-v1.0.0");
const MANIFEST_PATH = join(EVAL_ROOT, "manifest.json");
const manifest = JSON.parse(await readFile(MANIFEST_PATH, "utf8"));
const schema = JSON.parse(await readFile(join(EVAL_ROOT, "judge-schema.json"), "utf8"));
const judgeInstructions = await readFile(join(EVAL_ROOT, "judge-instructions.md"), "utf8");

test("human-read pack is prospective, human-led, and not release evidence", async () => {
  assert.equal(manifest.status, "prospective-unfrozen");
  assert.equal(Object.hasOwn(manifest, "release_gates"), false);
  assert.equal(manifest.human_read.primary_signal, true);
  assert.equal(manifest.human_read.controls.storage, "outside-repository");
  assert.equal(manifest.adjudication.role, "secondary-signal");
  assert.deepEqual(manifest.generation_contract.pass_to_model, ["prompt_file"]);
  assert.ok(manifest.generation_contract.never_pass_to_model.includes("human controls"));
  const locks = JSON.parse(await readFile(join(ROOT, "evals", "releases", "locks.json"), "utf8"));
  assert.equal(locks.releases.some((entry) => entry.path.includes("human-read")), false);
});

test("cases are unique, gated, and cover short-form and long-form channels", async () => {
  assert.equal(manifest.cases.length, 12);
  const gates = new Set(Object.keys(manifest.hard_gate_definitions));
  const ids = new Set();
  for (const item of manifest.cases) {
    assert.ok(!ids.has(item.id), item.id);
    ids.add(item.id);
    assert.equal(item.prompt_file, `prompts/${item.id}.md`);
    for (const gate of item.hard_gates) assert.ok(gates.has(gate), `${item.id}: ${gate}`);
    const promptPath = resolve(EVAL_ROOT, item.prompt_file);
    assert.ok(promptPath.startsWith(`${join(EVAL_ROOT, "prompts")}${sep}`));
    const prompt = await readFile(promptPath, "utf8");
    assert.match(prompt, /^\/agora /);
    assert.match(prompt, /Do not invent/);
    assert.equal(auditText(prompt).findings.some((finding) => finding.rule === "u+2014" || finding.rule === "smart-quote"), false, item.id);
  }
  const files = await readdir(join(EVAL_ROOT, "prompts"));
  assert.equal(files.length, manifest.cases.length);
  for (const id of ["unequal-facts-blurb", "three-limits-update"]) assert.ok(ids.has(id), id);
});

test("judge schema and instructions match the manifest rubric, including the two new dimensions", () => {
  assert.deepEqual(Object.keys(schema.$defs.scores.properties).sort(), [...manifest.rubric.dimensions].sort());
  assert.deepEqual([...schema.$defs.scores.required].sort(), [...manifest.rubric.dimensions].sort());
  for (const dimension of manifest.rubric.dimensions) assert.match(judgeInstructions, new RegExp(`- ${dimension}:`));
  assert.match(judgeInstructions, /A fact the task marks as optional is not a preservation requirement/);
  assert.match(judgeInstructions, /Do not reward invented specificity/);
  assert.match(judgeInstructions, /Do not infer authorship or use detector scores/);
});

test("packet plan is deterministic for a seed and hides the source", () => {
  const ids = manifest.cases.map((item) => item.id);
  const first = planPacket(ids, "seed-1");
  assert.deepEqual(planPacket(ids, "seed-1"), first);
  assert.deepEqual(first.map((entry) => entry.id).sort(), [...ids].sort());
  assert.ok(first.some((entry) => entry.a === "agora") && first.some((entry) => entry.a === "control"));
  assert.ok(first.every((entry) => /^case-\d{2}$/.test(entry.label)));
});

test("packet build keeps the key outside the packet and labels pieces only A and B", async () => {
  const root = await mkdtemp(join(tmpdir(), "agora-human-read-"));
  try {
    const agoraDir = join(root, "agora");
    const controlsDir = join(root, "controls");
    await mkdir(agoraDir);
    await mkdir(controlsDir);
    for (const item of manifest.cases) {
      await writeFile(join(agoraDir, `${item.id}.md`), `Machine piece for ${item.id}.\n`, "utf8");
      await writeFile(join(controlsDir, `${item.id}.md`), `Person piece for ${item.id}.\n`, "utf8");
    }
    const outDir = join(root, "packet");
    await assert.rejects(buildPacket({ manifestPath: MANIFEST_PATH, agoraDir, controlsDir, outDir, keyPath: join(outDir, "key.json"), seed: "s" }), /outside the reading packet/);
    const keyPath = join(root, "key.json");
    const result = await buildPacket({ manifestPath: MANIFEST_PATH, agoraDir, controlsDir, outDir, keyPath, seed: "s" });
    assert.equal(result.cases, 12);
    const files = (await readdir(outDir)).sort();
    assert.equal(files.includes("key.json"), false);
    assert.deepEqual(files.filter((file) => file.startsWith("reads-")), ["reads-r1.json", "reads-r2.json", "reads-r3.json"]);
    const orders = await Promise.all([1, 2, 3].map(async (reader) => JSON.parse(await readFile(join(outDir, `reads-r${reader}.json`), "utf8")).reads.map((read) => read.case)));
    assert.ok(orders.every((order) => order.length === 12 && new Set(order).size === 12));
    assert.ok(new Set(orders.map((order) => order.join(","))).size > 1, "readers should get different case orders");
    const firstRead = JSON.parse(await readFile(join(outDir, "reads-r1.json"), "utf8")).reads[0];
    assert.deepEqual(Object.keys(firstRead).sort(), ["case", "machine_confidence", "machine_guess", "publish", "tags", "why_not_other"]);
    const key = JSON.parse(await readFile(keyPath, "utf8"));
    assert.equal(key.controls_format_constrained, true);
    for (const name of files.filter((file) => file.startsWith("case-"))) {
      const text = await readFile(join(outDir, name), "utf8");
      assert.doesNotMatch(text, /\bagora\b|\bcontrols?\b/i, name);
      assert.doesNotMatch(text, /gave .* away/i, name);
      assert.match(text, /## Piece A/);
      assert.match(text, /## Piece B/);
      assert.match(text, /Which piece would you publish under your name, and why not the other one\?/);
      assert.match(text, /Optional: which piece, if either, do you think was machine-written/);
    }
    assert.deepEqual(readerOrder(["a", "b", "c"], "s", 1), readerOrder(["a", "b", "c"], "s", 1));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("key placement allows siblings of the packet but not paths inside it", () => {
  assert.equal(isInside("/tmp/run/packet", "/tmp/run/packet/key.json"), true);
  assert.equal(isInside("/tmp/run/packet", "/tmp/run/packet-key.json"), false);
  assert.equal(isInside("/tmp/run/packet", "/tmp/run/key.json"), false);
});

test("format checks flag mechanical giveaways and quotes are straightened", () => {
  assert.equal(straightenQuotes("\u201cYes,\u201d she said. It\u2019s fine."), "\"Yes,\" she said. It's fine.");
  const differing = formatDifferences("Plain text with no dashes at all here.", "## Heading\n\nA line \u2014 with a dash and **bold**.");
  assert.deepEqual(differing.flags.sort(), ["bold", "em_dashes", "headings"]);
  const matching = formatDifferences("One short paragraph of copy.", "Another short paragraph of copy.");
  assert.deepEqual(matching.flags, []);
  assert.ok(formatDifferences("word ".repeat(100), "word ".repeat(40)).flags.includes("length"));
});

test("control-writer briefs carry the format note and no skill invocation", async () => {
  const root = await mkdtemp(join(tmpdir(), "agora-human-read-briefs-"));
  try {
    assert.equal(await exportBriefs({ manifestPath: MANIFEST_PATH, outDir: root }), 12);
    const brief = await readFile(join(root, "bakery-decision-post.md"), "utf8");
    assert.doesNotMatch(brief, /\/agora/);
    assert.match(brief, /Use straight quotes and no em dashes/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("existing blind judge tooling accepts the twelve-dimension manifest", async () => {
  const item = manifest.cases.find((candidate) => candidate.id === "three-limits-update");
  const prompt = buildBlindJudgePrompt({
    manifest,
    item,
    template: judgeInstructions,
    originalTask: await readFile(join(EVAL_ROOT, item.prompt_file), "utf8"),
    responseA: "First response.",
    responseB: "Second response.",
  });
  assert.match(prompt, /- limits-preserved-once: /);
  assert.match(prompt, /- committed-emphasis: /);
  assert.doesNotMatch(prompt, /\{\{[A-Z_]+\}\}/);
  const scores = Object.fromEntries(manifest.rubric.dimensions.map((dimension) => [dimension, 4]));
  const records = manifest.cases.map((entry) => ({
    id: entry.id,
    final: { winner: "tie", candidateVetoes: [], candidateHardGateFailures: [], incumbentHardGateFailures: [], candidateScores: scores, incumbentScores: scores },
  }));
  assert.deepEqual(validateAdjudicationRecords({ manifest, records }), []);
});

test("fact-lock diff stays quiet on a faithful draft of a real brief", async () => {
  const brief = await readFile(join(EVAL_ROOT, "prompts", "three-limits-update.md"), "utf8");
  const draft = [
    "Hello all,",
    "",
    "This summer we tried something new: a shared watering rota, with each of you taking one evening a fortnight. Members logged 41 of the 48 slots.",
    "",
    "The tomato beds filled the weekly food bank box every week from July to September. The summer was wetter than last year, so the rota cannot take all the credit, and since nobody weighed the harvest we have no comparison with last year in kilograms. We also have not tried the rota in a dry summer yet.",
    "",
    "I want to keep it next year. Please sign up again at the meeting on 12 October.",
    "",
    "Sana Iqbal",
  ].join("\n");
  const report = diffFacts(brief, draft);
  assert.deepEqual(report.new_in_draft, { numbers: [], names: [] });
  assert.equal(report.review_needed, false);
});

test("mark tally reports marks per 100 words by piece and arm, checks quotes, and counts labels", () => {
  const key = { pieces: [
    { code: "P01", arm: "b", id: "x", words: 100 },
    { code: "P02", arm: "n", id: "x", words: 50 },
    { code: "P03", arm: "b", id: "y", words: 200 },
  ] };
  const pieces = {
    P01: "The bus was late, so a miss means a wait. We went home.",
    P02: "The bus was late. We went home.",
    P03: "Here is what changed. Nothing else did.",
  };
  const marks = [
    { piece: "P01", verdict: "do_not_publish", marks: [
      { quote: "so a miss means a wait", label: "Obvious so tail" },
      { quote: "so a miss means a wait", label: "duplicate quote is ignored" },
      { quote: "text that is not in the piece", label: "invented quote" },
    ] },
    { piece: "P02", verdict: "publish", marks: [{ quote: "We went home.", label: "obvious so tail" }] },
    { piece: "P09", marks: [] },
  ];
  const report = tallyMarks({ key, marks, pieces });
  const byCode = Object.fromEntries(report.per_piece.map((piece) => [piece.code, piece]));
  assert.equal(byCode.P01.marks, 1);
  assert.equal(byCode.P01.marks_per_100_words, 1);
  assert.equal(byCode.P02.marks_per_100_words, 2);
  assert.equal(report.arms.b.pieces, 1);
  assert.equal(report.arms.n.marks, 1);
  assert.equal(report.arms.n.publish, 1);
  assert.deepEqual(report.labels[0], { label: "obvious so tail", pieces: 2, briefs: 1, arms: { b: 1, n: 1 } });
  assert.ok(report.problems.some((problem) => /quote not found in piece/.test(problem)));
  assert.ok(report.problems.some((problem) => /unknown piece code: P09/.test(problem)));
  assert.ok(report.problems.some((problem) => /P03: no marks file/.test(problem)));
});

test("reader briefs drop the skill invocation and keep the task", () => {
  assert.equal(readerBrief("/agora --no-voice Write a post."), "Write a post.");
  assert.equal(readerBrief("/agora inform Write an article."), "Write an article.");
  assert.equal(readerBrief("Write an email."), "Write an email.");
});

test("baseline summary reports rate, bound, guesses, and reasons without a decision", () => {
  const key = { cases: [
    { label: "case-01", id: "x", a: "agora" },
    { label: "case-02", id: "y", a: "control" },
  ] };
  const small = summarizeReads({ manifest, key, readsFiles: [{ reader: "r1", prior_exposure: false, reads: [
    { case: "case-01", publish: "B", why_not_other: "A wraps up with a tidy lesson.", machine_guess: "A", machine_confidence: 4, tags: ["Tidy close"] },
    { case: "case-02", publish: "B", why_not_other: "A is vague.", machine_guess: "A", tags: [] },
  ] }] });
  assert.equal(small.mode, "baseline");
  assert.equal(small.decision, null);
  assert.equal(small.reads, 2);
  assert.equal(small.agora_not_chosen, 1);
  assert.equal(small.agora_not_chosen_rate, 0.5);
  assert.equal(small.machine_guesses, 2);
  assert.equal(small.machine_guess_correct, 1);
  assert.deepEqual(small.agora_not_chosen_reasons, [{ id: "x", reader: "r1", why_not_other: "A wraps up with a tidy lesson.", tags: ["tidy close"] }]);
  assert.deepEqual(small.control_not_chosen_reasons, [{ id: "y", reader: "r1", why_not_other: "A is vague.", tags: [] }]);

  const exposed = summarizeReads({ manifest, key, readsFiles: [{ reader: "r2", prior_exposure: true, reads: [] }] });
  assert.deepEqual(exposed.excluded_readers, ["r2"]);
  assert.throws(() => summarizeReads({ manifest, key, readsFiles: [{ reader: "r", prior_exposure: false, reads: [{ case: "case-01", publish: "" }] }] }), /publish must be A or B/);
  assert.throws(() => summarizeReads({ manifest, key, readsFiles: [{ reader: "", prior_exposure: false, reads: [] }] }), /reader name/);
});

test("one-sided upper bound matches Clopper-Pearson reference values", () => {
  // One-sided 95% equals the two-sided 90% Clopper-Pearson upper limit
  // (6 of 12: 0.7547). For k = 0 the bound is 1 - 0.05^(1/n).
  assert.equal(upperBound(6, 12), 0.755);
  assert.equal(upperBound(18, 36), 0.647);
  assert.equal(upperBound(0, 10), Math.round((1 - 0.05 ** (1 / 10)) * 1000) / 1000);
  assert.equal(upperBound(5, 5), 1);
  assert.equal(upperBound(0, 0), null);
});

test("a tag is confirmed by two readers or by one reader across three cases", () => {
  const rule = manifest.human_read.confirmed_tag_rule;
  const reads = [
    { reader: "r1", id: "a", tags: ["tidy close", "triad"] },
    { reader: "r2", id: "b", tags: ["tidy close"] },
    { reader: "r3", id: "a", tags: ["hedging"] },
    { reader: "r3", id: "b", tags: ["hedging"] },
    { reader: "r3", id: "c", tags: ["hedging"] },
    { reader: "r1", id: "d", tags: ["generic"] },
    { reader: "r1", id: "d", tags: ["generic"] },
  ];
  assert.deepEqual(confirmedTags(reads, rule), ["hedging", "tidy close"]);
});

test("deciding summary applies the predeclared rule against a baseline", () => {
  const ids = manifest.cases.map((item) => item.id);
  const key = { cases: ids.map((id, index) => ({ label: `case-${String(index + 1).padStart(2, "0")}`, id, a: "agora" })) };
  const readsFor = (reader, notChosenCount, tag) => ({
    reader,
    prior_exposure: false,
    reads: key.cases.map((entry, index) => ({ case: entry.label, publish: index < notChosenCount ? "B" : "A", why_not_other: "", tags: index < notChosenCount && tag ? [tag] : [] })),
  });
  const baseline = { readers: ["b1", "b2", "b3"], agora_not_chosen_rate: 0.75, confirmed_agora_tags: ["tidy close"] };

  const passing = summarizeReads({ manifest, key, mode: "deciding", baseline, readsFiles: [readsFor("d1", 6, "hedging"), readsFor("d2", 6, null), readsFor("d3", 6, null)] });
  assert.equal(passing.reads, 36);
  assert.equal(passing.agora_not_chosen, 18);
  assert.equal(passing.decision.pass, true);
  assert.ok(passing.decision.external_checks_required.length > 0);

  const reconfirmed = summarizeReads({ manifest, key, mode: "deciding", baseline, readsFiles: [readsFor("d1", 6, "tidy close"), readsFor("d2", 6, "tidy close"), readsFor("d3", 6, null)] });
  assert.equal(reconfirmed.decision.checks.no_reconfirmed_baseline_tags, false);
  assert.equal(reconfirmed.decision.pass, false);

  const reusedReader = summarizeReads({ manifest, key, mode: "deciding", baseline, readsFiles: [readsFor("b1", 6, null), readsFor("d2", 6, null), readsFor("d3", 6, null)] });
  assert.equal(reusedReader.decision.checks.fresh_readers, false);

  const tooMany = summarizeReads({ manifest, key, mode: "deciding", baseline, readsFiles: [readsFor("d1", 7, null), readsFor("d2", 6, null), readsFor("d3", 6, null)] });
  assert.equal(tooMany.decision.checks.not_chosen_share, false);

  const withoutBaseline = summarizeReads({ manifest, key, mode: "deciding", readsFiles: [readsFor("d1", 0, null), readsFor("d2", 0, null), readsFor("d3", 0, null)] });
  assert.equal(withoutBaseline.decision.checks.baseline_supplied, false);
  assert.equal(withoutBaseline.decision.pass, false);
});

test("fact-lock diff reports invented figures and names and missing supplied facts", () => {
  const brief = "Leon Marsh owns the shop. The queue reached nine days. Two customers disliked booking. Quote: \"a shop that promises everything today\".";
  const draft = "Leon Marsh saw the queue hit 9 days. Booking matters: 40% of customers at Spokeworks now book.";
  const report = diffFacts(brief, draft);
  assert.deepEqual(report.new_in_draft.numbers, ["40%"]);
  assert.ok(report.new_in_draft.names.includes("Spokeworks"));
  assert.ok(report.missing_from_draft.numbers.includes("2"));
  assert.deepEqual(report.missing_from_draft.quotes, ["a shop that promises everything today"]);
  assert.equal(report.review_needed, true);
  assert.equal(diffFacts("The price is 1,200 dollars.", "It costs 1200 dollars.").review_needed, false);
});
