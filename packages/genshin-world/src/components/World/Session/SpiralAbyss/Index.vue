<script setup lang="ts">
import SpiralAbyssBenediction from "#src/components/SpiralAbyss/Benediction/Index.vue";
import SpiralAbyssEntryScreen from "#src/components/SpiralAbyss/Entry/Index.vue";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldSpiralAbyssStore } from "#src/store/encounters/spiralAbyss";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

const worldSpiralAbyssStore = useWorldSpiralAbyssStore();
const { abyssBlessing, abyssChoiceChamberIndex, abyssChoiceFloorIndex, abyssChoices, abyssFloorsOffered } =
  storeToRefs(worldSpiralAbyssStore);
const { chooseAbyssBenediction, enterAbyssChamber } = worldSpiralAbyssStore;
const worldScreenStore = useWorldScreenStore();
const { screenKind } = storeToRefs(worldScreenStore);
const { closeScreen } = worldScreenStore;
const worldTablesStore = useWorldTablesStore();
const { gameText, nameText } = storeToRefs(worldTablesStore);
</script>

<template>
  <SpiralAbyssEntryScreen
    v-if="screenKind === ScreenKind.SpiralAbyss"
    :blessing="abyssBlessing"
    :floors="abyssFloorsOffered"
    :game-text
    :name-text
    @choose="(floorId, chamberId) => {
      enterAbyssChamber(floorId, chamberId);
      closeScreen();
    }"
    @close="closeScreen()"
  />
  <SpiralAbyssBenediction
    v-if="abyssChoices"
    :chamber="abyssChoiceChamberIndex"
    :choices="abyssChoices"
    :floor="abyssChoiceFloorIndex"
    :game-text
    :name-text
    @choose="(towerBuffId) => chooseAbyssBenediction(towerBuffId)"
  />
</template>
