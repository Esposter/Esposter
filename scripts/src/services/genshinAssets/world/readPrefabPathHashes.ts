import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { GENSHIN_ANIMESTUDIO_OPTIONS } from "#src/services/genshinAssets/shared/constants";
import { LOD_INFO_MAP_NAME, VO_INFO_MAP_NAME } from "#src/services/genshinAssets/world/constants";
import { exportNamedRaw } from "#src/services/genshinAssets/world/exportNamedRaw";
import { parseLodInfoMap } from "#src/services/genshinAssets/world/parseLodInfoMap";
import { parseVoInfoMap } from "#src/services/genshinAssets/world/parseVoInfoMap";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The game's two tables of its prefabs, each with what reads it
const PrefabTableParserMap = { [LOD_INFO_MAP_NAME]: parseLodInfoMap, [VO_INFO_MAP_NAME]: parseVoInfoMap };
// The path hash of each prefab by its world id, from the game's tables exported raw into a world folder and read there:
// One grouped by level of detail by its finest level's, and one drawn at a single level by its own. It is the one name
// A placement that carries no path hash gives its prefab
export const readPrefabPathHashes = async (worldDirectory: string): Promise<Map<number, string>> => {
  const assets = await readIndexedAssets(
    ({ name, type }) => name in PrefabTableParserMap && type === AssetType.MonoBehaviour,
    GENSHIN_ANIMESTUDIO_OPTIONS,
  );
  const tables = await Promise.all(
    Object.entries(PrefabTableParserMap).map(async ([name, parseTable]) => {
      const asset = assets.find((indexedAsset) => indexedAsset.name === name);
      if (!asset) throw new InvalidOperationError(Operation.Read, name, "is not in the asset index");
      exportNamedRaw(asset.block, AssetType.MonoBehaviour, [name], worldDirectory);
      return parseTable(await readFile(join(worldDirectory, AssetType.MonoBehaviour, `${name}.dat`)));
    }),
  );
  return new Map(tables.flatMap((table) => [...table]));
};
