import type { TerrainTile } from "#src/models/terrain/TerrainTile";
import type { Mesh } from "three";

// A fixed count of a far level's tiles as one mesh over slots of a tile each, its index naming the slots the view draws
export interface TerrainRingBlock {
  // Writes a tile into the slot its key holds, or a free one, and uploads that slot alone
  add: (tile: TerrainTile) => void;
  checkIsFull: () => boolean;
  dispose: () => void;
  // Draws those of these tiles it holds, hiding the mesh when it holds none, and writes the index only when they differ
  // From the last
  draw: (keys: readonly number[]) => void;
  mesh: Mesh;
  // Frees a tile's slot for the next tile to arrive, leaving its arrays where they are, since no index names them
  remove: (key: number) => void;
}
