import type { CiRun } from "#src/models/ci/CiRun";

import { getFullSuiteItems } from "#src/services/resume/getFullSuiteItems";
import { describe, expect, test } from "vitest";

describe(getFullSuiteItems, () => {
  const red: CiRun = {
    conclusion: "failure",
    createdAt: new Date(0).toISOString(),
    databaseId: 1,
    headSha: "",
    status: "completed",
    workflowName: "",
  };

  test("a red nightly run is listed on resume", () => {
    expect.hasAssertions();

    expect(getFullSuiteItems([red]).map(({ text }) => text)).toStrictEqual([
      "a run of every test file is red: gh run view 1 --log-failed",
    ]);
  });

  test("a green nightly run clears the row", () => {
    expect.hasAssertions();

    expect(
      getFullSuiteItems([red, { ...red, conclusion: "success", createdAt: new Date(1).toISOString() }]),
    ).toStrictEqual([]);
  });
});
