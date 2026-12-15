import { readRegionFilenames } from "#src/services/genshinAssets/shared/readRegionFilenames";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(readRegionFilenames, () => {
  let regionsDirectory: string;

  beforeEach(async () => {
    regionsDirectory = await createTempDirectory(TEST_FILENAME);
  });

  afterEach(async () => {
    await rm(regionsDirectory, { force: true, recursive: true });
  });

  test("a region file's provenance sidecar and its landmarks file are no regions, so both are left out beside the region", async () => {
    expect.hasAssertions();

    await writeFile(join(regionsDirectory, "a.json"), "{}");
    await writeFile(join(regionsDirectory, "a.json.provenance.json"), "{}");
    await writeFile(join(regionsDirectory, "a.landmarks.json"), "{}");
    await writeFile(join(regionsDirectory, "b.json"), "{}");

    expect((await readRegionFilenames(regionsDirectory)).toSorted()).toStrictEqual(["a.json", "b.json"]);
  });
});
