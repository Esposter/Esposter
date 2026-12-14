import type { Resident } from "#src/models/world/Resident";

import { createMaterialData } from "#src/composables/createMaterialData.test";
import { useWorldCardGame } from "#src/composables/useWorldCardGame";
import { flushReads } from "#src/services/shared/flushReads.test";
import { GCG_LUCKY_COIN_ITEM_ID } from "#src/services/shop/constants";
import { useWorldSessionStore } from "#src/store/session/session";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { describe, expect, test } from "vitest";

describe(useWorldCardGame, () => {
  const GAME_ID = 1;
  const OTHER_GAME_ID = 2;
  const PLAYER_EXP = 1;
  const createResident = (gameId: number): Resident => ({
    areaId: "areaId",
    id: "id",
    nameTextId: "nameTextId",
    talkId: "talkId",
    weekGame: { gameId, gcgLevel: 1, luckyCoins: 1, playerExp: PLAYER_EXP },
  });
  const startCardGame = () => {
    startTestWorldSession({
      materialDataMap: new Map([[GCG_LUCKY_COIN_ITEM_ID, createMaterialData(GCG_LUCKY_COIN_ITEM_ID)]]),
      nameText: { 1: " " },
    });
    return useWorldCardGame({
      getResidents: () => [createResident(GAME_ID), createResident(OTHER_GAME_ID)],
      savedCardGameExp: 0,
      savedRewardedGameIds: [],
    });
  };

  test("two week games won before the reward's rules are imported both pay", async () => {
    expect.hasAssertions();

    const { cardGameExp, cardGameRewardedGameIds, payCardGameReward } = startCardGame();

    payCardGameReward(GAME_ID, true);
    payCardGameReward(OTHER_GAME_ID, true);
    await flushReads();

    expect(cardGameExp.value).toBe(PLAYER_EXP + PLAYER_EXP);
    expect(cardGameRewardedGameIds.value).toStrictEqual([GAME_ID, OTHER_GAME_ID]);
  });

  test("a reward still being paid when its session stops pays nothing", async () => {
    expect.hasAssertions();

    const { cardGameExp, cardGameRewardedGameIds, payCardGameReward } = startCardGame();
    const worldSessionStore = useWorldSessionStore();

    payCardGameReward(GAME_ID, true);
    worldSessionStore.stop();
    await flushReads();

    expect(cardGameExp.value).toBe(0);
    expect(cardGameRewardedGameIds.value).toStrictEqual([]);
  });
});
