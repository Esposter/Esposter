<script setup lang="ts">
import CharacterScene from "#src/components/Character/Scene/Index.vue";
import CharacterScreen from "#src/components/Character/Screen/Index.vue";
import CharacterTerms from "#src/components/Character/Terms/Index.vue";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldConstellationsStore } from "#src/store/progression/constellations";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldRestorativePowerStore } from "#src/store/world/restorativePower";
import { useWorldStatuesStore } from "#src/store/world/statues";
import { CharacterMenuTab } from "genshin-interface";
import { storeToRefs } from "pinia";

interface Props {
  // The companionship EXP each character holds, which the save keeps and the character screen reads
  companionshipExpMap: ReadonlyMap<number, number>;
  // Whether the device's main pointer is a finger, which the screen draws the touch layout for
  isTouch: boolean;
}

defineProps<Props>();

const worldAdventureRankStore = useWorldAdventureRankStore();
const { rank } = storeToRefs(worldAdventureRankStore);
const worldConstellationsStore = useWorldConstellationsStore();
const { characterIdConstellationsMap } = storeToRefs(worldConstellationsStore);
const worldPartyStore = useWorldPartyStore();
const { activeCharacterId, characters } = storeToRefs(worldPartyStore);
const worldRecordsStore = useWorldRecordsStore();
const { records } = storeToRefs(worldRecordsStore);
const worldRestorativePowerStore = useWorldRestorativePowerStore();
const { travelerBonusLines, travelerElement } = storeToRefs(worldRestorativePowerStore);
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const worldSessionStore = useWorldSessionStore();
const { inventory, wallet } = storeToRefs(worldSessionStore);
const { setInventory } = worldSessionStore;
const worldStatuesStore = useWorldStatuesStore();
const { staminaMaximum } = storeToRefs(worldStatuesStore);
const worldTablesStore = useWorldTablesStore();
const {
  characterIdPackReaderMap,
  characterTalentKits,
  gameDataBaseUrl,
  gameText,
  itemRooms,
  language,
  materialDataMap,
  nameText,
  reliquarySets,
  statTables,
} = storeToRefs(worldTablesStore);
</script>

<template>
  <CharacterScreen
    v-if="records.talentUpgradeMap"
    v-model:characters="characters"
    v-model:wallet="wallet"
    :active-character-id
    :adventure-rank="rank"
    :character-talent-kits
    :character-id-constellations-map
    :companionship-exp-map
    :game-data-base-url
    :game-text
    :initial-tab="CharacterMenuTab.Attributes"
    :inventory
    :is-touch
    :item-rooms
    :language
    :material-data-map
    :max-stamina="staminaMaximum"
    :name-text
    :reliquary-sets
    :stat-tables
    :talent-upgrade-map="records.talentUpgradeMap"
    :traveler-bonus-lines
    :traveler-element
    @close="closeScreen()"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
  >
    <template #scene="{ characterId, element, tab }">
      <CharacterScene :character-pack-reader="characterIdPackReaderMap.get(characterId)" :element :tab />
    </template>
    <template #default="{ characterId }">
      <CharacterTerms :key="characterId" :character-id :character-id-pack-reader-map />
    </template>
  </CharacterScreen>
</template>
