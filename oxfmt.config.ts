import type { OxfmtConfig } from "oxfmt";

import oxfmtConfiguration from "@esposter/configuration/oxfmt";
import { existsSync, readFileSync } from "node:fs";

import { AGENT_DIRECTORY } from "./packages/configuration/src/services/constants.ts";

// The formatter finds its configuration at the repository root.
// The configuration itself is the shared package's, and a generator formatting its output reads it too.
// A vendored skill is its publisher's bytes, which its lock entry hashes, so a format pass never rewrites its folder.
// A tree with no vendored skill has no lock, as a copy of this config in a scratch formatter tree has none
// The lock holds no dates, and this root config cannot import `scripts`' parseMachineJson
const skillsLockUrl = new URL("skills-lock.json", import.meta.url);
const skillsLock: { skills: Record<string, unknown> } = existsSync(skillsLockUrl)
  ? /* oxlint-disable-next-line no-restricted-properties -- runtime: this root config cannot import scripts'
       parseMachineJson, and the lock holds no dates */
    JSON.parse(readFileSync(skillsLockUrl, "utf8"))
  : { skills: {} };
const vendoredSkillPatterns = Object.keys(skillsLock.skills).map((name) => `${AGENT_DIRECTORY}/skills/${name}/**`);

const rootOxfmtConfiguration: OxfmtConfig = {
  ...oxfmtConfiguration,
  ignorePatterns: [...(oxfmtConfiguration.ignorePatterns ?? []), ...vendoredSkillPatterns],
};

export default rootOxfmtConfiguration;
