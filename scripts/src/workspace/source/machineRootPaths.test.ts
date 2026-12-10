import type { HandWrittenPage } from "#src/models/workspace/HandWrittenPage";

import { getLineMatches } from "#src/services/workspace/getLineMatches";
import { readHandWrittenPages } from "#src/services/workspace/readHandWrittenPages";
import { TREE_READ_TIMEOUT_MS } from "#src/workspace/constants.test";
import { describe, expect, test } from "vitest";

describe("getMachineRootPaths", () => {
  // A path into one person's home folder, which goes stale on the next machine and on the next rename: a `~/` followed
  // By a name, or an absolute user folder with its name spelled out. The root is written as its placeholder instead
  // (`repo-owned-facts`, "Machine roots"). A `<placeholder>` is not a name, and `~~/` is Nuxt's own import alias
  const MACHINE_ROOT_REGEX = /(?<path>(?<![~\w])~\/[.\w-]+|(?:[A-Za-z]:\\Users|\/c\/Users|\/Users)[\\/][\w.-]+)/giu;
  const getMachineRootPaths = (files: HandWrittenPage[]): string[] => getLineMatches(files, MACHINE_ROOT_REGEX, "path");

  test.each([
    ["a home-folder path", "`~/a`", "~/a"],
    ["a dotted home-folder path", "~/.a", "~/.a"],
    ["a Windows user folder", String.raw`C:\Users\a`, String.raw`C:\Users\a`],
    ["a Git Bash user folder", "/c/Users/a", "/c/Users/a"],
    ["a macOS user folder", "/Users/a", "/Users/a"],
  ])("flags %s", (_label, markdown, path) => {
    expect.hasAssertions();

    expect(getMachineRootPaths([{ markdown, path: "a.md" }])).toStrictEqual([`a.md:1 → ${path}`]);
  });

  test.each([
    ["a placeholder for the root", "`{data-root}`"],
    ["a placeholder for the user", "`C:\\Users\\<user>\\`"],
    ["the Nuxt import alias", "`~~/a`"],
    ["a repository path from the root", "`packages/a`"],
    ["a source folder named home", "`a/home/a`"],
  ])("leaves %s alone", (_label, markdown) => {
    expect.hasAssertions();

    expect(getMachineRootPaths([{ markdown, path: "a.md" }])).toStrictEqual([]);
  });

  test("reports the line the path is on", () => {
    expect.hasAssertions();

    expect(getMachineRootPaths([{ markdown: "a\n\n~/a/a", path: "a.md" }])).toStrictEqual(["a.md:3 → ~/a"]);
  });

  // Why the check exists: a path into a home folder is true on one machine and stale on every other, and a rename of
  // The project leaves it pointing at a folder that no longer exists
  test("no hand-written page in the repository names one", { timeout: TREE_READ_TIMEOUT_MS }, async () => {
    expect.hasAssertions();

    const files = await readHandWrittenPages();

    expect(getMachineRootPaths(files)).toStrictEqual([]);
  });
});
