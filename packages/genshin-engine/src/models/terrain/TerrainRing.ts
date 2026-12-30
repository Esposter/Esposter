import type { TerrainRingBlock } from "#src/models/terrain/TerrainRingBlock";
import type { Group } from "three";

// A far level's ground as a few blocks of tiles, one more made when every slot of those it has is held
export interface TerrainRing extends Pick<TerrainRingBlock, "add" | "dispose" | "draw" | "remove"> {
  // The blocks' meshes
  group: Group;
}
