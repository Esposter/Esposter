import type { DungeonsKey } from "#shared/generated/hostedAssetKeys/dungeonsKeys";
import type { SceneWithPlugins } from "vue-phaserjs";

import { DungeonsKeys } from "#shared/generated/hostedAssetKeys/dungeonsKeys";
import { TilemapKey } from "#shared/generated/tiled/propertyTypes/enum/TilemapKey";
import { getDungeonsUrl } from "#src/services/dungeons/loader/getDungeonsUrl";
import { getTilesetUrls } from "#src/services/dungeons/loader/getTilesetUrls";

// Each map's Tiled JSON, under the map's key
const TILEMAP_FILE_KEY_MAP = {
  [TilemapKey.Home]: DungeonsKeys.SceneWorldHomeTilemapJson,
  [TilemapKey.HomeBuilding1]: DungeonsKeys.SceneWorldHomeHomeBuilding1TilemapJson,
  [TilemapKey.HomeBuilding2]: DungeonsKeys.SceneWorldHomeHomeBuilding2TilemapJson,
} as const satisfies Record<TilemapKey, DungeonsKey>;

// A map's Tiled JSON loads by its url, and each tileset it names by the url of that tileset's definition
export const loadTilemaps = (scene: SceneWithPlugins, origin: string) => {
  const tilesetURLs = getTilesetUrls(origin);
  for (const [key, fileKey] of Object.entries(TILEMAP_FILE_KEY_MAP))
    scene.load.tilemapTiledJSONExternal({ key, tilesetURLs, url: getDungeonsUrl(origin, fileKey) });
};
