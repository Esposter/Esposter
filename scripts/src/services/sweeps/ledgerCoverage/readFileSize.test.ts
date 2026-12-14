import { readFileSize } from "#src/services/sweeps/ledgerCoverage/readFileSize";
import { describe, expect, test } from "vitest";

describe(readFileSize, () => {
  test("a tracked file the working tree no longer holds weighs nothing rather than throwing", () => {
    expect.hasAssertions();
    expect(readFileSize("a")).toStrictEqual({ dataFiles: 0, lines: 0 });
  });

  test("a code file adds lines and no data file, and any other file adds one data file and no lines", () => {
    expect.hasAssertions();

    const { dataFiles, lines } = readFileSize("scripts/src/models/sweeps/ledgerCoverage/UnitSize.ts");

    expect(dataFiles).toBe(0);
    expect(lines).toBeGreaterThan(0);
    expect(readFileSize("scripts/package.json")).toStrictEqual({ dataFiles: 1, lines: 0 });
  });
});
