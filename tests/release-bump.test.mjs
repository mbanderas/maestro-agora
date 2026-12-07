import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import {
  DISTRIBUTION_TOOLS,
  verifyDistributionRelease,
} from "../scripts/distribution-release-check.mjs";
import { buildPlugin } from "../scripts/plugin-package.mjs";
import { bumpRelease, parseArgs } from "../scripts/release-bump.mjs";
import {
  NPM_EXPECTED_FILES,
  PLUGIN_FILES,
  VERSION_MANIFEST_FILES,
} from "../scripts/release-manifest.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BUMP_SCRIPT = join(ROOT, "scripts", "release-bump.mjs");
const ALL_FIXTURE_FILES = [...new Set([...NPM_EXPECTED_FILES, ...PLUGIN_FILES, ...DISTRIBUTION_TOOLS])];
const FIXED_TIME = "2026-12-07T12:00:00.000Z";
const execFileAsync = promisify(execFile);

const cachedFixtureFiles = await Promise.all(
  ALL_FIXTURE_FILES.map(async (relPath) => [relPath, await readFile(join(ROOT, ...relPath.split("/")))]),
);
const cachedFixtureDirs = [...new Set(
  ALL_FIXTURE_FILES.map((relPath) => dirname(relPath)).filter((dir) => dir !== "."),
)];

async function createRepoFixture(t) {
  const root = await mkdtemp(join(tmpdir(), "agora-release-bump-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await Promise.all(cachedFixtureDirs.map((dir) => mkdir(join(root, ...dir.split("/")), { recursive: true })));
  await Promise.all(cachedFixtureFiles.map(([relPath, bytes]) => writeFile(join(root, ...relPath.split("/")), bytes)));
  return root;
}

test("parseArgs parses positional semver and flags", () => {
  const parsed = parseArgs(["--", "2.0.0", "--title", "Multi-domain runtimes", "--approved-by=mbanderas", "--dry-run"]);
  assert.equal(parsed.version, "2.0.0");
  assert.equal(parsed.title, "Multi-domain runtimes");
  assert.equal(parsed.approvedBy, "mbanderas");
  assert.equal(parsed.dryRun, true);
  assert.equal(parsed.help, false);
  assert.throws(() => parseArgs(["2.0.0", "--unknown"]), /unknown option/);
  assert.throws(() => parseArgs(["2.0.0", "2.0.1", "--title", "Duplicate"]), /unexpected positional/);
  assert.throws(() => parseArgs(["2.0.0", "--title"]), /requires a value/);
});

test("bumpRelease updates all version manifests and writes a verifiable LF distribution lock", async (t) => {
  const root = await createRepoFixture(t);
  const result = await bumpRelease({
    root,
    version: "2.0.0",
    title: "Multi-domain runtimes and fast release tooling",
    recordedAt: FIXED_TIME,
  });

  assert.equal(result.dryRun, false);
  assert.equal(result.version, "2.0.0");
  assert.equal(result.manifestPath, "evals/releases/v2.0.0.distribution.json");

  for (const relPath of VERSION_MANIFEST_FILES) {
    const raw = await readFile(join(root, ...relPath.split("/")), "utf8");
    assert.ok(!raw.includes("\r\n"), `${relPath} must use LF line endings`);
    assert.ok(raw.endsWith("\n"), `${relPath} must end with LF`);
    assert.equal(JSON.parse(raw).version, "2.0.0", `${relPath} version mismatch`);
  }

  const manifestRaw = await readFile(join(root, ...result.manifestPath.split("/")), "utf8");
  assert.ok(!manifestRaw.includes("\r\n"), "distribution manifest must use LF line endings");
  assert.ok(manifestRaw.endsWith("\n"), "distribution manifest must end with LF");
  const manifest = JSON.parse(manifestRaw);
  assert.equal(manifest.version, "2.0.0");
  assert.equal(manifest.title, "Multi-domain runtimes and fast release tooling");
  assert.equal(manifest.approval.approved_by, "mbanderas");
  assert.equal(manifest.approval.recorded_at, FIXED_TIME);

  const errors = await verifyDistributionRelease(root, {
    listNpmFiles: async () => NPM_EXPECTED_FILES,
  });
  assert.deepEqual(errors, []);

  const plugin = await buildPlugin(root);
  assert.equal(plugin.version, "2.0.0");
});

test("dry-run previews the exact manifest without mutating any files", async (t) => {
  const root = await createRepoFixture(t);
  const before = await Promise.all(
    VERSION_MANIFEST_FILES.map(async (relPath) => [relPath, await readFile(join(root, ...relPath.split("/")), "utf8")]),
  );

  const preview = await bumpRelease({
    root,
    version: "2.1.0",
    title: "Dry run preview release",
    recordedAt: FIXED_TIME,
    dryRun: true,
  });

  assert.equal(preview.dryRun, true);
  assert.equal(preview.manifest.version, "2.1.0");
  for (const [relPath, original] of before) {
    assert.equal(await readFile(join(root, ...relPath.split("/")), "utf8"), original, `${relPath} was mutated`);
  }
  await assert.rejects(access(join(root, "evals", "releases", "v2.1.0.distribution.json")));

  const actual = await bumpRelease({
    root,
    version: "2.1.0",
    title: "Dry run preview release",
    recordedAt: FIXED_TIME,
    dryRun: false,
  });
  assert.deepEqual(preview.manifest, actual.manifest);
});

test("bumpRelease rejects invalid semver, title, typography, and approval without writing files", async (t) => {
  const root = await createRepoFixture(t);
  const pkgBefore = await readFile(join(root, "package.json"), "utf8");

  for (const badVersion of [null, "", "v2.0.0", "2.0", "02.0.0", "../2.0.0"]) {
    await assert.rejects(
      bumpRelease({ root, version: badVersion, title: "Valid title", recordedAt: FIXED_TIME }),
      /semantic version/,
    );
  }
  for (const badTitle of [null, "", "   ", "Line 1\nLine 2"]) {
    await assert.rejects(
      bumpRelease({ root, version: "2.0.0", title: badTitle, recordedAt: FIXED_TIME }),
      /--title/,
    );
  }
  await assert.rejects(
    bumpRelease({ root, version: "2.0.0", title: "Release \u2014 invalid dash", recordedAt: FIXED_TIME }),
    /em dashes or smart quotes/,
  );
  await assert.rejects(
    bumpRelease({ root, version: "2.0.0", title: "Valid title", approvedBy: "other-user", recordedAt: FIXED_TIME }),
    /approval\.approved_by/,
  );
  await assert.rejects(
    bumpRelease({ root, version: "2.0.0", title: "Valid title", recordedAt: "not-a-timestamp" }),
    /recorded_at/,
  );

  assert.equal(await readFile(join(root, "package.json"), "utf8"), pkgBefore);
});

test("bumpRelease rolls back version manifests if inventory collection fails", async (t) => {
  const root = await createRepoFixture(t);
  const originals = await Promise.all(
    VERSION_MANIFEST_FILES.map(async (relPath) => [relPath, await readFile(join(root, ...relPath.split("/")), "utf8")]),
  );

  await assert.rejects(
    bumpRelease({
      root,
      version: "2.0.0",
      title: "Rollback test",
      recordedAt: FIXED_TIME,
      listNpmFiles: async () => { throw new Error("simulated inventory failure"); },
    }),
    /simulated inventory failure/,
  );

  for (const [relPath, original] of originals) {
    assert.equal(await readFile(join(root, ...relPath.split("/")), "utf8"), original, `${relPath} was not rolled back`);
  }
  await assert.rejects(access(join(root, "evals", "releases", "v2.0.0.distribution.json")));
});

test("CLI runs end-to-end against a temp repository and supports --help and --dry-run", async (t) => {
  const root = await createRepoFixture(t);
  const [help, dry] = await Promise.all([
    execFileAsync(process.execPath, [BUMP_SCRIPT, "--help"], { encoding: "utf8", windowsHide: true }),
    execFileAsync(
      process.execPath,
      [BUMP_SCRIPT, "2.0.0", "--title", "CLI bump test", "--root", root, "--dry-run"],
      { encoding: "utf8", windowsHide: true },
    ),
  ]);
  assert.match(help.stdout, /npm run release:bump/);
  assert.match(dry.stdout, /Dry run: .* -> 2\.0\.0/);
  await assert.rejects(access(join(root, "evals", "releases", "v2.0.0.distribution.json")));

  const run = await execFileAsync(
    process.execPath,
    [BUMP_SCRIPT, "2.0.0", "--title", "CLI bump test", "--approved-by", "mbanderas", "--root", root],
    { encoding: "utf8", windowsHide: true },
  );
  assert.match(run.stdout, /Release prepared: .* -> 2\.0\.0/);
  assert.match(run.stdout, /Next: npm run release:check/);

  const errors = await verifyDistributionRelease(root, {
    listNpmFiles: async () => NPM_EXPECTED_FILES,
  });
  assert.deepEqual(errors, []);
});
