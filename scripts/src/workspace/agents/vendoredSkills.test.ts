import type { SkillsLock } from "#src/models/sweeps/SkillsLock";

import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { SKILLS_DIRECTORY, SKILLS_LOCK_FILE } from "#src/services/sweeps/constants";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, test } from "vitest";

interface SkillFile {
  content: Buffer;
  path: string;
}

// A file with a NUL byte is binary and hashed as it is; any other file's CRLF is read as LF
const normalizeLineEndings = (content: Buffer): Buffer =>
  content.includes(0) || !content.includes("\r\n")
    ? content
    : Buffer.from(content.toString("latin1").replaceAll("\r\n", "\n"), "latin1");

describe("vendoredSkills", () => {
  const EXCLUDED_FILE_NAME = "metadata.json";
  const EXCLUDED_DIRECTORY_NAMES = new Set(["__pycache__", "__pypackages__", ".git"]);

  // Whether a file sits under one of the folders the hash leaves out, at any depth
  const checkIsInExcludedDirectory = (path: string): boolean =>
    path
      .split("/")
      .slice(0, -1)
      .some((name) => EXCLUDED_DIRECTORY_NAMES.has(name));

  const readSkillFiles = (directory: string): SkillFile[] =>
    readdirSync(directory, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name !== EXCLUDED_FILE_NAME)
      .map((entry) => relative(directory, join(entry.parentPath, entry.name)).replaceAll("\\", "/"))
      .filter((path) => !checkIsInExcludedDirectory(path))
      .map((path) => ({ content: readFileSync(join(directory, path)), path }));

  // The content hash the skills installer records as `computedHash`, computed the way the installer computes it.
  // Each file's path and bytes go in path order, so one changed byte in any file of a copy changes the hash
  const hashSkillFolder = (directory: string): string => {
    const files = readSkillFiles(directory)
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

  const skillsLock = parseMachineJson<SkillsLock>(readFileSync(join(REPOSITORY_ROOT, SKILLS_LOCK_FILE), "utf8"));

  // A vendored copy is its publisher's bytes, so a hand edit to any of its files fails here, not at the next refresh
  test.each(Object.entries(skillsLock.skills))(
    "holds the vendored %s copy to the computedHash its lock records",
    (name, { computedHash }) => {
      expect.hasAssertions();

      expect(hashSkillFolder(join(REPOSITORY_ROOT, SKILLS_DIRECTORY, name))).toBe(computedHash);
    },
  );
});
