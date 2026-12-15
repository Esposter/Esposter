import { stageImageStudioModel } from "#src/services/imageStudio/stageImageStudioModel";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(stageImageStudioModel, () => {
  let directory = "";

  beforeEach(async () => {
    directory = await createTempDirectory("stage-image-studio-model-");
  });

  afterEach(async () => {
    await rm(directory, { force: true, recursive: true });
  });

  test("the model folder holds the build and its notices, and nothing an earlier model left", async () => {
    expect.hasAssertions();

    const [buildDirectory, noticesDirectory, modelDirectory] = ["build", "notices", "model"].map((name) =>
      join(directory, name),
    ) as [string, string, string];
    await Promise.all(
      [buildDirectory, noticesDirectory, modelDirectory].map(async (folder) => {
        await mkdir(folder);
        await writeFile(join(folder, `${folder.slice(directory.length + 1)}-${TEST_FILENAME}`), "");
      }),
    );

    await stageImageStudioModel(buildDirectory, noticesDirectory, modelDirectory);

    await expect(readdir(modelDirectory)).resolves.toStrictEqual([
      `build-${TEST_FILENAME}`,
      `notices-${TEST_FILENAME}`,
    ]);
  });
});
