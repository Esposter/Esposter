import type { FullSuiteRun } from "#src/models/ci/FullSuiteRun";

import { FULL_SUITE_ACTION } from "#src/services/resume/constants";
import { getFullSuiteItems } from "#src/services/resume/getFullSuiteItems";
import { describe, expect, test } from "vitest";

describe(getFullSuiteItems, () => {
  const run = (databaseId: number, createdAt: string, status: string, conclusion: string): FullSuiteRun => ({
    conclusion,
    createdAt,
    databaseId,
    status,
    url: `https://github.com/run/${databaseId}`,
  });
  const red = run(1, "2026-01-01T13:16:00Z", "completed", "failure");
  const failedLines = ["FAIL scripts a.test.ts"];
  const readFailedLines = () => Promise.resolve(failedLines);

  test("a red nightly run is listed on resume", async () => {
    expect.hasAssertions();

    await expect(getFullSuiteItems([red], readFailedLines)).resolves.toStrictEqual([
      { action: FULL_SUITE_ACTION, text: "the newest full-suite run is red: https://github.com/run/1" },
      { action: "", text: failedLines[0] },
    ]);
  });

  test("a green nightly run clears the row", async () => {
    expect.hasAssertions();

    await expect(
      getFullSuiteItems([red, run(2, "2026-01-02T09:00:00Z", "completed", "success")], readFailedLines),
    ).resolves.toStrictEqual([]);
  });

  test("a nightly run still running is not a leftover", async () => {
    expect.hasAssertions();

    await expect(
      getFullSuiteItems([red, run(2, "2026-01-02T13:16:00Z", "in_progress", "")], readFailedLines),
    ).resolves.toStrictEqual([]);
  });
});
