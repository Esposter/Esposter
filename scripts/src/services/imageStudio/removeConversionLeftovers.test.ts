import { getStepMarker } from "#src/services/imageStudio/getStepMarker";
import { removeConversionLeftovers } from "#src/services/imageStudio/removeConversionLeftovers";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(removeConversionLeftovers, () => {
  let directory = "";

  beforeEach(async () => {
    directory = await createTempDirectory("remove-conversion-leftovers-");
  });

  afterEach(async () => {
    await rm(directory, { force: true, recursive: true });
  });

  test("each output goes with its finished marker, and nothing beside it", async () => {
    expect.hasAssertions();

    const output = join(directory, "output");
    await mkdir(output);
    await writeFile(getStepMarker(output), "");
    await writeFile(join(directory, TEST_FILENAME), "");

    await removeConversionLeftovers([output]);

    await expect(readdir(directory)).resolves.toStrictEqual([TEST_FILENAME]);
  });
});
