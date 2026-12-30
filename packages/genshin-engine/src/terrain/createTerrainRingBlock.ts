import type { TerrainOptions } from "#src/models/terrain/TerrainOptions";
import type { TerrainRingBlock } from "#src/models/terrain/TerrainRingBlock";
import type { TerrainTileArrays } from "#src/models/terrain/TerrainTileArrays";
import type { Material } from "three";

import { TERRAIN_LAYER, TERRAIN_RING_BLOCK_TILE_COUNT } from "#src/terrain/constants";
import { createTerrainIndexArray } from "#src/terrain/createTerrainIndexArray";
import { createTerrainTileGeometry } from "#src/terrain/createTerrainTileGeometry";
import { writeTerrainRingIndices } from "#src/terrain/writeTerrainRingIndices";
import { writeTerrainRingTile } from "#src/terrain/writeTerrainRingTile";
import { Box3, BufferAttribute, Mesh, Sphere } from "three";

const checkSameSlots = (firstSlots: readonly number[], secondSlots: readonly number[]): boolean => {
  if (firstSlots.length !== secondSlots.length) return false;
  for (let index = 0; index < firstSlots.length; index++) if (firstSlots[index] !== secondSlots[index]) return false;
  return true;
};
const createTerrainTileArrays = (vertexCount: number): TerrainTileArrays => ({
  coarseColors: new Float32Array(vertexCount * 3),
  coarseNormals: new Float32Array(vertexCount * 3),
  coarsePositions: new Float32Array(vertexCount * 4),
  colors: new Float32Array(vertexCount * 3),
  normals: new Float32Array(vertexCount * 3),
  positions: new Float32Array(vertexCount * 3),
});
// Some of a far level's ground drawn as one mesh, each tile written into a slot of its own as it arrives and its slot
// Freed as it leaves, so a tile costs the copy and the upload of its own arrays and never a rebuild of the level's. The
// Bounds are each held slot's box joined, so no frame computes them over the vertices
export const createTerrainRingBlock = (
  { cellsPerSide, finestTileSize }: Pick<TerrainOptions, "cellsPerSide" | "finestTileSize">,
  tileIndices: Uint16Array | Uint32Array,
  material: Material,
): TerrainRingBlock => {
  const tileVertexCount = (cellsPerSide + 1) ** 2;
  const slotKeyMap = new Map<number, number>();
  const freeSlots = Array.from({ length: TERRAIN_RING_BLOCK_TILE_COUNT }, (_value, slot) => slot).toReversed();
  const slotBoxes: Box3[] = [];
  const drawnSlots: number[] = [];
  const writtenSlots: number[] = [];
  const bounds = new Box3();
  const sphere = new Sphere();
  const vertexCount = TERRAIN_RING_BLOCK_TILE_COUNT * tileVertexCount;
  const arrays = createTerrainTileArrays(vertexCount);
  const indices = createTerrainIndexArray(TERRAIN_RING_BLOCK_TILE_COUNT * tileIndices.length, vertexCount);
  const index = new BufferAttribute(indices, 1);
  const geometry = createTerrainTileGeometry(arrays, index, bounds);
  const mesh = new Mesh(geometry, material);
  mesh.receiveShadow = true;
  mesh.layers.enable(TERRAIN_LAYER);
  mesh.visible = false;

  const updateBounds = () => {
    bounds.makeEmpty();
    for (const slot of slotKeyMap.values()) {
      const slotBox = slotBoxes[slot];
      if (slotBox) bounds.union(slotBox);
    }
    geometry.boundingSphere = bounds.getBoundingSphere(sphere);
  };
  return {
    add: (tile) => {
      // A tile written again, built over a ground that changed, takes the slot it already holds
      const slot = slotKeyMap.get(tile.key) ?? freeSlots.pop();
      if (slot === undefined) return;
      const base = slot * tileVertexCount;
      slotKeyMap.set(tile.key, slot);
      writeTerrainRingTile(arrays, base, tile, finestTileSize);
      for (const attribute of Object.values(geometry.attributes)) {
        if (!(attribute instanceof BufferAttribute)) continue;
        attribute.addUpdateRange(base * attribute.itemSize, tileVertexCount * attribute.itemSize);
        attribute.needsUpdate = true;
      }
      slotBoxes[slot] = (slotBoxes[slot] ?? new Box3()).setFromArray(
        arrays.positions.subarray(base * 3, (base + tileVertexCount) * 3),
      );
      updateBounds();
    },
    checkIsFull: () => freeSlots.length === 0,
    dispose: () => {
      geometry.dispose();
    },
    draw: (keys) => {
      drawnSlots.length = 0;
      for (const key of keys) {
        const slot = slotKeyMap.get(key);
        if (slot !== undefined) drawnSlots.push(slot);
      }
      mesh.visible = drawnSlots.length > 0;
      if (!mesh.visible || checkSameSlots(drawnSlots, writtenSlots)) return;
      const count = writeTerrainRingIndices(indices, tileIndices, drawnSlots, tileVertexCount);
      geometry.setDrawRange(0, count);
      index.addUpdateRange(0, count);
      index.needsUpdate = true;
      writtenSlots.length = 0;
      writtenSlots.push(...drawnSlots);
    },
    mesh,
    remove: (key) => {
      const slot = slotKeyMap.get(key);
      if (slot === undefined) return;
      slotKeyMap.delete(key);
      freeSlots.push(slot);
      updateBounds();
    },
  };
};
