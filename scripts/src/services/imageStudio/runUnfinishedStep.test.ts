import { getStepMarker } from "#src/services/imageStudio/getStepMarker";
import { runUnfinishedStep } from "#src/services/imageStudio/runUnfinishedStep";
import { setupTempDirectory } from "#src/services/imageStudio/setupTempDirectory.test";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test, vi } from "vitest";

describe(runUnfinishedStep, () => {
  const getDirectory = setupTempDirectory("run-unfinished-step-");
  const getOutput = () => join(getDirectory(), TEST_FILENAME);
  const getMarker = () => getStepMarker(getOutput());

  test("a step with no marker runs and is marked finished", async () => {
    expect.hasAssertions();

    const run = vi.fn<() => Promise<void>>();
    await runUnfinishedStep(getOutput(), false, run);

    expect(run).toHaveBeenCalledTimes(1);
    expect(existsSync(getMarker())).toBe(true);
  });

  test("a finished step is not run again", async () => {
    expect.hasAssertions();

    const run = vi.fn<() => Promise<void>>();
    await runUnfinishedStep(getOutput(), false, run);
    await runUnfinishedStep(getOutput(), false, run);

    expect(run).toHaveBeenCalledTimes(1);
  });

  test("a fresh run makes a finished step over", async () => {
    expect.hasAssertions();

    const run = vi.fn<() => Promise<void>>();
    await runUnfinishedStep(getOutput(), false, run);
    await runUnfinishedStep(getOutput(), true, run);

    expect(run).toHaveBeenCalledTimes(2);
  });

  test("a step that fails leaves no marker", async () => {
    expect.hasAssertions();

    const run = vi.fn<() => Promise<void>>().mockRejectedValue(new Error(" "));

    await expect(runUnfinishedStep(getOutput(), false, run)).rejects.toThrowErrorMatchingInlineSnapshot(`[Error:  ]`);
    expect(existsSync(getMarker())).toBe(false);
  });
});
