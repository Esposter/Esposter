import type { TerrainOptions } from "#src/models/terrain/TerrainOptions";

import { createTerrainSelection } from "#src/terrain/createTerrainSelection";
import { getTerrainTileKey } from "#src/terrain/getTerrainTileKey";
import { getTerrainTileLevel } from "#src/terrain/getTerrainTileLevel";
import { selectTerrainTiles } from "#src/terrain/selectTerrainTiles";
import { Frustum } from "three";
import { describe, expect, test } from "vitest";

describe(selectTerrainTiles, () => {
  const terrainOptions: TerrainOptions = {
    cellsPerSide: 2,
    finestRange: 2,
    finestTileSize: 1,
    levelCount: 2,
    maxHeight: 0,
    minHeight: 0,
  };

  test("draws the finest tile under the eye, coarser tiles farther out, and no tile twice", () => {
    expect.hasAssertions();

    const { count, keys } = selectTerrainTiles(
      terrainOptions,
      { x: 0.5, y: 0, z: 0.5 },
      undefined,
      createTerrainSelection(64),
    );
    const selectedKeys = [...keys.subarray(0, count)];
    const levels = new Set(selectedKeys.map((key) => getTerrainTileLevel(key)));

    expect({
      hasDuplicate: new Set(selectedKeys).size !== count,
      hasFinestUnderEye: selectedKeys.includes(getTerrainTileKey(0, 0, 0)),
      levels: [...levels].toSorted((firstLevel, secondLevel) => firstLevel - secondLevel),
    }).toStrictEqual({ hasDuplicate: false, hasFinestUnderEye: true, levels: [0, 1] });
  });

  test("leaves out a tile wholly outside the frustum, and keeps it when there is no frustum", () => {
    expect.hasAssertions();

    // The default planes keep only x >= 0, so the coarse tile on the eye's left, from x -4 to -2, is outside
    const outsideKey = getTerrainTileKey(1, -2, 0);
    const keysOf = (frustum: Frustum | undefined): number[] => {
      const selection = selectTerrainTiles(
        terrainOptions,
        { x: 0.5, y: 0, z: 0.5 },
        frustum,
        createTerrainSelection(64),
      );
      return [...selection.keys.subarray(0, selection.count)];
    };

    expect({
      withFrustum: keysOf(new Frustum()).includes(outsideKey),
      withoutFrustum: keysOf(undefined).includes(outsideKey),
    }).toStrictEqual({ withFrustum: false, withoutFrustum: true });
  });

  test("draws nothing from beyond the coarsest range", () => {
    expect.hasAssertions();

    expect(selectTerrainTiles(terrainOptions, { x: 0, y: 100, z: 0 }, undefined, createTerrainSelection(1)).count).toBe(
      0,
    );
  });
});
