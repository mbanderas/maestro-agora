import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { auditText } from "../scripts/style-audit-core.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("hard rules fail while review triggers remain warnings", () => {
  const long = "The team reviews the file and checks the source while the editor preserves every condition because the legal wording must remain exact and the reader needs the full relationship in one sentence.";
  const report = auditText(`This robust framework uses smart checks.\n\n${long}`);
  assert.equal(report.pass, false);
  assert.ok(report.findings.some((item) => item.rule === "banned-vocabulary:robust" && item.severity === "hard"));
  assert.ok(report.findings.some((item) => item.rule === "banned-vocabulary:framework" && item.severity === "hard") === false);
  assert.ok(report.findings.some((item) => item.rule === "control-room:framework" && item.severity === "warning"));
  assert.ok(report.findings.some((item) => item.rule === "sentence-over-28-words" && item.severity === "warning"));
  assert.ok(report.findings.some((item) => item.rule === "three-or-more-joined-clauses" && item.severity === "warning"));
  assert.equal(report.limits.authorship, "not assessed");
  assert.equal(report.limits.rewriting, "not performed");
});

test("exact text contexts protect immutable quotations and code", () => {
  const report = auditText([
    "> " + String.fromCodePoint(0x201c) + "A robust framework" + String.fromCodePoint(0x201d),
    "",
    "```text",
    "In the realm of exact source text",
    "```",
    "",
    "The product closes the account.",
  ].join("\n"));
  assert.equal(report.pass, true);
  assert.equal(report.hard_failure_count, 0);
});

test("register handling preserves exact technical and legal language", () => {
  const technical = auditText("The verification route returns HTTP 409 when the lock is held.", { register: "technical" });
  assert.equal(technical.findings.some((item) => item.rule.startsWith("control-room:")), false);
  const legal = auditText("The claim shall remain subject to the foregoing terms.", { register: "legal" });
  assert.equal(legal.findings.some((item) => item.rule === "legalistic-leakage"), false);
  assert.equal(legal.pass, true);
});

test("plain register reports control words and added pattern families", () => {
  const report = auditText([
    "The claim stays inside the operational scope.",
    "The result? Teams act.",
    "This is not just a report. It is a framework.",
    "The tool provides the ability to export files.",
    "With respect to access, users sign in.",
    "This demonstrates that teams act.",
  ].join("\n"));
  for (const rule of ["control-room:claim", "control-room:operational", "control-room:scope", "question-fragment-theater", "corporate-helper", "legalistic-leakage", "empty-analytical-ending"]) {
    assert.ok(report.findings.some((item) => item.rule === rule), rule);
  }
  assert.ok(report.findings.some((item) => item.rule.startsWith("false-reframe:")));
});

test("hyphens standing in for a dash warn without flagging ordinary hyphen use", () => {
  const flagged = auditText([
    "The plan ships today - and the team knows why.",
    "Pricing changed--again.",
    "The export runs nightly -- every table included.",
  ].join("\n"));
  const dashFindings = flagged.findings.filter((item) => item.rule === "spaced-hyphen-dash");
  assert.equal(dashFindings.length, 3);
  assert.ok(dashFindings.every((item) => item.severity === "warning"));
  assert.equal(flagged.pass, true);

  const clean = auditText([
    "- A list item",
    "  - An indented list item",
    "| Column | Value |",
    "| --- | --- |",
    "A well-known, long-term approach covers 5-10 seats and 2019 - 2021 records.",
    "Run the audit with `report - json` or --json when needed.",
    "> A quoted line - kept exact.",
  ].join("\n"));
  assert.equal(clean.findings.some((item) => item.rule === "spaced-hyphen-dash"), false);
});

test("habit warnings flag trailing so-clauses, source-as-document, and announcing sentences", () => {
  const flagged = auditText([
    "The bus was late, so a missed connection means a long wait.",
    "The account gives the order of events, and nothing is in the account about revenue.",
    "I am writing with a short summary of the summer.",
    "Here is what changed in May.",
    "That is the sequence: the rule changed in May.",
  ].join("\n"));
  for (const rule of ["trailing-so-clause", "source-as-document", "announcing-sentence"]) {
    const hits = flagged.findings.filter((item) => item.rule === rule);
    assert.ok(hits.length > 0, rule);
    assert.ok(hits.every((item) => item.severity === "warning"), rule);
  }
  assert.equal(flagged.findings.filter((item) => item.rule === "announcing-sentence").length, 3);
  assert.equal(flagged.pass, true);

  const clean = auditText([
    "We left early so that we could park.",
    "So we left. A day holds only so many blocks.",
    "Open the bank account before Friday.",
    "Here are the dates for the spring term.",
    "Leon's shop took repairs without appointments for six years.",
  ].join("\n"));
  for (const rule of ["trailing-so-clause", "source-as-document", "announcing-sentence"]) {
    assert.equal(clean.findings.some((item) => item.rule === rule), false, rule);
  }

  const technical = auditText("The lock is held, so the route returns HTTP 409.", { register: "technical" });
  assert.equal(technical.findings.some((item) => item.rule === "trailing-so-clause"), false);
  const quoted = auditText("> The lock is held, so wait.\n\n`a, so b`");
  assert.equal(quoted.findings.some((item) => item.rule === "trailing-so-clause"), false);
});

test("CLI emits JSON and human reports without rewriting", async () => {
  const root = await mkdtemp(join(tmpdir(), "agora-style-audit-"));
  try {
    const path = join(root, "draft.txt");
    await writeFile(path, "A robust product.\n", "utf8");
    const jsonRun = spawnSync(process.execPath, [join(ROOT, "scripts", "style-audit.mjs"), path, "--json"], { encoding: "utf8" });
    assert.equal(jsonRun.status, 1);
    const report = JSON.parse(jsonRun.stdout);
    assert.equal(report.pass, false);
    assert.equal(report.limits.detector_evasion, "not promised");

    const humanRun = spawnSync(process.execPath, [join(ROOT, "scripts", "style-audit.mjs"), path], { encoding: "utf8" });
    assert.equal(humanRun.status, 1);
    assert.match(humanRun.stdout, /^FAIL /);
    assert.match(humanRun.stdout, /does not rewrite text, validate facts, infer authorship, or promise detector evasion/);
    assert.equal(await import("node:fs/promises").then(({ readFile }) => readFile(path, "utf8")), "A robust product.\n");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
