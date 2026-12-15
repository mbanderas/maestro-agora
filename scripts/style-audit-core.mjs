import { readFile } from "node:fs/promises";

import { GENERIC_AI_VOCABULARY } from "./voice/lexicon.mjs";
import { segmentParagraphs, segmentSentences, tokenize } from "./voice/pipeline.mjs";

export const REGISTERS = new Set(["plain", "technical", "scientific", "legal", "financial", "audit"]);

export const CANONICAL_CONNECTIVES = [
  "moreover",
  "furthermore",
  "additionally",
  "in addition",
  "notably",
  "importantly",
  "indeed",
  "in essence",
  "in summary",
  "in conclusion",
  "ultimately",
  "that said",
  "on the other hand",
  "on one hand",
];

// Registers where formal transitions are legitimate per human-voice-editing-reference.md.
export const FORMAL_CONNECTIVE_REGISTERS = new Set(["legal", "scientific", "financial", "audit"]);

// Domain terms of art that appear on the plain-prose vocabulary ban list but are
// load-bearing in specialist registers. In plain register every canonical item stays HARD.
export const REGISTER_ADVISORY_VOCABULARY = {
  scientific: new Set(["significant", "robust", "essential", "comprehensive", "notable", "drive", "rich", "optimize", "harness"]),
  financial: new Set(["leverage", "comprehensive", "significant", "robust", "essential", "notable", "drive", "optimize"]),
  legal: new Set(["essential", "significant", "comprehensive", "notable", "robust", "facilitate"]),
  technical: new Set(["robust", "optimize", "drive", "navigate", "harness", "craft", "essential", "comprehensive", "significant", "ecosystem", "backbone", "frontier", "rich"]),
  audit: new Set(["significant", "comprehensive", "robust", "essential", "notable", "leverage"]),
};

// Exact multi-word domain collocations exempt from vocabulary warnings in their specialist register.
export const REGISTER_EXEMPT_COLLOCATIONS = {
  scientific: [
    /\bstatistically\s+significant\b/giu,
    /\brobust(?:ness)?\s+(?:standard\s+errors?|checks?|tests?|estimates?)\b/giu,
    /\bessential\s+(?:amino\s+acids?|genes?|nutrients?|fatty\s+acids?)\b/giu,
  ],
  financial: [
    /\b(?:financial|operating|debt|balance-sheet)\s+leverage\b/giu,
    /\b(?:other\s+)?comprehensive\s+income\b/giu,
    /\bsignificant\s+(?:accounting\s+policies|influence)\b/giu,
  ],
  legal: [
    /\bessential\s+(?:terms?|elements?|breach)\b/giu,
    /\bsignificant\s+(?:prejudice|harm|breach)\b/giu,
  ],
  technical: [
    /\btest\s+harness\b/giu,
    /\b(?:hard|solid-state|flash|disk|storage)\s+drive\b/giu,
  ],
  audit: [
    /\bsignificant\s+(?:deficiency|deficiencies|finding|findings|risk)\b/giu,
  ],
};

export const CANONICAL_TEMPLATE_PATTERNS = [
  ["important-note", /\bit(?:'s| is) important to note that\b/giu],
  ["worth-noting", /\bit(?:'s| is) worth (?:noting|mentioning) that\b/giu],
  ["fast-paced-world", /\bin today(?:'s|s) fast-paced world\b/giu],
  ["ever-evolving-landscape", /\bin the ever-evolving landscape of\b/giu],
  ["realm", /\bin the realm of\b/giu],
  ["testament", /\ba testament to\b/giu],
  ["stands-as", /\bstands as a\b/giu],
  ["serves-as", /\bserves as a\b/giu],
  ["pivotal-role", /\bplays a (?:crucial|pivotal|vital) role in\b/giu],
  ["not-only", /\bnot only\b[^.!?\n]{0,180}\bbut also\b/giu],
  ["whether-you", /\bwhether you(?:'re| are)\b[^.!?\n]{0,120}\bor\b/giu],
  ["from-to", /\bfrom\b[^,!?.\n]{1,80}\bto\b[^,!?.\n]{1,80},[^.!?\n]{0,120}\bhas\b/giu],
  ["at-core", /\bat its core\b/giu],
  ["when-it-comes", /\bwhen it comes to\b/giu],
  ["navigating-complexities", /\bnavigating the complexities of\b/giu],
  ["unlocking-potential", /\bunlocking the potential of\b/giu],
  ["harnessing-power", /\bharnessing the power of\b/giu],
  ["paving-way", /\bpaving the way for\b/giu],
  ["setting-stage", /\bsetting the stage for\b/giu],
  ["bringing-forefront", /\bbringing\b[^.!?\n]{1,100}\bto the forefront\b/giu],
];

export const CANONICAL_SIGNIFICANCE_TAILS = [
  "emphasizing the significance of",
  "reflecting the continued relevance of",
  "underscoring the importance of",
  "highlighting its role in",
  "demonstrating its impact on",
  "marking a turning point in",
  "cementing its place as",
  "solidifying its reputation for",
  "showcasing its commitment to",
];

export const CANONICAL_PROMPT_LEAKAGE = [
  /\bcertainly!\b/giu,
  /\bof course!\b/giu,
  /\babsolutely!\b/giu,
  /\bgreat question!\b/giu,
  /\bhere is your (?:article|blog post|essay) on\b/giu,
  /\bas an ai language model\b/giu,
  /\bup to my last training update\b/giu,
  /\bi hope this helps!\b/giu,
  /\blet me know if you(?:'d| would) like\b/giu,
  /\bcertainly! here(?:'s| is) a\b/giu,
  /\bsure, i can help with that\b/giu,
];

export const CONTROL_ROOM_TERMS = [
  "evidence", "evidentiary", "proof", "verified", "verification", "claim",
  "substantiation", "provenance", "methodology", "framework", "mechanism",
  "criterion", "criteria", "qualification", "qualifier", "causal", "entailment",
  "proposition", "decision surface", "route", "artifact", "register", "hierarchy",
  "gate", "audit", "ledger", "boundary", "scope", "operational",
];

export const FALSE_REFRAMES = [
  /\bthis is not just\b[^.!?\n]{1,120}[.!?]\s*it is\b/giu,
  /\bthis is not\b[^.!?\n]{1,120}[.!?]\s*it is\b/giu,
  /\b\w[\w -]{0,80} is more than \w/giu,
  /\bthe real issue is not\b[^.!?\n]{1,140}[.!?]\s*it is\b/giu,
  /\bthe question is not whether\b[^.!?\n]{1,160}\bbut how\b/giu,
];

// 2025-2026 structural and modern-model advisory patterns.
export const EVOLVED_NEGATIVE_PARALLELISM = [
  /\bis no longer\b[^.!?\n]{1,120}[.!?]\s*(?:it is|it's)\b/giu,
  /\bit(?:'s| is) not about\b[^.!?\n]{1,120}[.!?;,]\s*(?:it(?:'s| is) about)\b/giu,
  /\bit isn't\b[^.!?\n]{1,100}[.!?;,]\s*it's\b/giu,
  /\bless\s+[\p{L}-]+(?:\s+[\p{L}-]+){0,3},\s+more\s+[\p{L}-]+/giu,
  /\bno\s+[\p{L}-]+(?:\s+[\p{L}-]+){0,2}\.\s+no\s+[\p{L}-]+(?:\s+[\p{L}-]+){0,2}\.\s+just\b/giu,
];
export const EPISTEMIC_CRUTCH = /\b(?:here(?:'s| is) the catch|the catch\?|the truth is|the reality is|turns out|let(?:'s| us) unpack|let(?:'s| us) break down|worth pausing on|fast-forward to)\b|\bquietly\b/giu;
export const TEASER_SIGNPOST = /^(?:The (?:change|shift|rule|trade|tradeoff|decision) (?:had a cost|is easy to state|is worth looking at)|It is still fair to ask\b)/gimu;
export const ANNOUNCED_QUOTE_LEAD_IN = /\bputs? (?:it|the lesson|the difference) this way\s*[:.]/giu;

export const QUESTION_FRAGMENT_THEATER = /\b(?:the result|the answer|the problem|the difference|the bottom line)\?/giu;
export const CONVERSATIONAL_THEATER = /\b(?:here is the thing|let us be honest|think about it|imagine this|picture this|you know the feeling|the bottom line is)\b/giu;
export const CORPORATE_HELPERS = /\b(?:provides the ability to|is designed to enable|helps to facilitate|allows users to|offers a way to|serves to|works to|aims to|seeks to|has the potential to)\b/giu;
export const LEGALISTIC_LEAKAGE = /\b(?:with respect to|in relation to|insofar as|pursuant to|herein|therein|whereby|for the avoidance of doubt|where applicable|subject to the foregoing|constitutes|shall)\b/giu;
// Review flags derived from blind labeling of Agora output. They are not hard
// rules: each construction has legitimate uses.
export const TRAILING_SO_CLAUSE = /,\s+so\s+(?!that\b)\S+/giu;
export const SOURCE_AS_DOCUMENT = /\b(?:the|this) (?:account|brief|source|notes?)\s+(?:says?|gives?|reports?|records?|does not|cannot|only|suggests?|leaves?)\b|\b(?:in|from|by) the account\b/giu;
export const ANNOUNCING_SENTENCE = /^(?:I am|I'm) writing\b|^I (?:want|wanted) to (?:tell|let) you\b|\bHere(?: is|'s) what\b|^That is the (?:sequence|order|plan)\b[^\n]*:/gimu;
export const EMPTY_ANALYTICAL_ENDINGS = /\bthis (?:demonstrates that|indicates the importance of|provides a strong foundation for|creates a clear pathway to|supports the broader objective of|aligns with|reinforces|reflects)\b/giu;

// Deliverable self-narration, prompt-constraint leakage, redundant word-salad modifiers,
// and unexplained plain-surface shorthand (advisory warnings in plain register).
const DELIVERABLE_NOUN_LIST = "tracker|guide|kit|pack|deck|workbook|spreadsheet|report|summary|dashboard|template|document|slides?|sheet|handbook|playbook|roadmap|overview|checklist|brief|pdf|presentation|handover|handoff|package|toolkit|dossier";
const DELIVERABLE_NOUNS = `(?:${DELIVERABLE_NOUN_LIST})`;
const FORMAT_MODIFIERS = "(?:[\\p{L}0-9]+-(?:illustrated|styled|branded|themed|page)|\\d+-page|excel|pdf|notion|slack|handover|handoff|executive|client|team|visual|illustrated|branded|co-branded|reference|interactive)";
const TONE_ECHO_MODIFIERS = "(?:no[- ]fluff|zero[- ]fluff|jargon[- ]free|plain-english|simple-english|(?<!\\bin\\s+)(?:plain|simple)\\s+english|easy-to-read|easy-to-understand|reader-friendly|bite-sized)";
const TONE_ECHO_STOPWORDS = "(?:a|an|the|this|that|these|those|to|for|of|in|on|at|by|with|without|from|into|onto|across|about|over|under|through|before|after|during|when|while|where|if|than|so|and|or|but|nor|yet|because|as|via|using|per|plus|versus|is|are|was|were|be|been|being|has|have|had|do|does|did|will|would|can|could|should|may|might|must|every|each|all|some|any|our|your|my|his|her|its|their|we|you|they|it|there|here|not|no)";
const TONE_ECHO_TOPIC_TOKEN = `(?:(?!${TONE_ECHO_STOPWORDS}\\b)[\\p{L}0-9-]+\\s+)`;
const TONE_ECHO_NOUNS = `(?:${DELIVERABLE_NOUN_LIST}|recap|walkthrough|explainer|briefing|q&as?|faqs?)`;
export const DELIVERABLE_SELF_NARRATION = [
  new RegExp(`\\b(?:clean|crisp|sleek|polished|co-branded|illustrated|styled|branded|visually\\s+(?:clean|clear|structured|rich)|complete)\\s*,\\s*(?:[\\p{L}0-9-]+\\s+){0,3}${DELIVERABLE_NOUNS}\\b`, "giu"),
  new RegExp(`\\b(?:clean|crisp|sleek|polished|co-branded|illustrated|styled|branded)\\s+(?:${FORMAT_MODIFIERS}\\s+){0,3}${DELIVERABLE_NOUNS}\\b`, "giu"),
  new RegExp(`\\bcomplete\\s+(?:${FORMAT_MODIFIERS}\\s+){0,2}(?:kit|pack|package|toolkit|handover|handoff|playbook)\\b`, "giu"),
  /\b(?:built|designed|crafted|tailored|structured|formatted|packaged)\s+for\s+(?:day-to-day\s+(?:handover|handoff|use|reference)|easy\s+(?:scanning|reading|reference|handover|handoff|sharing)|quick\s+(?:scanning|reference|reading|review)|executive\s+(?:review|reading|scanning)|client\s+(?:handover|handoff|review))\b/giu,
  /\b(?:co-branded|ready-to-use|plug-and-play|turnkey|at-a-glance|all-in-one|executive-ready|presentation-ready|board-ready|client-ready|handover-ready|share-ready|purpose-built)\b/giu,
  /\b[\p{L}0-9]+-(?:illustrated|styled|themed)\b/giu,
];
export const PROMPT_CONSTRAINT_LEAKAGE = [
  /\bkeeps?\s+(?:our|the|your|this)\s+(?:\d{1,3}[- ]minute\s+)?(?:call|meeting|session|walkthrough|review|sync)\s+(?:tight|focused|on\s+track|moving|short|concise|crisp)\b/giu,
  /\b\d{1,3}[- ]minute\s+(?:walkthrough|deck|pack|review\s+deck|wrap-up|briefing\s+pack|call\s+pack)\b/giu,
  /\b(?:call|walkthrough|review|wrap-up)\s+pack\b/giu,
  /\b\d{2}\s*[-\u2013]\s*\d{2}\s*min(?:s|utes?)?\b/giu,
  /\bstyled\s+(?:with|using)\s+(?!CSS\b|Tailwind\b|Sass\b|SCSS\b|HTML\b)[A-Z][\p{L}0-9-]+\b/gu,
  /\bwith\s+the\s+new\s+artwork\b/giu,
  new RegExp(`\\b${TONE_ECHO_MODIFIERS}\\s+${TONE_ECHO_TOPIC_TOKEN}{0,2}${TONE_ECHO_NOUNS}\\b`, "giu"),
];
export const REDUNDANT_MODIFIER = /\b(?:summary\s+overview|overview\s+summary|roadmap\s+plan|future\s+roadmap|actionable\s+next\s+steps|full\s+complete|key\s+essential|core\s+foundation|basic\s+fundamentals|past\s+history|advance\s+planning|added\s+bonus|mutual\s+collaboration|close\s+proximity|completely\s+eliminate|practical\s+actionable|clear\s+actionable|hands-on\s+practical|tangible\s+measurable|direct\s+immediate)\b/giu;
export const VAGUE_PRAISE_ADJECTIVES = [
  "actionable", "branded", "clean", "clear", "co-branded", "complete", "concise",
  "crisp", "custom", "dynamic", "easy", "executive", "fast", "flexible", "focused",
  "illustrated", "integrated", "interactive", "intuitive", "modern", "polished",
  "powerful", "practical", "scalable", "simple", "sleek", "smart", "strategic",
  "styled", "tailored", "unified",
];
const praiseAdjPattern = `(?:${VAGUE_PRAISE_ADJECTIVES.join("|")})`;
export const ADJECTIVE_STACK = new RegExp(
  `\\b${praiseAdjPattern}(?:\\s*,\\s*|\\s+and\\s+|\\s+)${praiseAdjPattern}(?:\\s*,\\s*(?:and\\s+)?|\\s+and\\s+|\\s+)${praiseAdjPattern}\\b`,
  "giu",
);
export const COMPRESSED_METRIC_ARROW = /\b(?!Jan\b|Feb\b|Mar\b|Apr\b|May\b|Jun\b|Jul\b|Aug\b|Sep\b|Oct\b|Nov\b|Dec\b)(?:[A-Z]{2,5}|[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s+\d+(?:\.\d+)?%?\s*(?:->|\u2192)\s*\d+(?:\.\d+)?%?\b/gu;
export const PLAIN_SHORTHAND_TERMS = [
  { term: "CWV", pattern: /\bCWV\b/gu, expanded: /\bcore\s+web\s+vitals\b/iu, suggestion: "Core Web Vitals" },
  { term: "LCP", pattern: /\bLCP\b/gu, expanded: /\blargest\s+contentful\s+paint\b/iu, suggestion: "Largest Contentful Paint" },
  { term: "CLS", pattern: /\bCLS\b/gu, expanded: /\bcumulative\s+layout\s+shift\b/iu, suggestion: "Cumulative Layout Shift" },
  { term: "INP", pattern: /\bINP\b/gu, expanded: /\binteraction\s+to\s+next\s+paint\b/iu, suggestion: "Interaction to Next Paint" },
  { term: "TTFB", pattern: /\bTTFB\b/gu, expanded: /\btime\s+to\s+first\s+byte\b/iu, suggestion: "Time to First Byte" },
  { term: "E-E-A-T", pattern: /\bE-E-A-T\b/gu, expanded: /\bexperience,\s+expertise,\s+authoritativeness\b/iu, suggestion: "plain credibility criteria" },
  { term: "SERP", pattern: /\bSERPs?\b/gu, expanded: /\bsearch(?:\s+engine)?\s+results?\b/iu, suggestion: "search results" },
  { term: "ROAS", pattern: /\bROAS\b/gu, expanded: /\breturn\s+on\s+ad\s+spend\b/iu, suggestion: "return on ad spend" },
  { term: "MQL", pattern: /\bMQLs?\b/gu, expanded: /\bmarketing[- ]qualified\s+leads?\b/iu, suggestion: "marketing-qualified leads" },
  { term: "AOV", pattern: /\bAOV\b/gu, expanded: /\baverage\s+order\s+value\b/iu, suggestion: "average order value" },
  { term: "CAC", pattern: /\bCAC\b/gu, expanded: /\bcustomer\s+acquisition\s+cost\b/iu, suggestion: "customer acquisition cost" },
  { term: "Brand Auth", pattern: /\b(?:Brand|Domain|Page)\s+Auth\b/gu, expanded: null, suggestion: "brand/domain/page authority" },
];

const HARD = "hard";
const WARNING = "warning";
const EXACT_START = "<!-- agora-style-audit: exact-start -->";
const EXACT_END = "<!-- agora-style-audit: exact-end -->";

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const lineAndColumn = (text, index) => {
  const before = text.slice(0, index);
  const lines = before.split("\n");
  return { line: lines.length, column: lines.at(-1).length + 1 };
};

const finding = (text, match, severity, category, rule, message) => ({
  severity,
  category,
  rule,
  message,
  excerpt: match[0],
  ...lineAndColumn(text, match.index),
});

const maskRange = (characters, start, end) => {
  for (let index = Math.max(0, start); index < Math.min(characters.length, end); index += 1) {
    if (characters[index] !== "\n") characters[index] = " ";
  }
};

export function maskExactText(text, exactTextRanges = []) {
  const characters = [...text];
  const patterns = [
    /```[\s\S]*?```/g,
    /~~~[\s\S]*?~~~/g,
    /`[^`\n]+`/g,
    /^\s*>.*$/gm,
    // Mask Markdown link target URLs so file paths like (agora-craft.md) do not trip lexical rules.
    /(?<=\]\()[^)\s]+(?=\))/g,
    // Mask Markdown tables so pipe rows do not concatenate into pseudo-sentences or dash false positives.
    /^\s*\|[^\n]*\|\s*$/gm,
    new RegExp(`${escapeRegExp(EXACT_START)}[\\s\\S]*?${escapeRegExp(EXACT_END)}`, "g"),
  ];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) maskRange(characters, match.index, match.index + match[0].length);
  }
  for (const rangeValue of exactTextRanges) maskRange(characters, rangeValue.start, rangeValue.end);
  return characters.join("");
}

function maskRegisterCollocations(masked, register) {
  const patterns = REGISTER_EXEMPT_COLLOCATIONS[register];
  if (!patterns?.length) return masked;
  const characters = [...masked];
  for (const pattern of patterns) {
    pattern.lastIndex = 0;
    for (const match of masked.matchAll(pattern)) {
      maskRange(characters, match.index, match.index + match[0].length);
    }
  }
  return characters.join("");
}

const scanRegex = (text, masked, regex, severity, category, rule, message, findings) => {
  regex.lastIndex = 0;
  for (const match of masked.matchAll(regex)) findings.push(finding(text, match, severity, category, rule, message));
};

const scanNonOverlapping = (text, masked, patterns, severity, category, rule, message, findings) => {
  const claimed = [];
  const overlaps = (start, end) => claimed.some(([left, right]) => start < right && end > left);
  for (const pattern of patterns) {
    pattern.lastIndex = 0;
    for (const match of masked.matchAll(pattern)) {
      const start = match.index;
      const end = start + match[0].length;
      if (overlaps(start, end)) continue;
      claimed.push([start, end]);
      findings.push(finding(text, match, severity, category, rule, message));
    }
  }
};

const unexplainedShorthandWarnings = (text, masked, findings) => {
  const claimed = [];
  const overlaps = (start, end) => claimed.some(([left, right]) => start < right && end > left);

  COMPRESSED_METRIC_ARROW.lastIndex = 0;
  for (const match of masked.matchAll(COMPRESSED_METRIC_ARROW)) {
    const start = match.index;
    const end = start + match[0].length;
    claimed.push([start, end]);
    findings.push(finding(
      text,
      match,
      WARNING,
      "register",
      "unexplained-shorthand",
      `Expand compressed metric telemetry "${match[0]}" into plain reader terms on non-technical surfaces.`,
    ));
  }

  for (const entry of PLAIN_SHORTHAND_TERMS) {
    if (entry.expanded && entry.expanded.test(masked)) continue;
    entry.pattern.lastIndex = 0;
    for (const match of masked.matchAll(entry.pattern)) {
      const start = match.index;
      const end = start + match[0].length;
      if (overlaps(start, end)) continue;
      claimed.push([start, end]);
      findings.push(finding(
        text,
        match,
        WARNING,
        "register",
        "unexplained-shorthand",
        `Expand specialist shorthand "${match[0]}" into plain reader terms (for example, ${entry.suggestion}) on non-technical surfaces.`,
      ));
    }
  }
};

const SPACED_HYPHEN_DASH = /(?<=\S)[ \t]+-{1,2}[ \t]+(?=\S)|(?<=\p{L})--(?=\p{L})/gu;

const dashSubstituteWarnings = (text, masked, findings) => {
  for (const match of masked.matchAll(SPACED_HYPHEN_DASH)) {
    const before = masked[match.index - 1] ?? "";
    const after = masked[match.index + match[0].length] ?? "";
    if (/\d/u.test(before) && /\d/u.test(after)) continue;
    findings.push(finding(text, match, WARNING, "punctuation", "spaced-hyphen-dash", "A hyphen standing in for a dash is its own pattern; recast the sentence instead."));
  }
};

const sentenceEntries = (text) => {
  const entries = [];
  let searchFrom = 0;
  for (const paragraph of segmentParagraphs(text)) {
    for (const sentence of segmentSentences(paragraph)) {
      const index = text.indexOf(sentence, searchFrom);
      entries.push({ sentence, index: index < 0 ? searchFrom : index, tokens: tokenize(sentence) });
      if (index >= 0) searchFrom = index + sentence.length;
    }
  }
  return entries;
};

const sentenceWarnings = (text, masked, register, findings) => {
  const entries = sentenceEntries(masked);
  const joinWords = new Set(["and", "but", "or", "because", "although", "while", "whereas", "which", "that", "whereby", "if", "when", "since"]);
  const prepositions = new Set(["of", "for", "with", "in", "through"]);
  const nounSuffix = /(?:tion|sion|ment|ness|ity|ance|ence|al|ure|ism|ship)$/u;
  const wordLimit = register === "legal" ? 50 : 28;
  const joinLimit = register === "legal" ? 5 : 3;

  for (const entry of entries) {
    const match = { 0: entry.sentence, index: entry.index };
    if (entry.tokens.length > wordLimit) findings.push(finding(text, match, WARNING, "sentence", "sentence-over-28-words", `Ordinary sentence has ${entry.tokens.length} words; review whether a split preserves meaning.`));
    const joins = entry.tokens.filter((token) => joinWords.has(token)).length;
    if (joins >= joinLimit) findings.push(finding(text, match, WARNING, "sentence", "three-or-more-joined-clauses", `Sentence contains ${joins} clause-join proxies.`));
    const prepCount = entry.tokens.filter((token) => prepositions.has(token)).length;
    if (prepCount >= 5) findings.push(finding(text, match, WARNING, "sentence", "preposition-stack", `Sentence contains ${prepCount} common prepositions.`));
    let nounRun = 0;
    let longest = 0;
    for (const token of entry.tokens) {
      nounRun = nounSuffix.test(token) ? nounRun + 1 : 0;
      longest = Math.max(longest, nounRun);
    }
    if (longest >= 3) findings.push(finding(text, match, WARNING, "sentence", "noun-stack", "Sentence contains a possible abstract noun stack."));
  }

  for (let index = 2; index < entries.length; index += 1) {
    const openings = entries.slice(index - 2, index + 1).map((entry) => entry.tokens.slice(0, 2).join(" "));
    if (openings[0] && openings.every((opening) => opening === openings[0])) {
      const entry = entries[index - 2];
      findings.push(finding(text, { 0: openings[0], index: entry.index }, WARNING, "structure", "repeated-openings", "Three consecutive sentences share the same two-word opening."));
    }
  }

  if (register === "plain") {
    for (let index = 3; index < entries.length; index += 1) {
      const firstWords = entries.slice(index - 3, index + 1).map((entry) => entry.tokens[0] ?? "");
      if (firstWords[0] && firstWords.every((word) => word === firstWords[0])) {
        const entry = entries[index - 3];
        findings.push(finding(text, { 0: firstWords[0], index: entry.index }, WARNING, "structure", "opener-monotony", `Four consecutive sentences start with "${firstWords[0]}"; vary sentence openings naturally.`));
      }
    }

    // Staccato micro-fragment chains: 3+ consecutive 1-to-5-word sentences in prose.
    let shortRun = 0;
    let runStart = null;
    for (const entry of entries) {
      const isHeadingOrList = /^(?:#{1,6}\s|[-*+]\s|\d+[.)]\s)/.test(entry.sentence.trim());
      if (!isHeadingOrList && entry.tokens.length >= 1 && entry.tokens.length <= 5 && /[.!?]$/.test(entry.sentence.trim())) {
        if (shortRun === 0) runStart = entry;
        shortRun += 1;
        if (shortRun === 3) {
          findings.push(finding(text, { 0: runStart.sentence, index: runStart.index }, WARNING, "structure", "staccato-fragment-chain", "Three or more consecutive ultra-short sentences create a formulaic staccato cadence."));
        }
      } else {
        shortRun = 0;
        runStart = null;
      }
    }
  }
};

const paragraphWarnings = (text, masked, findings) => {
  const paragraphs = segmentParagraphs(masked).map((paragraph) => ({
    paragraph,
    words: tokenize(paragraph).length,
    sentences: segmentSentences(paragraph).length,
  }));
  for (let index = 2; index < paragraphs.length; index += 1) {
    const group = paragraphs.slice(index - 2, index + 1);
    const sameSentenceCount = group.every((entry) => entry.sentences === group[0].sentences);
    const smallest = Math.min(...group.map((entry) => entry.words));
    const largest = Math.max(...group.map((entry) => entry.words));
    if (sameSentenceCount && smallest > 0 && largest / smallest <= 1.15) {
      const start = text.indexOf(group[0].paragraph);
      findings.push(finding(text, { 0: group[0].paragraph.slice(0, 80), index: Math.max(0, start) }, WARNING, "structure", "repeated-paragraph-shape", "Three consecutive paragraphs have nearly identical shapes."));
    }
  }
};

export function auditText(text, { register = "plain", exactTextRanges = [] } = {}) {
  if (!REGISTERS.has(register)) throw new Error(`unknown register: ${register}`);
  const masked = maskExactText(text, exactTextRanges);
  const vocabMasked = maskRegisterCollocations(masked, register);
  const advisoryVocab = REGISTER_ADVISORY_VOCABULARY[register] ?? new Set();
  const connectiveSeverity = FORMAL_CONNECTIVE_REGISTERS.has(register) ? WARNING : HARD;
  const findings = [];

  scanRegex(text, masked, /\u2014/gu, HARD, "punctuation", "u+2014", "Unicode U+2014 is forbidden outside exact text.", findings);
  scanRegex(text, masked, /[\u2018\u2019\u201c\u201d]/gu, HARD, "punctuation", "smart-quote", "Generated smart quotes are forbidden outside exact text.", findings);
  dashSubstituteWarnings(text, masked, findings);

  for (const word of GENERIC_AI_VOCABULARY) {
    const severity = advisoryVocab.has(word) ? WARNING : HARD;
    const message = severity === WARNING
      ? `Review "${word}" in ${register} register: keep when domain-load-bearing, replace if vague filler.`
      : "Canonical banned vocabulary requires an explicit exact-text exception.";
    scanRegex(text, vocabMasked, new RegExp(`\\b${escapeRegExp(word)}\\b`, "giu"), severity, "canonical", `banned-vocabulary:${word}`, message, findings);
  }
  for (const phrase of CANONICAL_CONNECTIVES) {
    const message = connectiveSeverity === WARNING
      ? `Formal connective "${phrase}" is permitted in ${register} prose when load-bearing; review for density.`
      : "Canonical banned connective requires an explicit formal-genre or exact-text exception.";
    scanRegex(text, masked, new RegExp(`\\b${escapeRegExp(phrase)}\\b`, "giu"), connectiveSeverity, "canonical", `banned-connective:${phrase}`, message, findings);
  }
  for (const [id, pattern] of CANONICAL_TEMPLATE_PATTERNS) {
    scanRegex(text, masked, pattern, HARD, "canonical", `banned-template:${id}`, "Canonical stock template is forbidden.", findings);
  }
  for (const phrase of CANONICAL_SIGNIFICANCE_TAILS) {
    scanRegex(text, masked, new RegExp(`,?\\s*${escapeRegExp(phrase)}\\b`, "giu"), HARD, "canonical", `significance-tail:${phrase}`, "Canonical significance tail is forbidden.", findings);
  }
  for (const [index, pattern] of CANONICAL_PROMPT_LEAKAGE.entries()) {
    scanRegex(text, masked, pattern, HARD, "canonical", `prompt-leakage:${index + 1}`, "Prompt or task meta-commentary is forbidden.", findings);
  }

  if (register === "plain") {
    for (const term of CONTROL_ROOM_TERMS) {
      scanRegex(text, masked, new RegExp(`\\b${escapeRegExp(term)}\\b`, "giu"), WARNING, "register", `control-room:${term}`, "Review whether the reader needs this internal control term.", findings);
    }
  }

  for (const [index, pattern] of FALSE_REFRAMES.entries()) scanRegex(text, masked, pattern, WARNING, "structure", `false-reframe:${index + 1}`, "Review generic false-reframe construction.", findings);
  for (const [index, pattern] of EVOLVED_NEGATIVE_PARALLELISM.entries()) scanRegex(text, masked, pattern, WARNING, "structure", `evolved-negative-parallelism:${index + 1}`, "Review modern negative-parallelism frame; state the real point directly.", findings);
  scanRegex(text, masked, EPISTEMIC_CRUTCH, WARNING, "wording", "epistemic-crutch", "Review modern epistemic filler or theatrical pivot.", findings);
  scanRegex(text, masked, QUESTION_FRAGMENT_THEATER, WARNING, "structure", "question-fragment-theater", "Review generic question-fragment theater.", findings);
  scanRegex(text, masked, CONVERSATIONAL_THEATER, WARNING, "structure", "conversational-theater", "Review conversational theater against the active voice.", findings);
  scanRegex(text, masked, CORPORATE_HELPERS, WARNING, "wording", "corporate-helper", "Replace a corporate helper phrase with a direct verb when meaning permits.", findings);
  if (register !== "legal" && register !== "audit") scanRegex(text, masked, LEGALISTIC_LEAKAGE, WARNING, "register", "legalistic-leakage", "Review legalistic wording outside a legal or audit register.", findings);
  scanRegex(text, masked, EMPTY_ANALYTICAL_ENDINGS, WARNING, "structure", "empty-analytical-ending", "Replace an empty analytical ending with the fact or needed inference.", findings);
  if (register === "plain") {
    scanRegex(text, masked, TRAILING_SO_CLAUSE, WARNING, "structure", "trailing-so-clause", "Review whether this so-clause spells out a consequence the reader already draws.", findings);
    scanRegex(text, masked, SOURCE_AS_DOCUMENT, WARNING, "register", "source-as-document", "Say what the person said or did instead of naming the source material.", findings);
    scanRegex(text, masked, ANNOUNCING_SENTENCE, WARNING, "structure", "announcing-sentence", "Review a sentence that announces what is coming instead of saying it.", findings);
    scanRegex(text, masked, TEASER_SIGNPOST, WARNING, "structure", "teaser-signpost", "Delete the teaser signpost and open on the concrete fact.", findings);
    scanRegex(text, masked, ANNOUNCED_QUOTE_LEAD_IN, WARNING, "structure", "announced-quote-lead-in", "Run the quote directly with plain attribution instead of announcing it.", findings);
    scanNonOverlapping(text, masked, DELIVERABLE_SELF_NARRATION, WARNING, "wording", "deliverable-self-narration", "Cut container praise and packaging adjectives; state what the file contains or lets the reader do.", findings);
    scanNonOverlapping(text, masked, PROMPT_CONSTRAINT_LEAKAGE, WARNING, "structure", "prompt-constraint-leakage", "Keep meeting duration, visual styling, tone or readability notes, and pack scaffolding as editing instructions rather than visible copy.", findings);
    scanRegex(text, masked, REDUNDANT_MODIFIER, WARNING, "wording", "redundant-modifier", "Cut redundant modifier doubling so every word adds new information.", findings);
    scanRegex(text, masked, ADJECTIVE_STACK, WARNING, "wording", "adjective-stack", "Cut stacked praise adjectives and replace them with concrete contents or actions.", findings);
    unexplainedShorthandWarnings(text, masked, findings);
  }

  sentenceWarnings(text, masked, register, findings);
  paragraphWarnings(text, masked, findings);

  findings.sort((left, right) => left.line - right.line || left.column - right.column || left.rule.localeCompare(right.rule));
  const hardFailures = findings.filter((item) => item.severity === HARD);
  const warnings = findings.filter((item) => item.severity === WARNING);
  return {
    schema_version: 1,
    register,
    pass: hardFailures.length === 0,
    hard_failure_count: hardFailures.length,
    warning_count: warnings.length,
    findings,
    limits: {
      authorship: "not assessed",
      detector_evasion: "not promised",
      factual_validation: "outside this lexical and structural tool",
      rewriting: "not performed",
    },
  };
}

export async function auditFile(path, options = {}) {
  return auditText(await readFile(path, "utf8"), options);
}
