/* oxlint-disable no-restricted-properties -- runtime: the suite sets the argv Vitest itself is started with, which the
   configuration reads */
import { getBenchmarkTestConfiguration } from "#src/services/getBenchmarkTestConfiguration";
import { getVitestConfiguration } from "#src/services/getVitestConfiguration";
import { setupProcessArgv } from "#src/services/setupProcessArgv.test";
import { describe, expect, test } from "vitest";

describe(getVitestConfiguration, () => {
  setupProcessArgv();

  const testTimeout = 1;

  test("keeps a member's own timeout outside a bench run", () => {
    expect.hasAssertions();

    process.argv = ["", "", "run"];

    expect(getVitestConfiguration("", { testTimeout }).test?.testTimeout).toBe(testTimeout);
  });

  // A member's own timeout is exactly what a bench has to outlast, so it may never win over a bench run's
  test("raises a member's own timeout on a bench run", () => {
    expect.hasAssertions();

    process.argv = ["", "", "bench"];

    expect(getVitestConfiguration("", { testTimeout }).test?.testTimeout).toBe(
      getBenchmarkTestConfiguration().testTimeout,
    );
  });
});
