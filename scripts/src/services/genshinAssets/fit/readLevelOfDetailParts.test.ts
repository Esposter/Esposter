import type { AssetPlacement } from "#src/models/genshinAssets/shared/AssetPlacement";

import { readLevelOfDetailParts } from "#src/services/genshinAssets/fit/readLevelOfDetailParts";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

const createPlacement = (mesh: string, father: string, materials: string[]): AssetPlacement => ({
  father,
  materials,
  mesh,
  name: mesh,
  position: [0, 0, 0],
  root: "",
  rotation: [0, 0, 0, 1],
  scale: [1, 1, 1],
});

describe(readLevelOfDetailParts, () => {
  const meshRegex = /^(?<part>Tower)_Lod(?<level>\d)$/u;
  let directory: string;

  beforeEach(() => {
    directory = createTempDirectorySync("read-level-of-detail-parts-");
    for (const mesh of ["Tower_Lod0", "Tower_Lod1", "Tower_Lod2"]) writeFileSync(join(directory, `${mesh}.obj`), "");
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  test("fits a far level painted as the finest from the finest, and one painted otherwise from its own mesh", () => {
    expect.hasAssertions();

    const placements = [
      createPlacement("Tower_Lod0", "a", ["a", "b"]),
      createPlacement("Tower_Lod1", "a", ["a", "b"]),
      createPlacement("Tower_Lod1", "b", ["b", "a"]),
      createPlacement("Tower_Lod2", "c", ["b"]),
    ];
    const { meshPathMap, partPlacements } = readLevelOfDetailParts(placements, meshRegex, directory);

    expect(partPlacements.map(({ father, part }) => ({ father, part }))).toStrictEqual([
      { father: "a", part: "Tower" },
      { father: "b", part: "Tower" },
      { father: "c", part: "Tower_Lod2" },
    ]);
    expect(meshPathMap).toStrictEqual(
      new Map([
        ["Tower_Lod2", join(directory, "Tower_Lod2.obj")],
        ["Tower", join(directory, "Tower_Lod0.obj")],
      ]),
    );
  });

  test("names each set of materials the finest level is drawn with a part of its own", () => {
    expect.hasAssertions();

    const placements = [
      createPlacement("Tower_Lod0", "a", ["a", "c"]),
      createPlacement("Tower_Lod0", "b", ["a"]),
      createPlacement("Tower_Lod1", "c", ["a"]),
    ];
    const { meshPathMap, partPlacements } = readLevelOfDetailParts(placements, meshRegex, directory);

    expect(partPlacements.map(({ father, part }) => ({ father, part }))).toStrictEqual([
      { father: "a", part: "Tower" },
      { father: "b", part: "Tower_Lod0" },
      { father: "c", part: "Tower_Lod0" },
    ]);
    expect(meshPathMap).toStrictEqual(
      new Map([
        ["Tower_Lod0", join(directory, "Tower_Lod0.obj")],
        ["Tower", join(directory, "Tower_Lod0.obj")],
      ]),
    );
  });
});
