import type { HandWrittenPage } from "#src/models/workspace/HandWrittenPage";

import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

interface SetupLineScanSuiteOptions {
  // Each case is a label, the markdown it flags and the text its match reports
  flagged: [string, string, string][];
  // The scanner under test, bound to the regex and group that tell its matches apart
  scan: (files: HandWrittenPage[]) => string[];
  // Each case is a label and markdown the scanner leaves alone
  unflagged: [string, string][];
}
// The three tests every line scanner's suite asks: each flagged markdown reports its match on the first line, each
// Unflagged one reports nothing, and a match moved below an intro reports the line it is on. A suite is its two
// Tables and the scanner it passes in, bound to the regex and group that tell its matches apart.
export const setupLineScanSuite = ({ flagged, scan, unflagged }: SetupLineScanSuiteOptions): void => {
  test.each(flagged)("flags %s", (_label, markdown, match) => {
    expect.hasAssertions();

    expect(scan([{ markdown, path: TEST_FILENAME }])).toStrictEqual([`${TEST_FILENAME}:1 → ${match}`]);
  });

  test.each(unflagged)("leaves %s alone", (_label, markdown) => {
    expect.hasAssertions();

    expect(scan([{ markdown, path: TEST_FILENAME }])).toStrictEqual([]);
  });

  test("reports the line the match is on", () => {
    expect.hasAssertions();

    // The first flagged markdown, moved below a line of prose, so the line number is the only thing this test adds
    const [, markdown, match] = takeOne(flagged, 0);

    expect(scan([{ markdown: `intro\n\n${markdown}`, path: TEST_FILENAME }])).toStrictEqual([
      `${TEST_FILENAME}:3 → ${match}`,
    ]);
  });
};

describe.todo("setupLineScanSuite");
