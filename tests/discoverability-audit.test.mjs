import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { auditDiscoverability } from "../scripts/discoverability-audit.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("discoverability audit catches orphaned section pronouns, heading skips, restatement, relative dates, and vague CTAs", () => {
  const sample = [
    "# DockPulse Dock Scheduling",
    "",
    "# Duplicate Top Heading",
    "",
    "### Skipped Level Heading",
    "",
    "## How DockPulse handles carrier bookings",
    "This section explains how DockPulse handles carrier bookings.",
    "",
    "## Pricing and retention",
    "It costs less and recently added new options for warehouses.",
    "",
    "[Learn more](https://example.com/pricing)",
    "",
    "Primary CTA: Get started",
  ].join("\n");

  const report = auditDiscoverability(sample);
  assert.equal(report.pass, true);
  for (const rule of [
    "multiple-h1",
    "heading-hierarchy-skip",
    "heading-body-restatement",
    "orphaned-section-pronoun",
    "unanchored-relative-time",
    "vague-cta-destination",
  ]) {
    assert.ok(report.findings.some((item) => item.rule === rule && item.severity === "warning"), `expected warning ${rule}`);
  }
  assert.equal(report.limits.ranking_or_citation, "not promised");
  assert.equal(report.limits.rewriting, "not performed");
});

test("discoverability audit passes clean chunk-resilient public copy with matching JSON-LD", () => {
  const clean = [
    "# Kestrel Backup vs. VaultSync for PostgreSQL Teams",
    "",
    "Choose Kestrel Backup when sub-minute PostgreSQL recovery matters as of October 2026.",
    "",
    "## Pricing comparison for PostgreSQL clusters",
    "Kestrel Backup charges USD 45 per cluster per month plus USD 0.12 per GB stored.",
    "",
    "Primary CTA: Compare Kestrel Backup setup steps",
    "",
    "```json",
    "{",
    '  "@context": "https://schema.org",',
    '  "@type": "SoftwareApplication",',
    '  "name": "Kestrel Backup",',
    '  "offers": {',
    '    "@type": "Offer",',
    '    "price": "45",',
    '    "priceCurrency": "USD"',
    "  }",
    "}",
    "```",
  ].join("\n");

  const report = auditDiscoverability(clean);
  assert.equal(report.pass, true);
  assert.equal(report.hard_failure_count, 0);
  assert.equal(report.warning_count, 0);
});

test("discoverability audit fails hard on malformed JSON-LD or visible-copy mismatch", () => {
  const mismatched = [
    "# DockPulse Warehouse Scheduling",
    "",
    "DockPulse costs USD 350 per warehouse per month.",
    "",
    "```json",
    "{",
    '  "@context": "https://schema.org",',
    '  "@type": "Product",',
    '  "name": "DockPulse",',
    '  "offers": { "@type": "Offer", "price": "999", "priceCurrency": "EUR" }',
    "}",
    "```",
  ].join("\n");
  const report = auditDiscoverability(mismatched);
  assert.equal(report.pass, false);
  assert.ok(report.findings.some((item) => item.rule === "jsonld-visible-mismatch" && item.severity === "hard"));

  const malformed = [
    "# DockPulse",
    "",
    "```ld+json",
    '{ "@context": "https://schema.org", broken',
    "```",
  ].join("\n");
  const broken = auditDiscoverability(malformed);
  assert.equal(broken.pass, false);
  assert.ok(broken.findings.some((item) => item.rule === "invalid-jsonld" && item.severity === "hard"));
});

test("discoverability CLI and style-audit --surface indexable-public run cleanly", async () => {
  const dir = await mkdtemp(join(tmpdir(), "agora-geo-audit-"));
  try {
    const file = join(dir, "page.md");
    await writeFile(file, [
      "# DockPulse Scheduling",
      "",
      "## Pricing details",
      "It recently lowered rates.",
      "",
      "CTA: Learn more",
      "",
    ].join("\n"));

    const geoCli = spawnSync(process.execPath, [join(ROOT, "scripts", "discoverability-audit.mjs"), file, "--json"], {
      encoding: "utf8",
      windowsHide: true,
    });
    assert.equal(geoCli.status, 0, geoCli.stderr);
    const parsedGeo = JSON.parse(geoCli.stdout);
    assert.ok(parsedGeo.findings.some((item) => item.rule === "orphaned-section-pronoun"));
    assert.ok(parsedGeo.findings.some((item) => item.rule === "vague-cta-destination"));

    const combinedCli = spawnSync(process.execPath, [
      join(ROOT, "scripts", "style-audit.mjs"),
      file,
      "--register", "plain",
      "--surface", "indexable-public",
      "--json",
    ], { encoding: "utf8", windowsHide: true });
    assert.equal(combinedCli.status, 0, combinedCli.stderr);
    const parsedCombined = JSON.parse(combinedCli.stdout);
    assert.equal(parsedCombined.surface, "indexable-public");
    assert.ok(parsedCombined.findings.some((item) => item.rule === "orphaned-section-pronoun"));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
