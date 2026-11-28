#!/usr/bin/env node

// Maintainer and evaluation tool. Tallies sentence-level marks that blind
// labelers made on coded pieces. It reports marks per 100 words per piece and
// per arm, checks that every quote appears in its piece, and lists labels.
// It never edits text. Not shipped in the npm or plugin payload.
//
// key.json:   { "pieces": [{ "code": "P01", "arm": "b", "id": "brief-id", "words": 120 }] }
// marks/*.json: { "piece": "P01", "marks": [{ "quote": "...", "label": "..." }], "verdict": "publish" | "do_not_publish" }

import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const words = (text) => (text.match(/\S+/gu) ?? []).length;
const per100 = (count, total) => (total === 0 ? null : Math.round((count / total) * 10000) / 100);
const normalize = (text) => text.replace(/\s+/gu, " ").replace(/[‘’]/gu, "'").replace(/[“”]/gu, "\"").trim().toLowerCase();

export function tallyMarks({ key, marks, pieces = {} }) {
  const byCode = new Map(key.pieces.map((entry) => [entry.code, entry]));
  const perPiece = [];
  const problems = [];
  for (const record of marks) {
    const entry = byCode.get(record.piece);
    if (!entry) {
      problems.push(`unknown piece code: ${record.piece}`);
      continue;
    }
    const text = pieces[record.piece];
    const list = Array.isArray(record.marks) ? record.marks : [];
    const seen = new Set();
    const accepted = [];
    for (const mark of list) {
      const quote = String(mark.quote ?? "").trim();
      const label = String(mark.label ?? "").trim().toLowerCase();
      if (!quote || !label) {
        problems.push(`${record.piece}: mark needs a quote and a label`);
        continue;
      }
      if (text !== undefined && !normalize(text).includes(normalize(quote))) {
        problems.push(`${record.piece}: quote not found in piece: ${quote.slice(0, 60)}`);
        continue;
      }
      const dedupe = normalize(quote);
      if (seen.has(dedupe)) continue;
      seen.add(dedupe);
      accepted.push({ quote, label });
    }
    perPiece.push({
      code: record.piece,
      arm: entry.arm,
      id: entry.id,
      words: entry.words,
      marks: accepted.length,
      marks_per_100_words: per100(accepted.length, entry.words),
      verdict: record.verdict ?? null,
      labels: accepted.map((mark) => mark.label),
    });
  }
  for (const entry of key.pieces) {
    if (!marks.some((record) => record.piece === entry.code)) problems.push(`${entry.code}: no marks file`);
  }

  const arms = {};
  for (const piece of perPiece) {
    const arm = (arms[piece.arm] ??= { pieces: 0, words: 0, marks: 0, publish: 0 });
    arm.pieces += 1;
    arm.words += piece.words;
    arm.marks += piece.marks;
    if (piece.verdict === "publish") arm.publish += 1;
  }
  for (const arm of Object.values(arms)) arm.marks_per_100_words = per100(arm.marks, arm.words);

  const labelCounts = {};
  for (const piece of perPiece) {
    for (const label of new Set(piece.labels)) {
      const entry = (labelCounts[label] ??= { pieces: new Set(), briefs: new Set(), arms: {} });
      entry.pieces.add(piece.code);
      entry.briefs.add(piece.id);
      entry.arms[piece.arm] = (entry.arms[piece.arm] ?? 0) + 1;
    }
  }
  const labels = Object.entries(labelCounts)
    .map(([label, entry]) => ({ label, pieces: entry.pieces.size, briefs: entry.briefs.size, arms: entry.arms }))
    .sort((a, b) => b.pieces - a.pieces || a.label.localeCompare(b.label));

  return { schema_version: 1, per_piece: perPiece, arms, labels, problems };
}

async function loadDirectory(directory, suffix) {
  const files = (await readdir(directory)).filter((name) => name.endsWith(suffix)).sort();
  return Promise.all(files.map(async (name) => [name.slice(0, -suffix.length), await readFile(join(directory, name), "utf8")]));
}

async function main(argv) {
  const options = {};
  for (let index = 0; index < argv.length; index += 2) options[argv[index].replace(/^--/u, "")] = argv[index + 1];
  if (!options.key || !options.marks) {
    process.stderr.write("Usage: node scripts/mark-tally.mjs --key <key.json> --marks <marks-dir> [--pieces <pieces-dir>]\n");
    return 2;
  }
  const key = JSON.parse(await readFile(resolve(options.key), "utf8"));
  const marks = (await loadDirectory(resolve(options.marks), ".json")).map(([, text]) => JSON.parse(text));
  const pieces = options.pieces ? Object.fromEntries(await loadDirectory(resolve(options.pieces), ".md")) : {};
  const report = tallyMarks({ key, marks, pieces });
  process.stdout.write(`${JSON.stringify({ ...report, labels: report.labels }, null, 2)}\n`);
  return report.problems.length === 0 ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
