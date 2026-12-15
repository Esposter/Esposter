import { quantizeConvertBuild } from "#src/services/imageStudio/quantizeConvertBuild";
import { setupTempDirectory } from "#src/services/imageStudio/setupTempDirectory.test";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/imageStudio/runConvertStep"), () => ({
  runConvertStep: vi.fn<(script: string, args: readonly string[]) => Promise<string>>(),
}));

describe(quantizeConvertBuild, () => {
  const getDirectory = setupTempDirectory("quantize-convert-build-");

  test("clears the shards an earlier run left in the build folder", async () => {
    expect.hasAssertions();

    const staleShard = join(getDirectory(), `${TEST_FILENAME}.onnx`);
    await writeFile(staleShard, "");

    await quantizeConvertBuild(getDirectory(), 8);

    expect(existsSync(staleShard)).toBe(false);
  });
});
