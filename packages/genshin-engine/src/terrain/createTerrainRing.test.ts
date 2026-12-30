import type { TerrainRing } from "#src/models/terrain/TerrainRing";

import { computeTerrainIndices } from "#src/terrain/computeTerrainIndices";
import { computeTerrainTile } from "#src/terrain/computeTerrainTile";
import { TERRAIN_RING_BLOCK_TILE_COUNT } from "#src/terrain/constants";
import { createTerrainRing } from "#src/terrain/createTerrainRing";
import { getTerrainTileKey } from "#src/terrain/getTerrainTileKey";
import { Mesh, MeshBasicMaterial } from "three";
import { assert, describe, expect, test } from "vitest";

const writeNothing = () => {};
const getBlockMesh = ({ group }: TerrainRing, index = 0): Mesh => {
  const mesh = group.children[index];
  assert(mesh instanceof Mesh);
  return mesh;
};

describe(createTerrainRing, () => {
  const CELLS_PER_SIDE = 1;
  const FINEST_TILE_SIZE = 1;
  const tileIndices = computeTerrainIndices(CELLS_PER_SIDE);
  const createTile = (column: number) =>
    computeTerrainTile({
      cellsPerSide: CELLS_PER_SIDE,
      finestTileSize: FINEST_TILE_SIZE,
      getHeight: () => column,
      key: getTerrainTileKey(0, column, 0),
      writeColor: writeNothing,
    });
  const createRing = () =>
    createTerrainRing(
      { cellsPerSide: CELLS_PER_SIDE, finestTileSize: FINEST_TILE_SIZE },
      tileIndices,
      new MeshBasicMaterial(),
    );

  test("draws a tile from the slot its key was written into", () => {
    expect.hasAssertions();

    const ring = createRing();
    const firstTile = createTile(0);
    const secondTile = createTile(1);
    ring.add(firstTile);
    ring.add(secondTile);
    ring.draw([secondTile.key]);
    const { drawRange, index } = getBlockMesh(ring).geometry;
    const positions = getBlockMesh(ring).geometry.getAttribute("position");
    const firstIndex = index?.getX(0) ?? 0;

    expect(getBlockMesh(ring).visible).toBe(true);
    expect(drawRange.count).toBe(tileIndices.length);
    expect(positions.getX(firstIndex)).toBe(1);
    expect(positions.getY(firstIndex)).toBe(1);
  });

  test("gives a removed tile's slot to the next tile and hides when it draws none held", () => {
    expect.hasAssertions();

    const ring = createRing();
    const firstTile = createTile(0);
    ring.add(firstTile);
    ring.remove(firstTile.key);
    ring.add(createTile(2));
    const positions = getBlockMesh(ring).geometry.getAttribute("position");
    ring.draw([firstTile.key]);

    expect(positions.getX(0)).toBe(2);
    expect(getBlockMesh(ring).visible).toBe(false);
  });

  test("writes a tile added again into the slot its key holds, growing no further", () => {
    expect.hasAssertions();

    const ring = createRing();
    const tiles = Array.from({ length: TERRAIN_RING_BLOCK_TILE_COUNT }, (_value, column) => createTile(column));
    for (const tile of tiles) ring.add(tile);
    const rewrittenTile = computeTerrainTile({
      cellsPerSide: CELLS_PER_SIDE,
      finestTileSize: FINEST_TILE_SIZE,
      getHeight: () => -1,
      key: getTerrainTileKey(0, 0, 0),
      writeColor: writeNothing,
    });
    ring.add(rewrittenTile);
    ring.draw([rewrittenTile.key]);
    const { index } = getBlockMesh(ring).geometry;
    const positions = getBlockMesh(ring).geometry.getAttribute("position");
    const firstIndex = index?.getX(0) ?? 0;

    expect(index?.count).toBe(TERRAIN_RING_BLOCK_TILE_COUNT * tileIndices.length);
    expect(positions.getY(firstIndex)).toBe(-1);
  });

  test("leaves the tiles it holds as they are as it grows past their slots, and bounds only those held", () => {
    expect.hasAssertions();

    const ring = createRing();
    const tiles = Array.from({ length: TERRAIN_RING_BLOCK_TILE_COUNT + 2 }, (_value, column) => createTile(column));
    const [firstTile, ...restTiles] = tiles;
    const lastTile = tiles.at(-1);
    assert(firstTile && lastTile);
    ring.add(firstTile);
    const { geometry } = getBlockMesh(ring);
    for (const tile of restTiles) ring.add(tile);
    ring.remove(lastTile.key);
    ring.draw([firstTile.key]);
    const nextMesh = getBlockMesh(ring, 1);

    expect(getBlockMesh(ring).geometry).toBe(geometry);
    expect(geometry.getAttribute("position").getX(0)).toBe(0);
    expect(nextMesh.visible).toBe(false);
    expect(nextMesh.geometry.boundingBox?.min.x).toBe(TERRAIN_RING_BLOCK_TILE_COUNT);
    expect(nextMesh.geometry.boundingBox?.max.x).toBe(TERRAIN_RING_BLOCK_TILE_COUNT + 1);
  });
});
