import type { Character } from "#src/models/character/Character";
import type { Quest } from "#src/models/quest/Quest";
import type { QuestProgress } from "#src/models/quest/QuestProgress";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { createMaterialData } from "#src/composables/createMaterialData.test";
import { createTestCharacter } from "#src/composables/createTestCharacter.test";
import { useWorldQuestRewards } from "#src/composables/useWorldQuestRewards";
import { Currency } from "#src/models/inventory/Currency";
import { QuestKind } from "#src/models/quest/QuestKind";
import { readStatTables } from "#src/services/character/readStatTables";
import { ADVENTURE_EXP_ITEM_ID } from "#src/services/forging/constants";
import { CHARACTER_EXP_ITEM_ID, EMPTY_INVENTORY, EMPTY_WALLET, MORA_ITEM_ID } from "#src/services/inventory/constants";
import { createParty } from "#src/services/party/createParty";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { startTestWorldParty } from "#src/store/progression/party.fixture";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldTablesStore } from "#src/store/session/tables";
import { worldTables } from "#src/store/session/worldTables.fixture";
import { takeOne } from "@esposter/shared";
import { storeToRefs } from "pinia";
import { describe, expect, test, vi } from "vitest";

const statTables = await readStatTables(GAME_DATA_LOCAL_BASE_URL);
const { characterDataMap, characterExpToNext } = statTables;

describe(useWorldQuestRewards, () => {
  // A made-up item and quest, since no record is copied into a test. Its rewards are Mora, a made-up item, Adventure
  // EXP and the Character EXP one level at level one takes
  const ITEM_ID = 900_001;
  const MATERIAL_DATA = createMaterialData(ITEM_ID);
  // A character the game's stat tables hold, so its level cap is read from them
  const CHARACTER = createTestCharacter(takeOne([...characterDataMap.keys()], 0));
  const QUEST: Quest = {
    descriptionTextId: "",
    id: "1",
    kind: QuestKind.World,
    mainId: "1",
    offerTalkIds: [],
    parentQuestIds: [],
    rewards: [
      { count: 2, itemId: MORA_ITEM_ID },
      { count: 3, itemId: ITEM_ID },
      { count: 40, itemId: ADVENTURE_EXP_ITEM_ID },
      { count: characterExpToNext[0] ?? 0, itemId: CHARACTER_EXP_ITEM_ID },
    ],
    steps: [],
    talks: [],
    titleTextId: "",
  };
  const PROGRESS: QuestProgress = { objectiveCounts: [], stepIndex: 0 };
  const BENCHED_CHARACTER: Character = { ...CHARACTER, id: 2 };

  test("finishing a quest grants its rewards", () => {
    expect.hasAssertions();

    const worldSessionStore = startTestWorldSession(
      { materialDataMap: new Map([[ITEM_ID, MATERIAL_DATA]]), nameText: { "1": "" } },
      { inventory: { ...EMPTY_INVENTORY }, wallet: { ...EMPTY_WALLET } },
    );
    useWorldTablesStore().fill({ ...worldTables, statTables });
    const { events } = worldSessionStore;
    const { inventory, wallet } = storeToRefs(worldSessionStore);
    const { characters } = storeToRefs(
      startTestWorldParty({ characters: [CHARACTER, BENCHED_CHARACTER], party: createParty([CHARACTER.id]) }),
    );
    const worldAdventureRankStore = useWorldAdventureRankStore();
    const gainAdventureExp = vi.spyOn(worldAdventureRankStore, "gainWorldAdventureExp").mockImplementation(() => {});
    useWorldQuestRewards();
    events.emit("finishQuest", QUEST, PROGRESS, PROGRESS);

    expect(wallet.value[Currency.Mora]).toBe(EMPTY_WALLET[Currency.Mora] + 2);
    expect(inventory.value.items.map(({ definition, quantity }) => ({ id: definition.id, quantity }))).toStrictEqual([
      { id: ITEM_ID, quantity: 3 },
    ]);
    expect(gainAdventureExp).toHaveBeenCalledExactlyOnceWith(40);
    expect(characters.value.map(({ id, level }) => ({ id, level }))).toStrictEqual([
      { id: CHARACTER.id, level: CHARACTER.level + 1 },
      { id: BENCHED_CHARACTER.id, level: BENCHED_CHARACTER.level },
    ]);
  });
});
