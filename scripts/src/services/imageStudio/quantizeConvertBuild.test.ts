import { quantizeConvertBuild } from "#src/services/imageStudio/quantizeConvertBuild";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { existsSync } from "node:fs";
import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/imageStudio/runConvertStep"), () => ({
  runConvertStep: vi.fn<(script: string, args: readonly string[]) => Promise<string>>(),
}));

describe(quantizeConvertBuild, () => {
  let directory = "";

  beforeEach(async () => {
    directory = await createTempDirectory("quantize-convert-build-");
  });

  afterEach(async () => {
    await rm(directory, { force: true, recursive: true });
  });

  test("clears the shards an earlier run left in the build folder", async () => {
    expect.hasAssertions();

    const staleShard = join(directory, `${TEST_FILENAME}.onnx`);
    await writeFile(staleShard, "");

    await quantizeConvertBuild(directory, 8);

    expect(existsSync(staleShard)).toBe(false);
  });
});
