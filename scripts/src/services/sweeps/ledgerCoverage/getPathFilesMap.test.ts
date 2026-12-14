import { getPathFilesMap } from "#src/services/sweeps/ledgerCoverage/getPathFilesMap";
import { describe, expect, test } from "vitest";

describe(getPathFilesMap, () => {
  test("a file is held under itself and every folder above it", () => {
    expect.hasAssertions();
    expect(getPathFilesMap(["a/b/c.ts", "a/d.ts", "e.ts"])).toStrictEqual(
      new Map([
        ["a", ["a/b/c.ts", "a/d.ts"]],
        ["a/b", ["a/b/c.ts"]],
        ["a/b/c.ts", ["a/b/c.ts"]],
        ["a/d.ts", ["a/d.ts"]],
        ["e.ts", ["e.ts"]],
      ]),
    );
  });
});
