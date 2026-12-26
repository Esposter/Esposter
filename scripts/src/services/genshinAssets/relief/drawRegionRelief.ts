import type { WorldLand } from "#src/models/genshinAssets/relief/WorldLand";
import type { TerrainBounds } from "genshin-engine";
import type { CatalogueRegion } from "genshin-world";

import { computeReliefCells } from "#src/services/genshinAssets/relief/computeReliefCells";
import { drawAreaIndices } from "#src/services/genshinAssets/relief/drawAreaIndices";
import { fitAreaReliefRamps } from "#src/services/genshinAssets/relief/fitAreaReliefRamps";
import { paintRelief } from "#src/services/genshinAssets/relief/paintRelief";
import { toCapitalWorldPlace } from "#src/services/genshinAssets/world/toCapitalWorldPlace";
import { RELIEF_CELL_SIZE, WorldLayer } from "genshin-world/definitions";
import sharp from "sharp";

// The quality the picture is encoded at: its colours are smooth, so little of it is lost
const RELIEF_QUALITY = 80;
// A region's land as the open map shows it, drawn from the ground the world lays and coloured by the few colours each
// Area is painted in on the game's own map, as WebP. No pixel of the game's picture is in it
export const drawRegionRelief = async (
  { areas }: CatalogueRegion,
  box: TerrainBounds,
  land: WorldLand,
  origin: readonly [number, number, number],
): Promise<Buffer> => {
  const cells = computeReliefCells(box, land);
  const areaIndices = await drawAreaIndices(
    areas.filter(({ layer }) => layer === WorldLayer.Surface),
    box,
  );
  const areaRampMap = await fitAreaReliefRamps(cells, areaIndices, (column, row) =>
    toCapitalWorldPlace(
      { x: box.minX + (column + 0.5) * RELIEF_CELL_SIZE, z: box.minZ + (row + 0.5) * RELIEF_CELL_SIZE },
      origin,
    ),
  );
  return sharp(await paintRelief(cells, areaIndices, areaRampMap), {
    raw: { channels: 4, height: cells.rows, width: cells.columns },
  })
    .webp({ quality: RELIEF_QUALITY })
    .toBuffer();
};
