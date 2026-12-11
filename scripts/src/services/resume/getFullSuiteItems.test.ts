import type { CiRun } from "#src/models/ci/CiRun";

import { getFullSuiteItems } from "#src/services/resume/getFullSuiteItems";
import { describe, expect, test } from "vitest";

describe(getFullSuiteItems, () => {
  const ci = { file: "CI.yaml", red: "a run of every test file is red" };
  const nightly = { file: "Nightly.yaml", red: "a run of the browser suites or the benches is red" };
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

    expect(getFullSuiteItems([red], ci).map(({ text }) => text)).toStrictEqual([
      "a run of every test file is red: gh run view 1 --log-failed",
    ]);
  });

  test("a green nightly run clears the row", () => {
    expect.hasAssertions();

    expect(
      getFullSuiteItems([red, { ...red, conclusion: "success", createdAt: new Date(1).toISOString() }], ci),
    ).toStrictEqual([]);
  });

  test("a red run of the nightly workflow dispatches that workflow", () => {
    expect.hasAssertions();

    expect(getFullSuiteItems([red], nightly)).toStrictEqual([
      {
        action: "fix on ai/queue, then gh workflow run Nightly.yaml --ref ai/queue",
        text: "a run of the browser suites or the benches is red: gh run view 1 --log-failed",
      },
    ]);
  });
});
