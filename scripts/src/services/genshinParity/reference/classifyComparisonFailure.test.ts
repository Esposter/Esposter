import { ComparisonFailureRecovery } from "#src/models/genshinParity/reference/ComparisonFailureRecovery";
import { classifyComparisonFailure } from "#src/services/genshinParity/reference/classifyComparisonFailure";
import { describe, expect, test } from "vitest";

describe(classifyComparisonFailure, () => {
  test.each([
    {
      message: "page.evaluate: Target page, context or browser has been closed",
      recovery: ComparisonFailureRecovery.RelaunchAndContinue,
      title: "relaunches and continues on a page, context or browser that has been closed",
    },
    {
      message: "Target crashed",
      recovery: ComparisonFailureRecovery.RelaunchAndContinue,
      title: "relaunches and continues on a page that crashed",
    },
    {
      message: "ENOENT: no such file or directory",
      recovery: ComparisonFailureRecovery.MissingInput,
      title: "keeps the browser for a failure of the reference's own input",
    },
  ])("$title", ({ message, recovery }) => {
    expect.hasAssertions();

    expect(classifyComparisonFailure(message)).toStrictEqual(recovery);
  });
});
