import { getStepMarker } from "#src/services/imageStudio/getStepMarker";
import { removeConversionLeftovers } from "#src/services/imageStudio/removeConversionLeftovers";
import { setupTempDirectory } from "#src/services/imageStudio/setupTempDirectory.test";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

describe(removeConversionLeftovers, () => {
  const getDirectory = setupTempDirectory("remove-conversion-leftovers-");

  test("each output goes with its finished marker, and nothing beside it", async () => {
    expect.hasAssertions();

    const output = join(getDirectory(), "output");
    await mkdir(output);
    await writeFile(getStepMarker(output), "");
    await writeFile(join(getDirectory(), TEST_FILENAME), "");

    await removeConversionLeftovers([output]);

    await expect(readdir(getDirectory())).resolves.toStrictEqual([TEST_FILENAME]);
  });
});
