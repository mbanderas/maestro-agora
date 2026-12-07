#!/usr/bin/env node

import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  approvalErrors,
  collectDistributionInventory,
  createDistributionManifest,
  DISTRIBUTION_POLICY,
} from "./distribution-release-check.mjs";
import { createExternalFileManifest } from "./external-artifact-manifest.mjs";
import {
  NPM_EXPECTED_FILES,
  SEMVER_PATTERN,
  VERSION_MANIFEST_FILES,
} from "./release-manifest.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BANNED_TYPOGRAPHY = /[\u2014\u2018\u2019\u201c\u201d]/;

export function usage() {
  return `Bump release manifests and generate the versioned distribution lock.

Usage:
  npm run release:bump -- <semver> --title "<release summary>" [--approved-by mbanderas] [--dry-run]

Options:
  --title <text>         Required single-line release summary for the distribution record.
  --approved-by <owner>  Owner handle recorded in approval (default: mbanderas).
  --recorded-at <iso>    ISO-8601 UTC timestamp (default: current time).
  --root <path>          Repository root override (default: repo root).
  --dry-run              Validate and preview changes without writing any files.
  -h, --help             Show this help.`;
}

function takeValue(argv, index, flag) {
  const value = argv[index + 1];
  if (value === undefined || value.startsWith("--")) {
    throw new Error(`${flag} requires a value`);
  }
  return value;
}

export function parseArgs(argv) {
  const options = {
    approvedBy: "mbanderas",
    dryRun: false,
    help: false,
    recordedAt: null,
    root: ROOT,
    title: null,
    version: null,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--") {
      continue;
    } else if (arg === "-h" || arg === "--help") {
      options.help = true;
    } else if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--title") {
      options.title = takeValue(argv, index, arg);
      index += 1;
    } else if (arg.startsWith("--title=")) {
      options.title = arg.slice("--title=".length);
    } else if (arg === "--approved-by") {
      options.approvedBy = takeValue(argv, index, arg);
      index += 1;
    } else if (arg.startsWith("--approved-by=")) {
      options.approvedBy = arg.slice("--approved-by=".length);
    } else if (arg === "--recorded-at") {
      options.recordedAt = takeValue(argv, index, arg);
      index += 1;
    } else if (arg.startsWith("--recorded-at=")) {
      options.recordedAt = arg.slice("--recorded-at=".length);
    } else if (arg === "--root") {
      options.root = resolve(takeValue(argv, index, arg));
      index += 1;
    } else if (arg.startsWith("--root=")) {
      options.root = resolve(arg.slice("--root=".length));
    } else if (arg.startsWith("-")) {
      throw new Error(`unknown option: ${arg}`);
    } else if (options.version === null) {
      options.version = arg;
    } else {
      throw new Error(`unexpected positional argument: ${arg}`);
    }
  }

  return options;
}

function formatJsonLf(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

export async function bumpRelease({
  root = ROOT,
  version,
  title,
  approvedBy = "mbanderas",
  recordedAt = new Date().toISOString(),
  dryRun = false,
  listNpmFiles = async () => NPM_EXPECTED_FILES,
} = {}) {
  if (typeof version !== "string" || !SEMVER_PATTERN.test(version)) {
    throw new Error(`version must be a valid semantic version (received: ${String(version)})`);
  }
  if (typeof title !== "string" || title.trim().length === 0 || /[\r\n]/.test(title)) {
    throw new Error("--title must be a nonempty single-line string");
  }
  if (BANNED_TYPOGRAPHY.test(title)) {
    throw new Error("--title must not contain em dashes or smart quotes");
  }
  const cleanTitle = title.trim();
  const approval = {
    decision: "approved",
    basis: "explicit-release-request",
    approved_by: approvedBy,
    recorded_at: recordedAt,
  };
  const approvalProblems = approvalErrors(approval);
  if (approvalProblems.length > 0) {
    throw new Error(approvalProblems.join("; "));
  }

  const originals = [];
  const nextPayloads = new Map();
  let previousVersion = null;
  for (const relPath of VERSION_MANIFEST_FILES) {
    const absPath = join(root, ...relPath.split("/"));
    const raw = await readFile(absPath, "utf8");
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error(`${relPath} must contain a JSON object`);
    }
    if (relPath === "package.json") previousVersion = parsed.version;
    parsed.version = version;
    const updated = formatJsonLf(parsed);
    originals.push({ relPath, absPath, raw });
    nextPayloads.set(relPath, updated);
  }

  const manifestRelPath = `evals/releases/v${version}.distribution.json`;
  const manifestAbsPath = join(root, ...manifestRelPath.split("/"));

  if (dryRun) {
    const current = await collectDistributionInventory(root, { listNpmFiles });
    const simulatedFiles = current.inventory.files.map((entry) => {
      const updated = nextPayloads.get(entry.path);
      if (updated === undefined) return entry;
      return {
        path: entry.path,
        sha256: createHash("sha256").update(updated, "utf8").digest("hex"),
      };
    });
    const manifest = {
      schema_version: 1,
      version,
      title: cleanTitle,
      policy: DISTRIBUTION_POLICY,
      approval: { ...approval },
      blind_superiority: "not-established",
      npm_files: current.npm_files,
      plugin_files: current.plugin_files,
      inventory: createExternalFileManifest({ root: ".", files: simulatedFiles }),
      core_sha256: current.core_sha256,
    };
    return {
      previousVersion,
      version,
      title: cleanTitle,
      dryRun: true,
      updatedFiles: [...VERSION_MANIFEST_FILES],
      manifestPath: manifestRelPath,
      manifest,
    };
  }

  const written = [];
  try {
    for (const item of originals) {
      await writeFile(item.absPath, nextPayloads.get(item.relPath), "utf8");
      written.push(item);
    }
    const manifest = await createDistributionManifest({
      root,
      title: cleanTitle,
      approval,
      listNpmFiles,
    });
    await mkdir(dirname(manifestAbsPath), { recursive: true });
    await writeFile(manifestAbsPath, formatJsonLf(manifest), "utf8");
    return {
      previousVersion,
      version,
      title: cleanTitle,
      dryRun: false,
      updatedFiles: [...VERSION_MANIFEST_FILES],
      manifestPath: manifestRelPath,
      manifest,
    };
  } catch (error) {
    for (const item of written) {
      await writeFile(item.absPath, item.raw, "utf8").catch(() => {});
    }
    throw error;
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    process.stdout.write(`${usage()}\n`);
    return;
  }
  const result = await bumpRelease({
    root: options.root,
    version: options.version,
    title: options.title,
    approvedBy: options.approvedBy,
    recordedAt: options.recordedAt ?? new Date().toISOString(),
    dryRun: options.dryRun,
  });
  const prefix = result.dryRun ? "Dry run" : "Release prepared";
  process.stdout.write(`${prefix}: ${result.previousVersion} -> ${result.version}\n`);
  process.stdout.write(`Title: ${result.title}\n`);
  process.stdout.write(`${result.dryRun ? "Would update" : "Updated"}:\n`);
  for (const file of result.updatedFiles) process.stdout.write(`  - ${file}\n`);
  process.stdout.write(
    `${result.dryRun ? "Would write" : "Wrote"}: ${result.manifestPath} (${result.manifest.inventory.file_count} files, core_sha256: ${result.manifest.core_sha256})\n`,
  );
  if (!result.dryRun) {
    process.stdout.write("Next: npm run release:check\n");
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    process.stderr.write(`Release bump failed: ${error.message}\n`);
    process.exitCode = 1;
  });
}
