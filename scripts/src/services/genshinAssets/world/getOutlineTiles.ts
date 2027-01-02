import type { TerrainTile } from "#src/models/genshinAssets/world/TerrainTile";
import type { WorldOrigin } from "#src/models/genshinAssets/world/WorldOrigin";
import type { GroundPoint } from "genshin-engine";

import { getBoxTiles } from "#src/services/genshinAssets/world/getBoxTiles";
import { toCapitalWorldPlace } from "#src/services/genshinAssets/world/toCapitalWorldPlace";
import { toOutlineExtent } from "#src/services/genshinAssets/world/toOutlineExtent";

// The tiles an outline's bounding box reaches, in game axes from the world's origin.
// Each tile is a kilometre a side.
export const getOutlineTiles = (outline: readonly GroundPoint[], origin: WorldOrigin): TerrainTile[] => {
  const { maxX, maxZ, minX, minZ } = toOutlineExtent(outline.map((point) => toCapitalWorldPlace(point, origin)));
  return getBoxTiles(minX, maxX, minZ, maxZ);
};
