#!/usr/bin/env node

// Blind forced-choice reads of Agora output against human-written controls.
// `packet` writes an anonymous reading packet and a separate key.
// `summarize` joins the reader's choices with the key after reading is done.

import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { summarizeReads } from "./human-read-stats.mjs";

const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));
const writeText = async (path, value) => {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, value, "utf8");
};

const labelFor = (index) => `case-${String(index + 1).padStart(2, "0")}`;

export function planPacket(caseIds, seed) {
  const ordered = [...caseIds].sort((left, right) => sha256(`${seed}:order:${left}`).localeCompare(sha256(`${seed}:order:${right}`)));
  return ordered.map((id, index) => ({
    label: labelFor(index),
    id,
    a: Number.parseInt(sha256(`${seed}:side:${id}`).slice(0, 2), 16) % 2 === 0 ? "agora" : "control",
  }));
}

// Readers and control writers see the brief without the skill invocation.
export const readerBrief = (prompt) => prompt.replace(/^\/agora(?:\s+--[\w-]+)*(?:\s+(?:inform|sell|position|invest|transact)\b)?\s*/iu, "");

const packetText = (label, brief, pieceA, pieceB, questions) => [
  `# ${label}`,
  "",
  "## Brief",
  "",
  brief.trim(),
  "",
  "## Piece A",
  "",
  pieceA.trim(),
  "",
  "## Piece B",
  "",
  pieceB.trim(),
  "",
  "## Your read",
  "",
  ...questions.map((question) => `- ${question}`),
  "",
].join("\n");

// Each reader gets the same pieces in a different case order.
export function readerOrder(labels, seed, reader) {
  return [...labels].sort((left, right) => sha256(`${seed}:reader:${reader}:${left}`).localeCompare(sha256(`${seed}:reader:${reader}:${right}`)));
}

const emptyRead = (label) => ({ case: label, publish: "", why_not_other: "", machine_guess: "", machine_confidence: null, tags: [] });

export const isInside = (parent, child) => {
  const path = relative(resolve(parent), resolve(child));
  return path === "" || (!path.startsWith("..") && !isAbsolute(path));
};

// Curly quotes are a mechanical giveaway, not a judgment about the prose.
export const straightenQuotes = (text) => text.replace(/[\u2018\u2019]/gu, "'").replace(/[\u201c\u201d]/gu, "\"");

// Surface differences a reader could use to tell the sources apart without
// reading the prose. The operator sees this; readers never do.
export function formatDifferences(agora, control) {
  const profile = (text) => ({
    words: (text.match(/\S+/gu) ?? []).length,
    em_dashes: (text.match(/\u2014/gu) ?? []).length,
    en_dashes: (text.match(/\u2013/gu) ?? []).length,
    headings: /^#{1,6}\s/mu.test(text),
    bold: /\*\*[^*]+\*\*/u.test(text),
    bullets: /^\s*[-*]\s/mu.test(text),
  });
  const a = profile(agora);
  const c = profile(control);
  const flags = [];
  for (const name of ["em_dashes", "en_dashes"]) if ((a[name] > 0) !== (c[name] > 0)) flags.push(name);
  for (const name of ["headings", "bold", "bullets"]) if (a[name] !== c[name]) flags.push(name);
  if (Math.max(a.words, c.words) > 1.5 * Math.max(1, Math.min(a.words, c.words))) flags.push("length");
  return { agora: a, control: c, flags };
}

export async function buildPacket({ manifestPath, agoraDir, controlsDir, outDir, keyPath, seed, readers = 3 }) {
  if (isInside(outDir, keyPath)) throw new Error("the key must be written outside the reading packet");
  if (!Number.isInteger(readers) || readers < 1) throw new Error("readers must be a positive integer");
  const manifest = await readJson(manifestPath);
  const root = dirname(manifestPath);
  const usedSeed = seed ?? randomBytes(16).toString("hex");
  const plan = planPacket(manifest.cases.map((item) => item.id), usedSeed);
  const questions = [manifest.human_read.question, manifest.human_read.optional_question];
  const formatChecks = {};
  for (const entry of plan) {
    const item = manifest.cases.find((candidate) => candidate.id === entry.id);
    const [brief, agoraRaw, controlRaw] = await Promise.all([
      readFile(join(root, item.prompt_file), "utf8"),
      readFile(join(agoraDir, `${entry.id}.md`), "utf8"),
      readFile(join(controlsDir, `${entry.id}.md`), "utf8"),
    ]);
    if (!agoraRaw.trim() || !controlRaw.trim()) throw new Error(`${entry.id}: empty piece`);
    const agora = straightenQuotes(agoraRaw);
    const control = straightenQuotes(controlRaw);
    formatChecks[entry.label] = formatDifferences(agora, control);
    const [pieceA, pieceB] = entry.a === "agora" ? [agora, control] : [control, agora];
    await writeText(join(outDir, `${entry.label}.md`), packetText(entry.label, readerBrief(brief), pieceA, pieceB, questions));
  }
  const labels = plan.map((entry) => entry.label);
  for (let reader = 1; reader <= readers; reader += 1) {
    const file = { reader: "", prior_exposure: false, reads: readerOrder(labels, usedSeed, reader).map(emptyRead) };
    await writeText(join(outDir, `reads-r${reader}.json`), `${JSON.stringify(file, null, 2)}\n`);
  }
  const keyValue = {
    schema_version: 1,
    manifest_sha256: sha256(await readFile(manifestPath, "utf8")),
    seed: usedSeed,
    controls_format_constrained: manifest.human_read.controls.format_constrained === true,
    cases: plan,
    format_checks: formatChecks,
  };
  await writeText(keyPath, `${JSON.stringify(keyValue, null, 2)}\n`);
  const flagged = Object.entries(formatChecks).filter(([, check]) => check.flags.length > 0).map(([label, check]) => `${label}: ${check.flags.join(", ")}`);
  return { cases: plan.length, seed: usedSeed, flagged };
}

const CONTROL_FORMAT_NOTE = [
  "",
  "Format for this piece: plain text, or simple Markdown only where the brief asks for components such as a subject line or heading. Use straight quotes and no em dashes.",
  "",
].join("\n");

export async function exportBriefs({ manifestPath, outDir }) {
  const manifest = await readJson(manifestPath);
  const root = dirname(manifestPath);
  for (const item of manifest.cases) {
    const prompt = await readFile(join(root, item.prompt_file), "utf8");
    await writeText(join(outDir, `${item.id}.md`), `${readerBrief(prompt).trimEnd()}\n${CONTROL_FORMAT_NOTE}`);
  }
  return manifest.cases.length;
}

const parseArgs = (argv) => {
  const options = { _: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (value.startsWith("--")) {
      const name = value.slice(2);
      if (name === "reads") (options.reads ??= []).push(argv[++index]);
      else options[name] = argv[++index];
    } else options._.push(value);
  }
  return options;
};

const USAGE = [
  "Usage:",
  "  node scripts/human-read.mjs briefs --manifest <manifest.json> --out <dir>",
  "  node scripts/human-read.mjs packet --manifest <manifest.json> --agora <dir> --controls <dir> --out <packet-dir> --key <key.json> [--readers 3] [--seed <seed>]",
  "  node scripts/human-read.mjs summarize --manifest <manifest.json> --key <key.json> --reads <reads.json> [--reads ...] [--mode baseline|deciding] [--baseline <baseline-summary.json>]",
  "Keep the key away from readers until every read is recorded.",
].join("\n");

async function main(argv) {
  const options = parseArgs(argv);
  const [command] = options._;
  if (command === "briefs" && options.manifest && options.out) {
    const count = await exportBriefs({ manifestPath: resolve(options.manifest), outDir: resolve(options.out) });
    process.stdout.write(`Wrote ${count} briefs for control writers.\n`);
    return 0;
  }
  if (command === "packet" && options.manifest && options.agora && options.controls && options.out && options.key) {
    const result = await buildPacket({
      manifestPath: resolve(options.manifest),
      agoraDir: resolve(options.agora),
      controlsDir: resolve(options.controls),
      outDir: resolve(options.out),
      keyPath: resolve(options.key),
      seed: options.seed,
      readers: options.readers === undefined ? 3 : Number(options.readers),
    });
    process.stdout.write(`Wrote ${result.cases} blind cases. The key holds the seed; do not share it with readers.\n`);
    if (result.flagged.length > 0) {
      process.stdout.write(`Format differences that could unblind a reader (fix the control or note it before reading):\n${result.flagged.map((line) => `  ${line}`).join("\n")}\n`);
    }
    return 0;
  }
  if (command === "summarize" && options.manifest && options.key && options.reads?.length) {
    const manifest = await readJson(resolve(options.manifest));
    const key = await readJson(resolve(options.key));
    if (key.manifest_sha256 !== sha256(await readFile(resolve(options.manifest), "utf8"))) throw new Error("key was built from a different manifest");
    const mode = options.mode ?? "baseline";
    if (mode !== "baseline" && mode !== "deciding") throw new Error("mode must be baseline or deciding");
    const readsFiles = await Promise.all(options.reads.map((path) => readJson(resolve(path))));
    const baseline = options.baseline ? await readJson(resolve(options.baseline)) : null;
    const summary = summarizeReads({ manifest, key, readsFiles, mode, baseline });
    process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
    return summary.decision === null || summary.decision.pass ? 0 : 1;
  }
  process.stderr.write(`${USAGE}\n`);
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
