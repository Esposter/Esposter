import type { Inventory } from "#src/models/inventory/Inventory";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { WorldSessionContext } from "#src/models/world/WorldSessionContext";
import type { WorldStaticTables } from "#src/models/world/WorldStaticTables";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { EMPTY_INVENTORY, EMPTY_WALLET } from "#src/services/inventory/constants";
import { readResinParam } from "#src/services/originalResin/readResinParam";
import { getServerNow } from "#src/services/time/getServerNow";
import { itemRooms } from "#src/store/session/itemRooms.fixture";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { worldTables } from "#src/store/session/worldTables.fixture";
import { ENGLISH_GAME_TEXT, GameLanguage } from "genshin-text";
import { createPinia, setActivePinia } from "pinia";
import { shallowRef } from "vue";

const resinParam = await readResinParam(GAME_DATA_LOCAL_BASE_URL);

const getWorldNow = () => getServerNow(0);
// A session store started over a fresh Pinia, the way the session starts it as it mounts, for a suite that tests a
// Feature reading it. The context's data is empty and its clock is the machine's own unless the suite gives its own
export const startTestWorldSession = (
  overrides: Partial<WorldSessionContext & WorldStaticTables> = {},
  savedBag: { inventory: Inventory; wallet: Wallet } = {
    inventory: structuredClone(EMPTY_INVENTORY),
    wallet: { ...EMPTY_WALLET },
  },
) => {
  setActivePinia(createPinia());
  useWorldTablesStore().fill({
    ...worldTables,
    gameText: ENGLISH_GAME_TEXT,
    itemRooms,
    language: GameLanguage.English,
    resinParam,
    ...overrides,
  });
  const worldSessionStore = useWorldSessionStore();
  worldSessionStore.start(
    {
      artifactMainAffixPools: [],
      artifactRarityDataMap: new Map(),
      gameDataBaseUrl: "",
      gameText: ENGLISH_GAME_TEXT,
      getWorldNow,
      itemRooms,
      language: GameLanguage.English,
      materialDataMap: new Map(),
      nameText: {},
      reliquaryPieceEntryMap: new Map(),
      reliquarySets: [],
      resinParam,
      weaponDataMap: new Map(),
      worldNow: shallowRef(getWorldNow()),
      ...overrides,
    },
    savedBag,
  );
  return worldSessionStore;
};
