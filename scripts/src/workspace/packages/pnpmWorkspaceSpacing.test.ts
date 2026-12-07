import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { WORKSPACE_FILE } from "@esposter/configuration/constants";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

// A top-level key and the comment lines above it are one block, set off from the block before by a blank line. A key
// that shares a block with another key has lost its blank line, and its comment reads as part of the key above it.
describe("pnpmWorkspaceSpacing", () => {
  test("every top-level key opens its own block, set off by exactly one blank line", () => {
    expect.hasAssertions();

    const workspaceFile = readFileSync(resolve(REPOSITORY_ROOT, WORKSPACE_FILE), "utf8");
    const gluedKeys = workspaceFile.split("\n\n").flatMap((block) =>
      block
        .split("\n")
        .filter((line) => line !== "" && !line.startsWith(" ") && !line.startsWith("#"))
        .slice(1),
    );

    expect(workspaceFile).not.toContain("\n\n\n");
    expect(gluedKeys).toStrictEqual([]);
  });
});
