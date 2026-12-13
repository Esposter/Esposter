import type { WorldExpeditionRosterOptions } from "#src/models/expedition/WorldExpeditionRosterOptions";

import { checkIsCharacterDown } from "#src/services/party/checkIsCharacterDown";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";
import { computed } from "vue";

// The roster the expedition picker lists, and which of its characters are down. The expeditions out are the expedition
// Store's
export const useWorldExpeditionRoster = ({ getCharacterName }: WorldExpeditionRosterOptions) => {
  const worldTablesStore = useWorldTablesStore();
  const worldPartyStore = useWorldPartyStore();
  const { characters } = storeToRefs(worldPartyStore);
  const { party } = worldPartyStore;
  // The roster the expedition picker lists in the game's order, each named by the game's text, and the characters down,
  // Whom no expedition is sent with
  const expeditionCharacters = computed(() => characters.value.map(({ id }) => ({ id, name: getCharacterName(id) })));
  // Each character's passives it has unlocked at its ascension, by their proud skill groups, which the expedition
  // Talents are read from. A character with no talent kit has none
  const characterPassiveGroupIdMap = computed(
    () =>
      new Map(
        characters.value.map(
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
    () => new Set(characters.value.filter(({ id }) => checkIsCharacterDown(party, id)).map(({ id }) => id)),
  );
  return { characterPassiveGroupIdMap, downCharacterIds, expeditionCharacters };
};
