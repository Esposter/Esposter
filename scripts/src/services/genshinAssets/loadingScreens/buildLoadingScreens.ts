import type { LoadingSituationRow } from "#src/models/genshinAssets/loadingScreens/LoadingSituationRow";
import type { LoadingTipRow } from "#src/models/genshinAssets/loadingScreens/LoadingTipRow";

import {
  EMBLEM_TRACE_CONCURRENCY,
  LOADING_SITUATION_TABLE_NAME,
  LOADING_TIPS_TABLE_NAME,
} from "#src/services/genshinAssets/loadingScreens/constants";
import { toLoadingScreens } from "#src/services/genshinAssets/loadingScreens/toLoadingScreens";
import { traceEmblem } from "#src/services/genshinAssets/loadingScreens/traceEmblem";
import { PNG_EXTENSION } from "#src/services/genshinAssets/shared/constants";
import { readCatalogueAreaPlaceMap } from "#src/services/genshinAssets/shared/readCatalogueAreaPlaceMap";
import { SPRITE_DIRECTORY } from "#src/services/genshinAssets/sprites/constants";
import { exportSpritesByName } from "#src/services/genshinAssets/sprites/exportSpritesByName";
import { buildTextChunks } from "#src/services/genshinText/buildTextChunks";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { readTextMap } from "#src/services/genshinText/readTextMap";
import { settleAll } from "@esposter/shared";
import { GameLanguage } from "genshin-text";
import { GameDataset, loadingScreensSchema } from "genshin-world/definitions";
import { join } from "node:path";

// The loading screens a jump passes through: each catalogue area's emblem and tips off the game's own tables, the
// Emblems traced into shapes of our own from the pictures the tables name, and the tips' words in every language
export const buildLoadingScreens = async (): Promise<{ notes: string[]; objects: Record<string, unknown> }> => {
  const areaPlaceMap = await readCatalogueAreaPlaceMap();
  const englishTextMap = readTextMap(GameLanguage.English);
  const { areaIdScreenMap, tipIdTipMap } = toLoadingScreens({
    areaIdMap: new Map(Array.from(areaPlaceMap, ([gameAreaId, { areaId }]) => [gameAreaId, areaId])),
    checkHasText: (textId) => Boolean(englishTextMap.get(textId)),
    situations: readExcelTable<LoadingSituationRow>(LOADING_SITUATION_TABLE_NAME),
    tips: readExcelTable<LoadingTipRow>(LOADING_TIPS_TABLE_NAME),
  });
  const emblems = [...new Set(Object.values(areaIdScreenMap).map(({ emblem }) => emblem))].toSorted();
  await exportSpritesByName(emblems);
  const emblemLayersEntries = await settleAll(
    emblems.map(
      (emblem) => async () => [emblem, await traceEmblem(join(SPRITE_DIRECTORY, `${emblem}${PNG_EXTENSION}`))] as const,
    ),
    EMBLEM_TRACE_CONCURRENCY,
  );
  const tips = Object.values(tipIdTipMap);
  const { notes, objects } = buildTextChunks(
    GameDataset.LoadingTipText,
    [...new Set(tips.flatMap(({ descriptionTextId, titleTextId }) => [titleTextId, descriptionTextId]))].toSorted(),
  );
  return {
    notes: [
      ...notes,
      `${Object.keys(areaIdScreenMap).length} areas' screens, ${emblems.length} emblems, ${tips.length} tips`,
    ],
    objects: {
      ...objects,
      [GameDataset.LoadingScreens]: loadingScreensSchema.parse({
        areaIdScreenMap,
        emblemLayersMap: Object.fromEntries(emblemLayersEntries),
        tipIdTipMap,
      }),
    },
  };
};
