// Summary statistics for blind human reads. A baseline run reports rates and
// confirmed tells without a decision. A deciding run applies the manifest's
// predeclared rule. Reads are correlated within a reader and within a case,
// so the binomial bound below is optimistic.

const logChoose = (n, k) => {
  let total = 0;
  for (let index = 1; index <= k; index += 1) total += Math.log(n - k + index) - Math.log(index);
  return total;
};

const binomialCdf = (k, n, p) => {
  if (p <= 0) return 1;
  if (p >= 1) return k >= n ? 1 : 0;
  let total = 0;
  for (let index = 0; index <= k; index += 1) total += Math.exp(logChoose(n, index) + index * Math.log(p) + (n - index) * Math.log(1 - p));
  return Math.min(1, total);
};

// One-sided Clopper-Pearson upper bound: the largest p with P(X <= k) >= alpha.
export function upperBound(k, n, alpha = 0.05) {
  if (n === 0) return null;
  if (k >= n) return 1;
  let low = k / n;
  let high = 1;
  for (let step = 0; step < 60; step += 1) {
    const middle = (low + high) / 2;
    if (binomialCdf(k, n, middle) > alpha) low = middle;
    else high = middle;
  }
  return Math.round(high * 1000) / 1000;
}

const cleanTags = (tags) => (Array.isArray(tags) ? tags : []).map((tag) => String(tag).trim().toLowerCase()).filter(Boolean);

export function confirmedTags(reads, rule) {
  const byTag = new Map();
  for (const read of reads) {
    for (const tag of read.tags) {
      const entry = byTag.get(tag) ?? { readers: new Set(), casesByReader: new Map() };
      entry.readers.add(read.reader);
      const cases = entry.casesByReader.get(read.reader) ?? new Set();
      cases.add(read.id);
      entry.casesByReader.set(read.reader, cases);
      byTag.set(tag, entry);
    }
  }
  return [...byTag.entries()]
    .filter(([, entry]) => entry.readers.size >= rule.distinct_readers
      || [...entry.casesByReader.values()].some((cases) => cases.size >= rule.single_reader_cases))
    .map(([tag]) => tag)
    .sort();
}

export function collectReads({ key, readsFiles }) {
  const byLabel = new Map(key.cases.map((entry) => [entry.label, entry]));
  const reads = [];
  const excludedReaders = [];
  for (const file of readsFiles) {
    const reader = String(file.reader ?? "").trim();
    if (!reader) throw new Error("every reads file needs a reader name or code");
    if (file.prior_exposure !== false) {
      excludedReaders.push(reader);
      continue;
    }
    for (const read of file.reads) {
      const entry = byLabel.get(read.case);
      if (!entry) throw new Error(`unknown packet case: ${read.case}`);
      if (read.publish !== "A" && read.publish !== "B") throw new Error(`${reader} ${read.case}: publish must be A or B`);
      const agoraLabel = entry.a === "agora" ? "A" : "B";
      const guess = read.machine_guess === "A" || read.machine_guess === "B" ? read.machine_guess : null;
      reads.push({
        id: entry.id,
        reader,
        chosen: read.publish === agoraLabel ? "agora" : "control",
        why_not_other: String(read.why_not_other ?? "").trim(),
        machine_guess_correct: guess === null ? null : guess === agoraLabel,
        machine_confidence: Number.isInteger(read.machine_confidence) ? read.machine_confidence : null,
        tags: cleanTags(read.tags),
      });
    }
  }
  return { reads, excludedReaders };
}

export function summarizeReads({ manifest, key, readsFiles, mode = "baseline", baseline = null }) {
  const config = manifest.human_read;
  const { reads, excludedReaders } = collectReads({ key, readsFiles });
  const readers = [...new Set(reads.map((read) => read.reader))].sort();
  const notChosen = reads.filter((read) => read.chosen === "control");
  const guesses = reads.filter((read) => read.machine_guess_correct !== null);
  const rate = reads.length === 0 ? null : notChosen.length / reads.length;
  const agoraTags = confirmedTags(notChosen, config.confirmed_tag_rule);
  const summary = {
    schema_version: 1,
    mode,
    readers,
    excluded_readers: excludedReaders,
    reads: reads.length,
    agora_not_chosen: notChosen.length,
    agora_not_chosen_rate: rate,
    agora_not_chosen_upper_95: upperBound(notChosen.length, reads.length),
    machine_guesses: guesses.length,
    machine_guess_correct: guesses.filter((read) => read.machine_guess_correct).length,
    confirmed_agora_tags: agoraTags,
    agora_not_chosen_reasons: notChosen.filter((read) => read.why_not_other).map(({ id, reader, why_not_other, tags }) => ({ id, reader, why_not_other, tags })),
    control_not_chosen_reasons: reads.filter((read) => read.chosen === "agora" && read.why_not_other).map(({ id, reader, why_not_other, tags }) => ({ id, reader, why_not_other, tags })),
    decision: null,
    limits: {
      authorship: "not assessed; machine guesses record reader perception only",
      detector_evasion: "not promised",
      dependence: "reads are correlated within reader and within case; the binomial bound is optimistic",
    },
  };
  if (mode === "deciding") summary.decision = decide({ rule: config.deciding, summary, baseline });
  return summary;
}

function decide({ rule, summary, baseline }) {
  const checks = {
    enough_readers: summary.readers.length >= rule.minimum_readers,
    enough_reads: summary.reads >= rule.minimum_reads,
    not_chosen_share: summary.agora_not_chosen <= Math.floor(summary.reads * rule.maximum_not_chosen_share),
  };
  if (baseline) {
    checks.fresh_readers = !summary.readers.some((reader) => baseline.readers.includes(reader));
    if (baseline.agora_not_chosen_rate > 0.5) {
      checks.drop_from_baseline = summary.agora_not_chosen_rate <= baseline.agora_not_chosen_rate - rule.minimum_drop_when_baseline_above_half;
    }
    checks.no_reconfirmed_baseline_tags = !summary.confirmed_agora_tags.some((tag) => baseline.confirmed_agora_tags.includes(tag));
  } else {
    checks.baseline_supplied = false;
  }
  return {
    pass: Object.values(checks).every(Boolean),
    checks,
    external_checks_required: rule.external,
  };
}
