import type { Expedition } from "#src/models/expedition/Expedition";

import { checkIsCharacterDown } from "#src/services/party/checkIsCharacterDown";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldTablesStore } from "#src/store/session/tables";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

// The expeditions out from the Adventurers' Guild, held for the session so a reload empties them. The session stops it
// As it unmounts. The roster the expedition picker lists is read from the party and the tables, with which of its
// Characters are down
export const useWorldExpeditionStore = defineStore("world/expedition", () => {
  const worldPartyStore = useWorldPartyStore();
  const worldTablesStore = useWorldTablesStore();
  const { getCharacterName } = worldTablesStore;
  const expeditions = shallowRef<Expedition[]>([]);
  // The roster the expedition picker lists in the game's order, each named by the game's text, and the characters down,
  // Whom no expedition is sent with
  const expeditionCharacters = computed(() =>
    worldPartyStore.characters.map(({ id }) => ({ id, name: getCharacterName(id) })),
  );
  // Each character's passives it has unlocked at its ascension, by their proud skill groups, which the expedition
  // Talents are read from. A character with no talent kit has none
  const characterPassiveGroupIdMap = computed(
    () =>
      new Map(
        worldPartyStore.characters.map(
          ({ ascension, id }) =>
            [
              id,
              new Set(
                (worldTablesStore.characterTalentKits.find((kit) => kit.characterId === id)?.passives ?? [])
                  .filter(({ phase }) => phase <= ascension)
                  .map(({ proudSkillGroupId }) => proudSkillGroupId),
              ),
            ] as const,
        ),
      ),
  );
  const downCharacterIds = computed(
    () =>
      new Set(
        worldPartyStore.characters
          .filter(({ id }) => checkIsCharacterDown(worldPartyStore.party, id))
          .map(({ id }) => id),
      ),
  );
  const stop = () => {
    expeditions.value = [];
  };

  return { characterPassiveGroupIdMap, downCharacterIds, expeditionCharacters, expeditions, stop };
});
