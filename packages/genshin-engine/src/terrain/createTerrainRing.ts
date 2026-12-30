import type { TerrainOptions } from "#src/models/terrain/TerrainOptions";
import type { TerrainRing } from "#src/models/terrain/TerrainRing";
import type { TerrainRingBlock } from "#src/models/terrain/TerrainRingBlock";
import type { Material } from "three";

import { createTerrainRingBlock } from "#src/terrain/createTerrainRingBlock";
import { Group } from "three";

// A far level's ground drawn as a few meshes, each a block of tiles (`createTerrainRingBlock`). A ring whose every slot
// Is held takes one more block and leaves those it has as they are, so the frame it grows on uploads no more however
// Much the level holds
export const createTerrainRing = (
  terrainOptions: Pick<TerrainOptions, "cellsPerSide" | "finestTileSize">,
  tileIndices: Uint16Array | Uint32Array,
  material: Material,
): TerrainRing => {
  const blocks: TerrainRingBlock[] = [];
  const keyBlockMap = new Map<number, TerrainRingBlock>();
  const group = new Group();
  const addBlock = (): TerrainRingBlock => {
    const block = createTerrainRingBlock(terrainOptions, tileIndices, material);
    blocks.push(block);
    group.add(block.mesh);
    return block;
  };
  return {
    add: (tile) => {
      const block = keyBlockMap.get(tile.key) ?? blocks.find(({ checkIsFull }) => !checkIsFull()) ?? addBlock();
      keyBlockMap.set(tile.key, block);
      block.add(tile);
    },
    dispose: () => {
      for (const { dispose } of blocks) dispose();
    },
    draw: (keys) => {
      for (const { draw } of blocks) draw(keys);
    },
    group,
    remove: (key) => {
      keyBlockMap.get(key)?.remove(key);
      keyBlockMap.delete(key);
    },
  };
};
