import type { WorldArea } from "#src/models/genshinAssets/world/WorldArea";
import type { WorldAreaPolygonFile } from "#src/models/genshinAssets/world/WorldAreaPolygonFile";
import type { GameDataBuild } from "#src/models/shared/GameDataBuild";
import type { CatalogueOutlines } from "genshin-world";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { WorldAreaType } from "#src/models/genshinAssets/world/WorldAreaType";
import { CATALOGUE_OUTLINES_KEY } from "#src/services/gameData/constants";
import { toCatalogueOutline } from "#src/services/genshinAssets/fit/toCatalogueOutline";
import {
  OPEN_WORLD_SCENE_ID,
  WORLD_AREA_POLYGONS_PATH,
  WORLD_AREAS_TABLE_NAME,
} from "#src/services/genshinAssets/shared/constants";
import { readAuthoredCatalogue } from "#src/services/genshinAssets/shared/readAuthoredCatalogue";
import { toOpenWorldLevelOneAreaIdsByName } from "#src/services/genshinAssets/shared/toOpenWorldLevelOneAreaIdsByName";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { readTextMap } from "#src/services/genshinText/readTextMap";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { GameLanguage } from "genshin-text";
import { AreaTerrainType, catalogueOutlinesSchema } from "genshin-world/definitions";
import { readFile } from "node:fs/promises";

// The outline of each of the catalogue's areas and subareas, the game's own: the polygons the community's dump holds
// For the open world's areas, carried into the world's axes round the oak's foot to the metre. An area is the game's
// Level-one area of its English name and takes its polygon, and a subarea takes the polygon of every level-two area of
// Its name in that area, since the game splits some places into several (Sumeru City's lower and upper town), and the
// Kind of ground the game's table files them under, a city's among them. An area the file holds no polygon for and a
// Subarea the table files no row for are left out, and the notes name each such area
export const fitAreaOutlines = async (): Promise<GameDataBuild> => {
  const [polygonsJson, origin, { regions }] = await Promise.all([
    readFile(WORLD_AREA_POLYGONS_PATH, "utf8"),
    readWorldOrigin(DerivedAssetComponent.Windrise),
    readAuthoredCatalogue(),
  ]);
  const textMap = readTextMap(GameLanguage.English);
  const areas = readExcelTable<WorldArea>(WORLD_AREAS_TABLE_NAME).filter(
    ({ sceneID }) => sceneID === OPEN_WORLD_SCENE_ID,
  );
  const { OBNFJGKBCIH: levelOneAreas } = parseMachineJson<WorldAreaPolygonFile>(polygonsJson);
  const levelOneOutlineMap = new Map(
    levelOneAreas.map(({ NFBCFECEAOF: { AIHGNGJCNJO: polygon, IKDABPADFFC: id } }) => [
      id,
      toCatalogueOutline(polygon, origin),
    ]),
  );
  const levelTwoOutlineMap = new Map(
    levelOneAreas.flatMap(({ CEAMKDJLOII: levelTwoAreas = [] }) =>
      levelTwoAreas.map(
        ({ AIHGNGJCNJO: polygon, ICJMBDPKBJH: id }) => [id, toCatalogueOutline(polygon, origin)] as const,
      ),
    ),
  );
  const getName = ({ areaNameTextMapHash }: WorldArea): string | undefined => textMap.get(String(areaNameTextMapHash));
  const levelOneIdMap = new Map(toOpenWorldLevelOneAreaIdsByName(areas, textMap));
  const levelTwoAreas = areas.filter(({ areaType }) => areaType === WorldAreaType.Level2);
  const outlines: CatalogueOutlines = { areas: {}, subareas: {} };
  const catalogueAreas = regions.flatMap(({ areas: regionAreas }) => regionAreas);
  for (const { id, name, subareas } of catalogueAreas) {
    const levelOneId = levelOneIdMap.get(name);
    if (!levelOneId) continue;
    const outline = levelOneOutlineMap.get(levelOneId);
    if (outline) outlines.areas[id] = outline;
    for (const subarea of subareas) {
      const rows = levelTwoAreas.filter((row) => row.areaID1 === levelOneId && getName(row) === subarea.name);
      const [row] = rows;
      if (!row) continue;
      outlines.subareas[subarea.id] = {
        areaTerrainType: row.terrainType ?? AreaTerrainType.None,
        outlines: rows.flatMap(({ areaID2 }) => {
          const subareaOutline = levelTwoOutlineMap.get(areaID2);
          return subareaOutline ? [subareaOutline] : [];
        }),
      };
    }
  }
  const bareAreaIds = catalogueAreas.flatMap(({ id }) => (outlines.areas[id] ? [] : [id]));
  const subareaOutlines = Object.values(outlines.subareas).filter((subarea) => subarea !== undefined);
  const outlinedSubareas = subareaOutlines.filter((subarea) => subarea.outlines.length > 0);
  const cities = subareaOutlines.filter(({ areaTerrainType }) => areaTerrainType === AreaTerrainType.City);
  const outlinedCities = cities.filter((city) => city.outlines.length > 0);
  const subareaCount = catalogueAreas.reduce((count, { subareas }) => count + subareas.length, 0);
  return {
    notes: [
      `${catalogueAreas.length - bareAreaIds.length} of ${catalogueAreas.length} areas take the game's outline, and the open world draws none of ${bareAreaIds.join(", ")}`,
      `${outlinedSubareas.length} of ${subareaCount} subareas take the game's outlines, among them ${outlinedCities.length} of the ${cities.length} cities the game marks`,
    ],
    objects: { [CATALOGUE_OUTLINES_KEY]: catalogueOutlinesSchema.parse(outlines) },
  };
};
