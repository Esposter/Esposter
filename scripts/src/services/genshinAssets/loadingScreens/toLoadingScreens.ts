import type { LoadingSituationRow } from "#src/models/genshinAssets/loadingScreens/LoadingSituationRow";
import type { LoadingTipRow } from "#src/models/genshinAssets/loadingScreens/LoadingTipRow";
import type { LoadingScreens } from "genshin-world";
import type { Except } from "type-fest";

import { TRANSPORT_SITUATION_TYPE } from "#src/services/genshinAssets/loadingScreens/constants";
import { OPEN_WORLD_SCENE_ID } from "#src/services/genshinAssets/shared/constants";
import { getOrCreate } from "@esposter/shared";

// Whether a tip is anyone's to read. The rest name what a player must have finished or reached first, and are left out
// Rather than shown before their story
const checkIsUnconditioned = ({
  disableQuestIdList,
  limitOpenState,
  minLevel,
  preMainQuestIds,
  preQuestIdList,
}: LoadingTipRow): boolean =>
  !(disableQuestIdList.length > 0 || limitOpenState || minLevel || preMainQuestIds || preQuestIdList.length > 0);
// The loading screen of every catalogue area a jump across the open world can land in: the picture the game's row for
// The area names, and the tips of every row the area has, in the city or out of it, that hold for any player. An area
// With no catalogue area or no tip has no screen of its own
export const toLoadingScreens = ({
  areaIdMap,
  checkHasText,
  situations,
  tips,
}: {
  // The catalogue area of each of the game's level-one areas, by its id
  areaIdMap: ReadonlyMap<number, string>;
  checkHasText: (textId: string) => boolean;
  situations: readonly LoadingSituationRow[];
  tips: readonly LoadingTipRow[];
}): Except<LoadingScreens, "emblemLayersMap"> => {
  const stageIdTipIdsMap = new Map<string, number[]>();
  const tipIdTipMap: Record<string, LoadingScreens["tipIdTipMap"][string]> = {};
  for (const tip of tips) {
    const descriptionTextId = String(tip.tipsDescTextMapHash);
    const titleTextId = String(tip.tipsTitleTextMapHash);
    if (!checkIsUnconditioned(tip) || !checkHasText(descriptionTextId) || !checkHasText(titleTextId)) continue;
    tipIdTipMap[tip.id] = { descriptionTextId, titleTextId, weight: tip.weight };
    for (const stageId of String(tip.stageID ?? "").split(","))
      getOrCreate(stageIdTipIdsMap, stageId, () => []).push(tip.id);
  }
  const areaScreenMap = new Map<string, { emblem: string; tipIds: Set<number> }>();
  for (const { area1ID, loadingSituationType, picPath, sceneID, stageID } of situations) {
    if (loadingSituationType !== TRANSPORT_SITUATION_TYPE || !sceneID.includes(OPEN_WORLD_SCENE_ID)) continue;
    for (const areaId of area1ID.flatMap((gameAreaId) => areaIdMap.get(gameAreaId) ?? [])) {
      const { tipIds } = getOrCreate(areaScreenMap, areaId, () => ({ emblem: picPath, tipIds: new Set() }));
      for (const tipId of stageIdTipIdsMap.get(String(stageID)) ?? []) tipIds.add(tipId);
    }
  }
  const areaIdScreenMap = Object.fromEntries(
    [...areaScreenMap]
      .filter(([, { tipIds }]) => tipIds.size > 0)
      .map(([areaId, { emblem, tipIds }]) => [
        areaId,
        { emblem, tipIds: [...tipIds].toSorted((tipId, otherTipId) => tipId - otherTipId) },
      ]),
  );
  const shownTipIds = new Set(Object.values(areaIdScreenMap).flatMap(({ tipIds }) => tipIds));
  return {
    areaIdScreenMap,
    tipIdTipMap: Object.fromEntries(Object.entries(tipIdTipMap).filter(([tipId]) => shownTipIds.has(Number(tipId)))),
  };
};
