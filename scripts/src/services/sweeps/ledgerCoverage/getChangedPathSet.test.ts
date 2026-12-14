import { getChangedPathSet } from "#src/services/sweeps/ledgerCoverage/getChangedPathSet";
import { describe, expect, test } from "vitest";

describe(getChangedPathSet, () => {
  test("holds each path and every folder above it once", () => {
    expect.hasAssertions();
    expect([...getChangedPathSet(["a/b/c.ts", "a/b/d.ts", "e.ts"])].toSorted()).toStrictEqual([
      "a",
      "a/b",
      "a/b/c.ts",
      "a/b/d.ts",
      "e.ts",
    ]);
  });
});
