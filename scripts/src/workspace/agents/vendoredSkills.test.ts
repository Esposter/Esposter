import type { SkillsLock } from "#src/models/sweeps/SkillsLock";

import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { SKILLS_LOCK_FILE } from "#src/services/sweeps/constants";
import { AGENT_DIRECTORY } from "@esposter/configuration/constants";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const EXCLUDED_FILE_NAME = "metadata.json";
const EXCLUDED_DIRECTORY_NAMES = new Set(["__pycache__", "__pypackages__", ".git"]);

interface SkillFile {
  content: Buffer;
  path: string;
}

const readSkillFiles = async (directory: string, prefix = ""): Promise<SkillFile[]> => {
  const entries = await readdir(join(directory, prefix), { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry): Promise<SkillFile[]> => {
      const path = `${prefix}${entry.name}`;
      if (entry.isDirectory())
        return EXCLUDED_DIRECTORY_NAMES.has(entry.name) ? [] : readSkillFiles(directory, `${path}/`);
      if (!entry.isFile() || entry.name === EXCLUDED_FILE_NAME) return [];
      return [{ content: await readFile(join(directory, path)), path }];
    }),
  );
  return files.flat();
};

// A file with a NUL byte is binary and hashed as it is; any other file's CRLF is read as LF
const normalizeLineEndings = (content: Buffer): Buffer =>
  content.includes(0) || !content.includes("\r\n")
    ? content
    : Buffer.from(content.toString("latin1").replaceAll("\r\n", "\n"), "latin1");

// The content hash the skills installer records as `computedHash`, computed the way the installer computes it.
// Each file's path and bytes go in path order, so one changed byte in any file of a copy changes the hash
const hashSkillFolder = async (directory: string): Promise<string> => {
  const files = (await readSkillFiles(directory))
    .map(({ content, path }) => ({ content: normalizeLineEndings(content), path: Buffer.from(path, "utf8") }))
    .toSorted((firstFile, secondFile) => Buffer.compare(firstFile.path, secondFile.path));
  const hash = createHash("sha256");
  for (const { content, path } of files) {
    hash.update(path);
    hash.update("\0");
    hash.update(String(content.length));
    hash.update("\0");
    hash.update(content);
  }
  return hash.digest("hex");
};

describe("vendoredSkills", () => {
  const skillsLock = parseMachineJson<SkillsLock>(readFileSync(join(REPOSITORY_ROOT, SKILLS_LOCK_FILE), "utf8"));

  // A vendored copy is its publisher's bytes, so a hand edit to any of its files fails here, not at the next refresh
  test.each(Object.entries(skillsLock.skills))(
    "holds the vendored %s copy to the computedHash its lock records",
    async (name, { computedHash }) => {
      expect.hasAssertions();

      await expect(hashSkillFolder(join(REPOSITORY_ROOT, AGENT_DIRECTORY, "skills", name))).resolves.toBe(computedHash);
    },
  );
});
