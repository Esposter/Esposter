import type { Kit } from "#src/models/kit/Kit";
import type { WorldSessionContext } from "#src/models/world/WorldSessionContext";
import type { WorldStaticTables } from "#src/models/world/WorldStaticTables";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { readStatTables } from "#src/services/character/readStatTables";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { readCharacterKit } from "#src/services/kit/readCharacterKit";
import { createParty } from "#src/services/party/createParty";
import { useWorldCombatStore } from "#src/store/encounters/combat";
import { useWorldPartyStore } from "#src/store/progression/party";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldRestorativePowerStore } from "#src/store/world/restorativePower";
import { shallowRef } from "vue";

export const statTables = await readStatTables(GAME_DATA_LOCAL_BASE_URL);
export const enemyTables = await readEnemyTables(GAME_DATA_LOCAL_BASE_URL);
export const TRAVELER_KIT = await readCharacterKit(GAME_DATA_LOCAL_BASE_URL, TRAVELER_CHARACTER_ID);
// The combat store started the way the session root starts it: a session over the given overrides, with its tables
// Filled, then its party and restorative power, then the combat, since the combat is built at setup and reads its
// Starting character from the party. Every store that reaches the combat through the domains or the save sync is built
// After it, so a suite that builds one of those starts this first. The party is the Traveler alone unless the suite
// Gives its roster
export const startTestWorldCombat = ({
  savedBag,
  session = {},
  startingCharacterIdKitMap = new Map<number, Kit>([[TRAVELER_CHARACTER_ID, TRAVELER_KIT]]),
  unlockedLandmarkIds = new Set<string>(),
  ...roster
}: {
  savedBag?: Parameters<typeof startTestWorldSession>[1];
  session?: Partial<WorldSessionContext & WorldStaticTables>;
  startingCharacterIdKitMap?: ReadonlyMap<number, Kit>;
  unlockedLandmarkIds?: ReadonlySet<string>;
} & Partial<Parameters<ReturnType<typeof useWorldPartyStore>["start"]>[0]> = {}) => {
  startTestWorldSession(
    { gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL, ...session, enemyTables, startingCharacterIdKitMap, statTables },
    savedBag,
  );
  const worldRestorativePowerStore = useWorldRestorativePowerStore();
  worldRestorativePowerStore.start(unlockedLandmarkIds);
  const worldPartyStore = useWorldPartyStore();
  worldPartyStore.start({
    characterIdConstellationsMap: shallowRef(new Map()),
    savedCharacters: [],
    savedParty: createParty([TRAVELER_CHARACTER_ID]),
    ...roster,
  });
  const worldCombatStore = useWorldCombatStore();
  worldCombatStore.start();
  return { worldCombatStore, worldPartyStore };
};
