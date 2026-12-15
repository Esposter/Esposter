import { readExportedTerrainTiles } from "#src/services/genshinAssets/world/readExportedTerrainTiles";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(readExportedTerrainTiles, () => {
  let meshDirectory: string;

  beforeEach(() => {
    meshDirectory = createTempDirectorySync(TEST_FILENAME);
  });

  afterEach(() => {
    rmSync(meshDirectory, { force: true, recursive: true });
  });

  test("keeps only the tiles whose terrain mesh is on disk, not every tile the world names", () => {
    expect.hasAssertions();

    writeFileSync(join(meshDirectory, "BigWorldTerrain_2_-1.bin.obj"), "");

    expect(
      readExportedTerrainTiles(["BigWorldTerrain_2_-1.bin", "BigWorldTerrain_3_-1.bin"], meshDirectory),
    ).toStrictEqual(["BigWorldTerrain_2_-1.bin"]);
  });
});
