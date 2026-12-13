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
import { QualityTier } from "genshin-engine";
import { createPinia, setActivePinia } from "pinia";
import { shallowRef } from "vue";

const resinParam = await readResinParam(GAME_DATA_LOCAL_BASE_URL);

const getWorldNow = () => getServerNow(0);
// The session started again over the Pinia the suite already holds, as the world's root mounts it after its unmount.
// The stores keep whatever they held, and only the tables and the session's context are filled again
export const restartTestWorldSession = (
  overrides: Partial<WorldSessionContext & WorldStaticTables> = {},
  savedBag: { inventory: Inventory; wallet: Wallet } = {
    inventory: structuredClone(EMPTY_INVENTORY),
    wallet: { ...EMPTY_WALLET },
  },
) => {
  const {
    getWorldNow: getSessionNow = getWorldNow,
    qualityTier = QualityTier.High,
    worldNow = shallowRef(getWorldNow()),
    ...tableOverrides
  } = overrides;
  const worldTablesStore = useWorldTablesStore();
  const { setTables } = worldTablesStore;
  setTables({ ...worldTables, itemRooms, resinParam, ...tableOverrides });
  const worldSessionStore = useWorldSessionStore();
  worldSessionStore.start({ getWorldNow: getSessionNow, qualityTier, worldNow }, savedBag);
  return worldSessionStore;
};
// A session store started over a fresh Pinia, the way the session starts it as it mounts, for a suite that tests a
// Feature reading it. The context's data is empty and its clock is the machine's own unless the suite gives its own
export const startTestWorldSession = (
  overrides: Partial<WorldSessionContext & WorldStaticTables> = {},
  savedBag?: { inventory: Inventory; wallet: Wallet },
) => {
  setActivePinia(createPinia());
  return restartTestWorldSession(overrides, savedBag);
};
