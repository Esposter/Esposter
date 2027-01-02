import type { Expedition } from "#src/models/expedition/Expedition";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";

import { checkIsCharacterDown } from "#src/services/party/checkIsCharacterDown";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldTablesStore } from "#src/store/session/tables";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

// Trips keep their departure time until claimed or recalled. The roster and passives come from the current party.
export const useWorldExpeditionStore = defineStore("world/expedition", () => {
  const worldPartyStore = useWorldPartyStore();
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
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
  const start = (saved: Pick<GenshinSaveState, "expeditions">) => {
    expeditions.value = saved.expeditions;
  };
  const stop = () => {
    expeditions.value = [];
  };
  const toSave = (): Pick<GenshinSave, "expeditions"> =>
    expeditions.value.length > 0
      ? { expeditions: expeditions.value.map(({ leftAt, ...trip }) => ({ ...trip, leftAt: leftAt.toString() })) }
      : {};

  register(toSave, expeditions);

  return { characterPassiveGroupIdMap, downCharacterIds, expeditionCharacters, expeditions, start, stop };
});
