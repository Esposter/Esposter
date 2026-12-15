import { getStepMarker } from "#src/services/imageStudio/getStepMarker";
import { runUnfinishedStep } from "#src/services/imageStudio/runUnfinishedStep";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { existsSync } from "node:fs";
import { rm } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(runUnfinishedStep, () => {
  let directory = "";
  const getOutput = () => join(directory, TEST_FILENAME);
  const getMarker = () => getStepMarker(getOutput());

  beforeEach(async () => {
    directory = await createTempDirectory("run-unfinished-step-");
  });

  afterEach(async () => {
    await rm(directory, { force: true, recursive: true });
  });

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
