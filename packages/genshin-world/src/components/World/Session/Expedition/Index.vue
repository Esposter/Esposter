<script setup lang="ts">
import ExpeditionScreen from "#src/components/Expedition/Screen/Index.vue";
import { useWorldScreenContext } from "#src/composables/world/session/useWorldScreenContext";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { MONDSTADT_EXPEDITION_PIN_LAYOUT } from "#src/services/expedition/constants";
import { computeUnlockedStatuePointIds } from "#src/services/statue/computeUnlockedStatuePointIds";
import { useWorldCombatStore } from "#src/store/encounters/combat";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldExpeditionStore } from "#src/store/progression/expedition";
import { useWorldMapStore } from "#src/store/world/map";
import { storeToRefs } from "pinia";
import { computed } from "vue";

const worldExpeditionStore = useWorldExpeditionStore();
const { characterPassiveGroupIdMap, downCharacterIds, expeditionCharacters, expeditions } =
  storeToRefs(worldExpeditionStore);
const worldAdventureRankStore = useWorldAdventureRankStore();
const { completedMainQuestIds, rank } = storeToRefs(worldAdventureRankStore);
const worldCombatStore = useWorldCombatStore();
const { kitContext } = worldCombatStore;
const {
  closeScreen,
  gameText,
  inventory,
  itemRooms,
  materialDataMap,
  nameText,
  records,
  screenKind,
  setInventory,
  setWallet,
  wallet,
  worldNow,
} = useWorldScreenContext();
const worldMapStore = useWorldMapStore();
const { unlockedLandmarkIds } = storeToRefs(worldMapStore);
const unlockedStatuePointIds = computed(() => computeUnlockedStatuePointIds(unlockedLandmarkIds.value));
const pinPositions = computed(
  () =>
    new Map(
      MONDSTADT_EXPEDITION_PIN_LAYOUT.flatMap((position, index) => {
        const place = records.value.expeditionPlaces?.[index];
        return place ? [[place.id, position] as const] : [];
      }),
    ),
);
// Only the tables are cached. A character may have ascended since the previous visit.
const characterExpeditionPassives = computed(() => {
  const passives = records.value.expeditionPassives ?? [];
  return new Map(
    Array.from(
      characterPassiveGroupIdMap.value,
      ([characterId, groupIds]) =>
        [characterId, passives.filter(({ proudSkillGroupId }) => groupIds.has(proudSkillGroupId))] as const,
    ),
  );
});
</script>

<template>
  <ExpeditionScreen
    v-if="
      screenKind === ScreenKind.Expedition &&
      records.expeditionPlaces &&
      records.expeditionLimitAdds &&
      records.expeditionPassives
    "
    v-model:expeditions="expeditions"
    :adventure-rank="rank"
    :characters="expeditionCharacters"
    :character-expedition-passives
    :completed-quest-ids="completedMainQuestIds"
    :down-character-ids
    :expedition-limit-adds="records.expeditionLimitAdds"
    :game-text
    :inventory
    :item-rooms
    :material-data-map
    :name-text
    :now="worldNow"
    :pin-positions
    :places="records.expeditionPlaces"
    :random="kitContext.random"
    :unlocked-statue-point-ids
    :wallet
    @close="closeScreen()"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
    @update:wallet="(nextWallet) => setWallet(nextWallet)"
  />
</template>
