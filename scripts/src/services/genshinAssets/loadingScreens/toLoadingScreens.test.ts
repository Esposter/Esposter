import type { LoadingSituationRow } from "#src/models/genshinAssets/loadingScreens/LoadingSituationRow";
import type { LoadingTipRow } from "#src/models/genshinAssets/loadingScreens/LoadingTipRow";

import { TRANSPORT_SITUATION_TYPE } from "#src/services/genshinAssets/loadingScreens/constants";
import { toLoadingScreens } from "#src/services/genshinAssets/loadingScreens/toLoadingScreens";
import { OPEN_WORLD_SCENE_ID } from "#src/services/genshinAssets/shared/constants";
import { describe, expect, test } from "vitest";

describe(toLoadingScreens, () => {
  const situation: LoadingSituationRow = {
    area1ID: [1],
    loadingSituationType: TRANSPORT_SITUATION_TYPE,
    picPath: "a",
    sceneID: [OPEN_WORLD_SCENE_ID],
    stageID: 1,
  };
  const tip: LoadingTipRow = {
    disableQuestIdList: [],
    id: 1,
    minLevel: 0,
    preQuestIdList: [],
    stageID: "1",
    tipsDescTextMapHash: 11,
    tipsTitleTextMapHash: 10,
    weight: 1,
  };
  const areaIdMap = new Map([[1, "b"]]);

  test("an area's screen draws its emblem and chooses from the tips of its city and its open land", () => {
    expect.hasAssertions();

    expect(
      toLoadingScreens({
        areaIdMap,
        checkHasText: () => true,
        situations: [situation, { ...situation, stageID: 2 }],
        tips: [tip, { ...tip, id: 2, stageID: "2,3" }, { ...tip, id: 3, stageID: 3 }],
      }),
    ).toStrictEqual({
      areaIdScreenMap: { b: { emblem: "a", tipIds: [1, 2] } },
      tipIdTipMap: {
        1: { descriptionTextId: "11", titleTextId: "10", weight: 1 },
        2: { descriptionTextId: "11", titleTextId: "10", weight: 1 },
      },
    });
  });

  test("a tip of a story not yet played, and one with no words, is never shown", () => {
    expect.hasAssertions();

    expect(
      toLoadingScreens({
        areaIdMap,
        checkHasText: (textId) => textId !== "12",
        situations: [situation],
        tips: [
          { ...tip, preMainQuestIds: "1" },
          { ...tip, minLevel: 1 },
          { ...tip, preQuestIdList: [1] },
          { ...tip, tipsDescTextMapHash: 12 },
        ],
      }),
    ).toStrictEqual({ areaIdScreenMap: {}, tipIdTipMap: {} });
  });
});
