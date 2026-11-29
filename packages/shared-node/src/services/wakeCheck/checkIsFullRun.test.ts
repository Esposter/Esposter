import { checkIsFullRun } from "#src/services/wakeCheck/checkIsFullRun";
import { describe, expect, test } from "vitest";

describe(checkIsFullRun, () => {
  test.each([[["run"]], [["run", "--coverage"]], [["run", "--reporter=", "--reporter="]]])(
    "%j is a full run",
    (args) => {
      expect.hasAssertions();

      expect(checkIsFullRun(args)).toBe(true);
    },
  );

  test.each([
    [["run", "--changed"]],
    [["run", "--related", ""]],
    [["run", "-t", ""]],
    [["run", "--testNamePattern="]],
    [["run", "--project="]],
    [["run", "--project", ""]],
    [["run", "--shard="]],
    [["run", "--shard", ""]],
    [["run", ""]],
  ])("%j is a subset run", (args) => {
    expect.hasAssertions();

    expect(checkIsFullRun(args)).toBe(false);
  });
});
