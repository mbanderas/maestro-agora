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

test("specialist registers allow domain terms of art and formal connectives without hard failure", () => {
  const sci = auditText(
    "The adjusted difference was statistically significant, and robust standard errors confirmed the estimate. Moreover, essential amino acids remained stable.",
    { register: "scientific" },
  );
  assert.equal(sci.pass, true);
  assert.equal(sci.hard_failure_count, 0);
  assert.ok(sci.findings.some((item) => item.rule === "banned-connective:moreover" && item.severity === "warning"));
  assert.equal(sci.findings.some((item) => item.rule === "banned-vocabulary:significant"), false);

  const fin = auditText(
    "Operating leverage improved margin while other comprehensive income declined; significant accounting policies are unchanged. In addition, debt leverage fell.",
    { register: "financial" },
  );
  assert.equal(fin.pass, true);
  assert.equal(fin.hard_failure_count, 0);

  const leg = auditText(
    "Within the Scope, the essential terms of the Agreement shall bind both parties, provided that either party may terminate upon significant prejudice where required by applicable law, and furthermore notices must be delivered in writing to the designated legal officer.",
    { register: "legal" },
  );
  assert.equal(leg.pass, true);
  assert.equal(leg.hard_failure_count, 0);
  assert.equal(leg.findings.some((item) => item.rule === "sentence-over-28-words"), false);

  // Pure AI hype still hard-fails in every specialist register.
  const hypeInSci = auditText("This groundbreaking tapestry delves into cell dynamics.", { register: "scientific" });
  assert.equal(hypeInSci.pass, false);
  assert.ok(hypeInSci.findings.some((item) => item.rule === "banned-vocabulary:groundbreaking" && item.severity === "hard"));
  assert.ok(hypeInSci.findings.some((item) => item.rule === "banned-vocabulary:tapestry" && item.severity === "hard"));
});

test("Markdown link URLs and table rows are masked from lexical and dash false positives", () => {
  const markdown = [
    "See [the reference](../../skills/agora/references/agora-craft.md) for details.",
    "",
    "| Column | Value | Notes |",
    "| --- | --- | --- |",
    "| Item | - | Robust notes inside table stay masked |",
  ].join("\n");
  const report = auditText(markdown, { register: "plain" });
  assert.equal(report.pass, true);
  assert.equal(report.hard_failure_count, 0);
  assert.equal(report.findings.some((item) => item.rule === "spaced-hyphen-dash"), false);
  assert.equal(report.findings.some((item) => item.rule === "sentence-over-28-words"), false);
});

test("2026 structural tells warn in plain prose without blocking valid copy", () => {
  const sample = [
    "The change had a cost.",
    "A swap is no longer a private exchange. It is a request Helen approves.",
    "Turns out teams quietly miss this step.",
    "She puts it this way: keep it simple.",
    "One tool. Zero friction. Complete control.",
    "The queue grew. The floor filled. The staff waited. The owner changed rules.",
  ].join("\n\n");
  const report = auditText(sample, { register: "plain" });
  assert.equal(report.pass, true);
  for (const rule of [
    "teaser-signpost",
    "evolved-negative-parallelism:1",
    "epistemic-crutch",
    "announced-quote-lead-in",
    "staccato-fragment-chain",
    "opener-monotony",
  ]) {
    assert.ok(report.findings.some((item) => item.rule === rule && item.severity === "warning"), `expected warning ${rule}`);
  }
});

test("deliverable self-narration, prompt-constraint leakage, redundant word salad, and unexplained shorthand warn in plain prose", () => {
  const flagged = auditText([
    "3-MONTH WRAP-UP CALL PACK: 45-MINUTE WALKTHROUGH.",
    "00-05 MIN: Opening.",
    "This pack keeps our 45-minute call tight.",
    "Clean, custom-illustrated Excel tracker built for day-to-day handover.",
    "Co-branded 4-page illustrated guide for Slack.",
    "Complete Handover Kit.",
    "Executive summary overview with actionable next steps for the future roadmap.",
    "A clean, modern, intuitive dashboard styled with Mascot.",
    "100% Good CWV and Brand Auth 54->80 on the cover.",
  ].join("\n\n"), { register: "plain" });

  assert.equal(flagged.pass, true);
  for (const rule of [
    "deliverable-self-narration",
    "prompt-constraint-leakage",
    "redundant-modifier",
    "adjective-stack",
    "unexplained-shorthand",
  ]) {
    const hits = flagged.findings.filter((item) => item.rule === rule);
    assert.ok(hits.length > 0, `expected warning ${rule}`);
    assert.ok(hits.every((item) => item.severity === "warning"), `${rule} must stay advisory`);
  }
  assert.ok(flagged.findings.filter((item) => item.rule === "unexplained-shorthand").length >= 2);

  // Clean rewritten copy, normal CTAs, expanded acronyms, and factual lists stay clean.
  const clean = auditText([
    "3-Month Wrap-Up: results, finished work, five decisions, and handover.",
    "Lists every open draft, site fix, roadmap step, and outreach template.",
    "4-page reference guide to pin in Slack or Notion.",
    "Book a 15-minute call or send the complete report by Friday.",
    "The clean energy report uses red, white, and blue markers.",
    "Every measured page passes Core Web Vitals (CWV) speed checks, and brand authority rose from 54 to 80.",
  ].join("\n\n"), { register: "plain" });

  for (const rule of [
    "deliverable-self-narration",
    "prompt-constraint-leakage",
    "redundant-modifier",
    "adjective-stack",
    "unexplained-shorthand",
  ]) {
    assert.equal(clean.findings.some((item) => item.rule === rule), false, `unexpected ${rule}: ${JSON.stringify(clean.findings)}`);
  }

  // Specialist technical register does not warn on native telemetry abbreviations.
  const technical = auditText("LCP dropped to 1.8s with 100% Good CWV on /events/.", { register: "technical" });
  assert.equal(technical.findings.some((item) => item.rule === "unexplained-shorthand"), false);
});

test("tone and readability prompt-constraint leakage warns in plain prose without clause-boundary false positives", () => {
  for (const sample of [
    "2030 Grant Program: Plain-English Grant Guide.",
    "Plain English Q&A for the board.",
    "Plain-English Q&As for leadership.",
    "Easy-to-Read Budget Summary.",
    "Easy-to-read FAQs for staff.",
    "No-Fluff Grant Playbook.",
    "Jargon-Free Pricing Deck.",
    "Reader-Friendly Onboarding Handbook.",
    "No-fluff guide.",
  ]) {
    const report = auditText(sample, { register: "plain" });
    assert.equal(report.pass, true, `must remain advisory for: ${sample}`);
    const hits = report.findings.filter((item) => item.rule === "prompt-constraint-leakage");
    assert.equal(hits.length, 1, `expected 1 prompt-constraint-leakage warning for: ${sample} (got ${JSON.stringify(hits)})`);
    assert.equal(hits[0].severity, "warning");
  }

  for (const sample of [
    "Explain the repayment rules in plain English before signing.",
    "Explain this in plain English before the guide arrives.",
    "Explain it in plain English so the report makes sense.",
    "Write in plain English for the brief.",
    "Explain the rules in plain English using slides.",
    "The copy is reader-friendly across every slide.",
    "2030 Grant Program: Funding Playbook.",
    "Send a short summary by Friday.",
    "Publish a plain-English privacy policy alongside the contract.",
  ]) {
    const report = auditText(sample, { register: "plain" });
    assert.equal(
      report.findings.some((item) => item.rule === "prompt-constraint-leakage"),
      false,
      `unexpected prompt-constraint-leakage for: ${sample} (${JSON.stringify(report.findings)})`,
    );
  }

  // Legal register permits plain-English disclosure references.
  const legal = auditText("Attach a plain-English disclosure guide to the consumer notice.", { register: "legal" });
  assert.equal(legal.findings.some((item) => item.rule === "prompt-constraint-leakage"), false);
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
