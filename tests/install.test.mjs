import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { execFile, spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const INSTALLER = join(ROOT, "scripts", "install.mjs");
const SOURCE_ROOT = join(ROOT, "skills", "agora");
const execFileAsync = promisify(execFile);

async function listFiles(root, base = root) {
  const { readdir } = await import("node:fs/promises");
  const entries = await readdir(root, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) files.push(...(await listFiles(path, base)));
    if (entry.isFile()) files.push(relative(base, path).replaceAll("\\", "/"));
  }
  return files;
}

function run(args) {
  return spawnSync(process.execPath, [INSTALLER, ...args], {
    cwd: ROOT,
    encoding: "utf8",
  });
}

async function withTemp(callback) {
  const root = await mkdtemp(join(tmpdir(), "agora-skill-test-"));
  try {
    await callback(root);
  } finally {
    await rm(root, { force: true, recursive: true });
  }
}

async function assertInstalled(path) {
  const [sourceFiles, installedFiles] = await Promise.all([
    listFiles(SOURCE_ROOT),
    listFiles(path),
  ]);
  assert.deepEqual(installedFiles, sourceFiles);
  for (const file of sourceFiles) {
    const [source, installed] = await Promise.all([
      readFile(join(SOURCE_ROOT, file)),
      readFile(join(path, file)),
    ]);
    assert.deepEqual(installed, source, file);
  }
}

test("universal user install writes the shared and Claude locations", async () => {
  await withTemp(async (home) => {
    const result = run(["--target", "universal", "--home", home]);
    assert.equal(result.status, 0, result.stderr);
    await assertInstalled(join(home, ".agents", "skills", "agora"));
    await assertInstalled(join(home, ".claude", "skills", "agora"));
  });
});

test("native project targets use each host's documented directory", async () => {
  const expected = {
    claude: [".claude", "skills"],
    codex: [".agents", "skills"],
    copilot: [".github", "skills"],
    cursor: [".cursor", "skills"],
    gemini: [".gemini", "skills"],
    windsurf: [".windsurf", "skills"],
  };
  await Promise.all(Object.entries(expected).map(([target, path]) => withTemp(async (project) => {
    await execFileAsync(process.execPath, [INSTALLER, "--target", target, "--scope", "project", "--project", project], {
      cwd: ROOT,
      encoding: "utf8",
      windowsHide: true,
    });
    await assertInstalled(join(project, ...path, "agora"));
  })));
});

test("a different existing copy requires --force", async () => {
  await withTemp(async (home) => {
    const args = ["--target", "shared", "--home", home];
    assert.equal(run(args).status, 0);
    const skill = join(home, ".agents", "skills", "agora", "SKILL.md");
    await writeFile(skill, "changed locally\n", "utf8");

    const refused = run(args);
    assert.equal(refused.status, 1);
    assert.match(refused.stderr, /differs/);

    const replaced = run([...args, "--force"]);
    assert.equal(replaced.status, 0, replaced.stderr);
    await assertInstalled(join(home, ".agents", "skills", "agora"));
  });
});

test("universal install preflights every destination before writing", async () => {
  await withTemp(async (home) => {
    const conflict = join(home, ".claude", "skills", "agora");
    await mkdir(conflict, { recursive: true });
    await writeFile(join(conflict, "SKILL.md"), "different copy\n", "utf8");

    const result = run(["--target", "universal", "--home", home]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /differs/);
    await assert.rejects(
      readFile(join(home, ".agents", "skills", "agora", "SKILL.md")),
    );
  });
});

test("universal install prepares every copy before committing any", async () => {
  await withTemp(async (home) => {
    await writeFile(join(home, ".claude"), "blocks the native directory\n", "utf8");

    const result = run(["--target", "universal", "--home", home, "--force"]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /no installed copy was changed/);
    await assert.rejects(
      readFile(join(home, ".agents", "skills", "agora", "SKILL.md")),
    );
  });
});

test("dry run reports destinations without writing", async () => {
  await withTemp(async (home) => {
    const result = run(["--", "--target", "universal", "--home", home, "--dry-run"]);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /would install/);
    await assert.rejects(readFile(join(home, ".agents", "skills", "agora", "SKILL.md")));
  });
});
