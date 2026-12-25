<script setup lang="ts">
import WeaponScreen from "#src/components/Weapon/Screen/Index.vue";
import { useWorldScreenContext } from "#src/composables/world/session/useWorldScreenContext";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldBagStore } from "#src/store/session/bag";
import { useWorldTablesStore } from "#src/store/session/tables";
import { WeaponMenuTab } from "genshin-interface";
import { storeToRefs } from "pinia";
import { ref } from "vue";

const worldAdventureRankStore = useWorldAdventureRankStore();
const { rank } = storeToRefs(worldAdventureRankStore);
const worldBagStore = useWorldBagStore();
const { isWeaponShapeRead, openEntryId, weaponShape } = storeToRefs(worldBagStore);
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
  wallet,
} = useWorldScreenContext();
const worldTablesStore = useWorldTablesStore();
const { statTables } = storeToRefs(worldTablesStore);
const tab = ref<WeaponMenuTab>(WeaponMenuTab.Enhance);
</script>

<template>
  <!-- The page a weapon in the bag opens on, once its shape has been read, closed back to the bag -->
  <WeaponScreen
    v-if="screenKind === ScreenKind.Weapon && isWeaponShapeRead && records.weaponLevelRequiredExps"
    v-model:tab="tab"
    v-model:wallet="wallet"
    :adventure-rank="rank"
    :enhancement-ores="statTables.weaponEnhancementOres"
    :entry-id="Number(openEntryId)"
    :game-text
    :inventory
    :item-rooms
    :material-data-map
    :name-text
    :rarity-required-exps-map="records.weaponLevelRequiredExps"
    :weapon-data-map="statTables.weaponDataMap"
    :weapon-grow-curve-map="statTables.weaponGrowCurveMap"
    :weapon-shape
    @close="closeScreen()"
    @update:inventory="(nextInventory) => setInventory(nextInventory)"
  />
</template>
