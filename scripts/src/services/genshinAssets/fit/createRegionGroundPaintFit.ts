import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";

import { computeGroundLayerField } from "#src/services/genshinAssets/fit/computeGroundLayerField";
import { computeGroundLayerPoints } from "#src/services/genshinAssets/fit/computeGroundLayerPoints";
import { exportTerrainBaseMaps } from "#src/services/genshinAssets/fit/exportTerrainBaseMaps";
import { fitGroundLayerColours } from "#src/services/genshinAssets/fit/fitGroundLayerColours";
import { readGroundLayerCells } from "#src/services/genshinAssets/fit/readGroundLayerCells";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { GROUND_LAYER_CELL_SIZE, TERRAIN_TILE_SIZE } from "#src/services/genshinAssets/shared/constants";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { GameDataset } from "genshin-world/definitions";

// A row of tiles' nodes, one more than its cells
const getNodeCount = (tileCount: number): number => (tileCount * TERRAIN_TILE_SIZE) / GROUND_LAYER_CELL_SIZE + 1;
// A region's ground paint fit, published as the region's own record, `regions/<region>/ground-paint`: where each layer
// Lies over the box of its terrain tiles, none where it has no tile, and the colour its base maps show each layer in
export const createRegionGroundPaintFit =
  (region: DerivedAssetComponent): (() => Promise<GameDataBuild>) =>
  async () => {
    const [tiles, origin] = await Promise.all([readGroundLayerCells(region), readWorldOrigin(region)]);
    await exportTerrainBaseMaps(
      region,
      tiles.map(({ name }) => name),
    );
    const [originX, , originZ] = origin;
    const columns = tiles.map(({ column }) => column);
    const rows = tiles.map(({ row }) => row);
    const minColumn = Math.min(...columns);
    const maxRow = Math.max(...rows);
    const field = computeGroundLayerField(computeGroundLayerPoints(tiles, origin), {
      cellSize: GROUND_LAYER_CELL_SIZE,
      isFlooded: false,
      origin: [minColumn * TERRAIN_TILE_SIZE - originX, originZ - (maxRow + 1) * TERRAIN_TILE_SIZE],
      size: [getNodeCount(Math.max(...columns) - minColumn + 1), getNodeCount(maxRow - Math.min(...rows) + 1)],
    });
    const colors: Record<string, string | undefined> = await fitGroundLayerColours(region, tiles, origin, Infinity);
    const shares = Object.entries(field.layers).map(([layer, nodes]) => ({
      layer,
      share: nodes.reduce((sum, share) => sum + share, 0),
    }));
    const total = shares.reduce((sum, { share }) => sum + share, 0);
    const layerNotes = shares.map(
      ({ layer, share }) => `${layer} ${roundFitted((100 * share) / total)}% ${colors[layer] ?? "unseen"}`,
    );
    return {
      notes: [`${region} ground paint: ${layerNotes.join(", ")} over ${tiles.length} tiles`],
      objects: { [`${GameDataset.Regions}/${region}/ground-paint`]: { colors, field } },
    };
  };
