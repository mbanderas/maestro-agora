#!/usr/bin/env node

// Maintainer and evaluation tool. Compares the mechanical facts in a brief
// (numbers, quoted strings, capitalized names) with a draft. It reports only;
// it never edits text. It is not shipped in the npm or plugin payload.
// Expected false positives: derived figures, numbers written differently,
// names the draft legitimately adds from an exact supplied source.

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const NUMBER_WORDS = new Map([
  // "one" is left out: as a pronoun or article it would report noise on most drafts.
  ["zero", "0"], ["two", "2"], ["three", "3"], ["four", "4"], ["five", "5"],
  ["six", "6"], ["seven", "7"], ["eight", "8"], ["nine", "9"], ["ten", "10"], ["eleven", "11"],
  ["twelve", "12"], ["thirteen", "13"], ["fourteen", "14"], ["fifteen", "15"], ["sixteen", "16"],
  ["seventeen", "17"], ["eighteen", "18"], ["nineteen", "19"], ["twenty", "20"], ["thirty", "30"],
  ["forty", "40"], ["fifty", "50"], ["sixty", "60"], ["seventy", "70"], ["eighty", "80"], ["ninety", "90"],
  ["hundred", "100"],
]);

const NOT_NAMES = new Set([
  "a", "an", "the", "this", "that", "these", "those", "it", "its", "we", "our", "you", "your", "they", "their",
  "he", "she", "his", "her", "i", "my", "if", "when", "and", "but", "or", "so", "for", "in", "on", "at", "to",
  "of", "with", "by", "from", "as", "no", "not", "do", "does", "did", "keep", "return", "use", "write", "only",
  "each", "every", "some", "most", "all", "there", "here", "what", "which", "who", "how", "why", "after", "before",
]);

const normalizeNumber = (value) => value.replace(/,(?=\d{3}\b)/gu, "").replace(/\.0+$/u, "");

export function extractFacts(text) {
  const numbers = new Set();
  for (const match of text.matchAll(/\d+(?:[.,]\d+)*%?/gu)) numbers.add(normalizeNumber(match[0]));
  for (const match of text.toLowerCase().matchAll(/\b[a-z]+\b/gu)) {
    if (NUMBER_WORDS.has(match[0])) numbers.add(NUMBER_WORDS.get(match[0]));
  }

  const quotes = new Set();
  for (const match of text.matchAll(/"([^"\n]{3,})"/gu)) {
    if (match[1].trim().split(/\s+/u).length >= 2) quotes.add(match[1].trim());
  }

  const candidates = [];
  const midSentence = new Set();
  for (const line of text.split(/\r?\n/u)) {
    const body = line.replace(/^\s*(?:[-*>#]+|\d+\.)\s*/u, "");
    for (const match of body.matchAll(/\b[A-Z][\p{L}'-]*(?:\s+[A-Z][\p{L}'-]*)*/gu)) {
      const initial = /^\s*["'(]?$|[.!?:]\s*["'(]?$/u.test(body.slice(0, match.index));
      const raw = match[0].split(/\s+/u);
      if (!initial) for (const word of raw) midSentence.add(word);
      const words = raw.filter((word) => !NOT_NAMES.has(word.toLowerCase()));
      if (words.length > 0) candidates.push({ name: words.join(" "), initial, single: raw.length === 1 });
    }
  }
  // A lone capitalized word at the start of a sentence is only a name when the
  // same word also appears capitalized mid-sentence ("Members said" is not).
  const names = new Set(candidates
    .filter((candidate) => !(candidate.initial && candidate.single) || midSentence.has(candidate.name))
    .map((candidate) => candidate.name));
  return { numbers, quotes, names };
}

const difference = (left, right) => [...left].filter((value) => !right.has(value)).sort();
// Case-insensitive so a sentence-initial common word ("Sourdough sells out")
// matches its lowercase use in the brief.
const containsName = (text, name) => new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}\\b`, "iu").test(text);

export function diffFacts(brief, draft) {
  const source = extractFacts(brief);
  const output = extractFacts(draft);
  const newNames = [...output.names].filter((name) => !containsName(brief, name)).sort();
  const missingNames = [...source.names].filter((name) => !containsName(draft, name)).sort();
  const missingQuotes = [...source.quotes].filter((quote) => !draft.includes(quote)).sort();
  const report = {
    schema_version: 1,
    new_in_draft: { numbers: difference(output.numbers, source.numbers), names: newNames },
    missing_from_draft: { numbers: difference(source.numbers, output.numbers), quotes: missingQuotes, names: missingNames },
    limits: {
      scope: "numbers, quoted strings, and capitalized names only",
      meaning: "not assessed; a changed qualifier, causal claim, or certainty level is invisible to this tool",
      rewriting: "not performed",
    },
  };
  report.review_needed = report.new_in_draft.numbers.length > 0 || report.new_in_draft.names.length > 0;
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [briefPath, draftPath, flag] = process.argv.slice(2);
  if (!briefPath || !draftPath) {
    process.stderr.write("Usage: node scripts/fact-lock-diff.mjs <brief.md> <draft.md> [--strict]\n");
    process.exitCode = 2;
  } else {
    try {
      const [brief, draft] = await Promise.all([readFile(resolve(briefPath), "utf8"), readFile(resolve(draftPath), "utf8")]);
      const report = diffFacts(brief, draft);
      process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
      if (flag === "--strict" && report.review_needed) process.exitCode = 1;
    } catch (error) {
      process.stderr.write(`${error.message}\n`);
      process.exitCode = 1;
    }
  }
}
