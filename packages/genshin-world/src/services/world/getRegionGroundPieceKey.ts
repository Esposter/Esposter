import { GameDataset } from "#src/models/data/GameDataset";
import { GROUND_KEY_SEPARATOR } from "#src/services/world/constants";

// The hosted key of one piece of a region's ground: a region is fitted in pieces, one per surface area its catalogue
// Outlines, and each piece is a record of its own, so a piece is read only once its area comes within reach
export const getRegionGroundPieceKey = (region: string, areaId: string): string =>
  [GameDataset.Ground, region, areaId].join(GROUND_KEY_SEPARATOR);
