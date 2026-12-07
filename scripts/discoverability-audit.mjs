#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const HARD = "hard";
const WARNING = "warning";

const ORPHANED_PRONOUN_OPEN = /^(?:It|It's|Its|This|That|They|They're|Their|These|Those)\b/;
const RELATIVE_TIME_RE = /\b(?:recently|lately|last month|last year|this year|earlier this year|coming soon)\b/giu;
const EXPLICIT_YEAR_RE = /\b(?:19|20)\d{2}\b/;
const VAGUE_CTA_LABELS = /^(?:learn more|click here|get started|submit|explore|discover|read more|see more|find out more|start now)$/i;

const STOPWORDS = new Set([
  "about", "after", "before", "between", "from", "into", "over", "that", "their",
  "there", "these", "they", "this", "through", "under", "what", "when", "where",
  "which", "while", "with", "your", "does", "have", "will", "would", "should",
  "section", "explains", "covers", "describes", "discusses", "outlines", "looks",
]);

function contentWords(text) {
  return [...text.toLowerCase().matchAll(/[\p{L}\p{N}]{4,}/gu)]
    .map((m) => m[0])
    .filter((w) => !STOPWORDS.has(w));
}

function lineAndColumn(text, index) {
  const before = text.slice(0, Math.max(0, index));
  const lines = before.split("\n");
  return { line: lines.length, column: lines.at(-1).length + 1 };
}

function stripCodeFencesWithRanges(text) {
  const blocks = [];
  const chars = [...text];
  const fenceRe = /```([a-zA-Z0-9_+-]*)[ \t]*\r?\n([\s\S]*?)```/g;
  for (const match of text.matchAll(fenceRe)) {
    blocks.push({
      lang: (match[1] || "").toLowerCase(),
      body: match[2],
      index: match.index,
      length: match[0].length,
    });
    for (let i = match.index; i < match.index + match[0].length; i += 1) {
      if (chars[i] !== "\n") chars[i] = " ";
    }
  }
  return { visible: chars.join(""), blocks };
}

function firstSentence(paragraph) {
  const clean = paragraph.replace(/\s+/g, " ").trim();
  const match = clean.match(/^.+?[.!?](?=\s|$)/);
  return match ? match[0] : clean;
}

function sentenceNamesEntity(sentence) {
  if (/`[^`]+`/.test(sentence)) return true;
  // Look for a capitalized proper noun/entity after the opening word.
  const withoutFirstWord = sentence.replace(/^\S+\s+/, "");
  return /\b[A-Z][a-zA-Z0-9]+/.test(withoutFirstWord);
}

function checkHeadingsAndChunks(visible, rawText, findings) {
  const lines = visible.split("\n");
  let offset = 0;
  let h1Count = 0;
  let prevLevel = 0;
  const headings = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const match = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (match) {
      const level = match[1].length;
      const title = match[2].trim();
      if (level === 1) {
        h1Count += 1;
        if (h1Count > 1) {
          findings.push({
            severity: WARNING,
            category: "structure",
            rule: "multiple-h1",
            message: "Page contains multiple H1 headings; keep one primary H1 for clear search and document hierarchy.",
            excerpt: line.trim(),
            line: i + 1,
            column: 1,
          });
        }
      }
      if (prevLevel > 0 && level > prevLevel + 1) {
        findings.push({
          severity: WARNING,
          category: "structure",
          rule: "heading-hierarchy-skip",
          message: `Heading jumps from H${prevLevel} to H${level}; preserve sequential heading levels.`,
          excerpt: line.trim(),
          line: i + 1,
          column: 1,
        });
      }
      prevLevel = level;
      headings.push({ level, title, lineIndex: i, offset });
    }
    offset += line.length + 1;
  }

  for (let h = 0; h < headings.length; h += 1) {
    const current = headings[h];
    if (current.level < 2) continue;
    const endLine = h + 1 < headings.length ? headings[h + 1].lineIndex : lines.length;
    // Find first prose paragraph line under this heading (skip blanks, subheadings, tables, list markers, blockquotes).
    let paraLines = [];
    let paraLineNo = -1;
    for (let li = current.lineIndex + 1; li < endLine; li += 1) {
      const trimmed = lines[li].trim();
      if (!trimmed) {
        if (paraLines.length) break;
        continue;
      }
      if (/^(?:#{1,6}\s|\||[-*+]\s|\d+[.)]\s|>)/.test(trimmed)) {
        if (paraLines.length) break;
        continue;
      }
      if (paraLineNo < 0) paraLineNo = li + 1;
      paraLines.push(trimmed);
    }
    if (!paraLines.length) continue;
    const opening = firstSentence(paraLines.join(" "));
    if (ORPHANED_PRONOUN_OPEN.test(opening) && !sentenceNamesEntity(opening)) {
      findings.push({
        severity: WARNING,
        category: "chunk-resilience",
        rule: "orphaned-section-pronoun",
        message: "Section opens with a pronoun without naming its subject; anchor the canonical entity so the section survives standalone RAG extraction.",
        excerpt: opening.slice(0, 120),
        line: paraLineNo,
        column: 1,
      });
    }
    const headingTerms = new Set(contentWords(current.title));
    const openingTerms = new Set(contentWords(opening));
    if (headingTerms.size >= 3 && openingTerms.size >= 3) {
      let overlap = 0;
      for (const term of headingTerms) if (openingTerms.has(term)) overlap += 1;
      const headingOverlapRatio = overlap / headingTerms.size;
      const openingNovelty = (openingTerms.size - overlap) / openingTerms.size;
      if (headingOverlapRatio >= 0.75 && openingNovelty <= 0.3) {
        findings.push({
          severity: WARNING,
          category: "structure",
          rule: "heading-body-restatement",
          message: "Opening sentence largely restates its heading instead of answering or advancing the point.",
          excerpt: opening.slice(0, 120),
          line: paraLineNo,
          column: 1,
        });
      }
    }
  }
}

function checkRelativeTime(visible, findings) {
  const paragraphs = visible.split(/\n[ \t]*\n/);
  let cursor = 0;
  for (const para of paragraphs) {
    const start = visible.indexOf(para, cursor);
    cursor = start >= 0 ? start + para.length : cursor;
    if (!para.trim() || EXPLICIT_YEAR_RE.test(para)) continue;
    RELATIVE_TIME_RE.lastIndex = 0;
    for (const match of para.matchAll(RELATIVE_TIME_RE)) {
      findings.push({
        severity: WARNING,
        category: "temporal-clarity",
        rule: "unanchored-relative-time",
        message: "Evergreen public copy uses a relative timeframe without an explicit year in the paragraph.",
        excerpt: match[0],
        ...lineAndColumn(visible, (start >= 0 ? start : 0) + match.index),
      });
    }
  }
}

function checkVagueCtas(visible, findings) {
  const linkRe = /(?<!!)\[([^\]\n]{2,60})\]\([^)\n]+\)/g;
  for (const match of visible.matchAll(linkRe)) {
    const label = match[1].trim();
    if (VAGUE_CTA_LABELS.test(label)) {
      findings.push({
        severity: WARNING,
        category: "agent-actionability",
        rule: "vague-cta-destination",
        message: "Link label hides its destination or action; name the concrete artifact, page, or commitment.",
        excerpt: match[0],
        ...lineAndColumn(visible, match.index),
      });
    }
  }
  const ctaLineRe = /^(?:Primary\s+)?(?:CTA|Button)\s*:\s*(.+)$/gim;
  for (const match of visible.matchAll(ctaLineRe)) {
    const label = match[1].trim().replace(/^["'`]|["'`]$/g, "");
    if (VAGUE_CTA_LABELS.test(label)) {
      findings.push({
        severity: WARNING,
        category: "agent-actionability",
        rule: "vague-cta-destination",
        message: "CTA label hides what happens next; use a concrete verb plus object or destination.",
        excerpt: match[0].trim(),
        ...lineAndColumn(visible, match.index),
      });
    }
  }
}

function collectSchemaScalars(node, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const item of node) collectSchemaScalars(item, out);
    return out;
  }
  for (const key of ["name", "headline", "price", "priceCurrency"]) {
    if (typeof node[key] === "string" || typeof node[key] === "number") {
      const value = String(node[key]).trim();
      if (value) out.push({ key, value });
    }
  }
  for (const value of Object.values(node)) {
    if (value && typeof value === "object") collectSchemaScalars(value, out);
  }
  return out;
}

function checkJsonLdParity(visible, blocks, findings) {
  const normalizedVisible = visible.toLowerCase().replace(/,/g, "");
  for (const block of blocks) {
    if (!["json", "ld+json", "application/ld+json", "jsonld"].includes(block.lang)) continue;
    if (!block.body.includes("@context") && !block.body.includes("schema.org")) continue;
    let parsed;
    try {
      parsed = JSON.parse(block.body);
    } catch (error) {
      findings.push({
        severity: HARD,
        category: "structured-data",
        rule: "invalid-jsonld",
        message: `JSON-LD block is not valid JSON: ${error.message}`,
        excerpt: block.body.slice(0, 80).trim(),
        ...lineAndColumn(visible, block.index),
      });
      continue;
    }
    const scalars = collectSchemaScalars(parsed);
    for (const { key, value } of scalars) {
      const needle = value.toLowerCase().replace(/,/g, "");
      if (key === "priceCurrency" && needle === "usd" && (normalizedVisible.includes("$") || normalizedVisible.includes("usd"))) continue;
      if (key === "priceCurrency" && needle === "eur" && (normalizedVisible.includes("eur") || normalizedVisible.includes("\u20ac"))) continue;
      if (key === "priceCurrency" && needle === "gbp" && (normalizedVisible.includes("gbp") || normalizedVisible.includes("\u00a3"))) continue;
      if (!normalizedVisible.includes(needle)) {
        findings.push({
          severity: HARD,
          category: "structured-data",
          rule: "jsonld-visible-mismatch",
          message: `JSON-LD field "${key}" value "${value}" does not appear in visible page copy; keep structured data strictly aligned with visible text.`,
          excerpt: `"${key}": "${value}"`,
          ...lineAndColumn(visible, block.index),
        });
      }
    }
  }
}

export function auditDiscoverability(text) {
  const findings = [];
  const { visible, blocks } = stripCodeFencesWithRanges(text);
  checkHeadingsAndChunks(visible, text, findings);
  checkRelativeTime(visible, findings);
  checkVagueCtas(visible, findings);
  checkJsonLdParity(visible, blocks, findings);

  findings.sort((left, right) => left.line - right.line || left.column - right.column || left.rule.localeCompare(right.rule));
  const hardFailures = findings.filter((item) => item.severity === HARD);
  const warnings = findings.filter((item) => item.severity === WARNING);
  return {
    schema_version: 1,
    surface: "indexable-public",
    pass: hardFailures.length === 0,
    hard_failure_count: hardFailures.length,
    warning_count: warnings.length,
    findings,
    limits: {
      ranking_or_citation: "not promised",
      crawling: "not performed",
      rewriting: "not performed",
    },
  };
}

export async function auditDiscoverabilityFile(path) {
  return auditDiscoverability(await readFile(path, "utf8"));
}

export function renderHumanDiscoverability(path, report) {
  const status = report.pass ? "PASS" : "FAIL";
  const lines = [
    `${status} ${path}`,
    `Surface: ${report.surface}`,
    `Hard failures: ${report.hard_failure_count}`,
    `Review warnings: ${report.warning_count}`,
  ];
  for (const item of report.findings) {
    lines.push(`${item.severity.toUpperCase()} ${item.line}:${item.column} ${item.rule}: ${item.message}`);
  }
  lines.push("This audit checks structural discoverability and visible-to-schema parity only; it does not promise ranking or citation.");
  return `${lines.join("\n")}\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  let json = false;
  let file = null;
  for (const arg of args) {
    if (arg === "--json") json = true;
    else if (arg.startsWith("-")) {
      process.stderr.write(`agora-discoverability-audit: unknown option: ${arg}\n`);
      process.exitCode = 2;
      break;
    } else if (file) {
      process.stderr.write("agora-discoverability-audit: supply exactly one file\n");
      process.exitCode = 2;
      break;
    } else {
      file = arg;
    }
  }
  if (!process.exitCode) {
    if (!file) {
      process.stderr.write("Usage: agora-discoverability-audit <file> [--json]\n");
      process.exitCode = 2;
    } else {
      try {
        const report = await auditDiscoverabilityFile(resolve(file));
        process.stdout.write(json ? `${JSON.stringify(report, null, 2)}\n` : renderHumanDiscoverability(file, report));
        if (!report.pass) process.exitCode = 1;
      } catch (error) {
        process.stderr.write(`agora-discoverability-audit: ${error.message}\n`);
        process.exitCode = 2;
      }
    }
  }
}
