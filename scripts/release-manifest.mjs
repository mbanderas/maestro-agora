export const compareAscii = (left, right) => (left < right ? -1 : left > right ? 1 : 0);

export const SEMVER_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+[0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*)?$/;

export const VERSION_MANIFEST_FILES = [
  "package.json",
  ".codex-plugin/plugin.json",
  ".claude-plugin/plugin.json",
];

// Single source of truth for files shipped inside skills/agora/.
// Updating this array automatically updates validate.mjs, pack-check.mjs,
// plugin-package.mjs, distribution-release-check.mjs, and release-bump.mjs.
export const SKILL_FILES = [
  "SKILL.md",
  "agents/openai.yaml",
  "references/agora-article-examples.md",
  "references/agora-article-runtime.md",
  "references/agora-case-studies.md",
  "references/agora-case-study-runtime.md",
  "references/agora-conversion-runtime.md",
  "references/agora-conversion.md",
  "references/agora-craft-runtime.md",
  "references/agora-craft.md",
  "references/agora-discoverability-runtime.md",
  "references/agora-financial-runtime.md",
  "references/agora-human-voice-runtime.md",
  "references/agora-invest.md",
  "references/agora-legal-runtime.md",
  "references/agora-marketing-runtime.md",
  "references/agora-marketing.md",
  "references/agora-publication.md",
  "references/agora-science-runtime.md",
  "references/agora-science.md",
  "references/agora-voice.md",
  "references/agora-writing-runtime.md",
  "references/human-voice-editing-reference.md",
  "scripts/article-typography-check.mjs",
  "scripts/publication-audit.mjs",
].sort(compareAscii);

export const ONBOARDING_SKILL_FILES = [
  "skills/agora-start/SKILL.md",
  "skills/agora-start/agents/openai.yaml",
].sort(compareAscii);

const SKILL_TREE_FILES = SKILL_FILES.map((file) => `skills/agora/${file}`);

const PLUGIN_STATIC_FILES = [
  ".codex-plugin/plugin.json",
  "DISCLAIMER.md",
  "LICENSE",
  "PRIVACY.md",
  "assets/icon.png",
];

// Deliberately independent of npm's broader distribution and the working tree.
export const PLUGIN_FILES = [
  ...PLUGIN_STATIC_FILES,
  ...SKILL_TREE_FILES,
  ...ONBOARDING_SKILL_FILES,
].sort(compareAscii);

const NPM_STATIC_FILES = [
  ".agents/plugins/marketplace.json",
  ".claude-plugin/marketplace.json",
  ".claude-plugin/plugin.json",
  ".codex-plugin/plugin.json",
  "DISCLAIMER.md",
  "LICENSE",
  "PRIVACY.md",
  "README.md",
  "assets/agora-orbit.svg",
  "assets/icon.png",
  "assets/maestro-agora-banner.png",
  "package.json",
  "scripts/discoverability-audit.mjs",
  "scripts/install.mjs",
  "scripts/style-audit-core.mjs",
  "scripts/style-audit.mjs",
  "scripts/task-voice-sketch.mjs",
  "scripts/voice-measure.mjs",
  "scripts/voice/check.mjs",
  "scripts/voice/features.mjs",
  "scripts/voice/gates.mjs",
  "scripts/voice/ingest.mjs",
  "scripts/voice/lexicon.mjs",
  "scripts/voice/pipeline.mjs",
  "scripts/voice/profile.mjs",
];

export const NPM_EXPECTED_FILES = [
  ...NPM_STATIC_FILES,
  ...SKILL_TREE_FILES,
  ...ONBOARDING_SKILL_FILES,
].sort(compareAscii);
