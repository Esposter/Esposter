import type { CharacterConstellationKit } from "#src/models/character/CharacterConstellationKit";

import { getCharacterIdConstellationsMap } from "#src/services/character/getCharacterIdConstellationsMap";
import { getCharacterIdDepotMap } from "#src/services/character/getCharacterIdDepotMap";
import { readConstellationTables } from "#src/services/character/readConstellationTables";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { getSynchronizedFunction } from "@esposter/shared";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

// The constellation table, read as the world starts, and the constellations each character's one set holds, by its id.
// A Traveler's form has a set for each element, which a statue picks, so it has none here until one does. The table is
// The game's own data, so a start reads it again and nothing is cleared as the session stops
export const useWorldConstellationsStore = defineStore("world/constellations", () => {
  const worldSessionStore = useWorldSessionStore();
  const { runInSession } = worldSessionStore;
  const worldTablesStore = useWorldTablesStore();
  const constellationKits = shallowRef<CharacterConstellationKit[]>([]);
  const characterIdConstellationsMap = computed(() => getCharacterIdConstellationsMap(constellationKits.value));
  // The text id of each character's own Stella Fortuna's name, by the character's id, for a character with one set
  const characterIdStellaFortunaNameTextIdMap = computed(
    () =>
      new Map(
        Array.from(
          getCharacterIdDepotMap(constellationKits.value),
          ([characterId, { stellaFortuna }]) => [characterId, stellaFortuna.nameTextId] as const,
        ),
      ),
  );
  const start = () => {
    getSynchronizedFunction(() =>
      runInSession(
        () => readConstellationTables(worldTablesStore.gameDataBaseUrl),
        (kits) => {
          constellationKits.value = kits;
        },
        (error) => {
          console.error(error);
        },
      ),
    )();
  };

  return { characterIdConstellationsMap, characterIdStellaFortunaNameTextIdMap, start };
});
