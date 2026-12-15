<script setup lang="ts">
import SpiralAbyssBenediction from "#src/components/SpiralAbyss/Benediction/Index.vue";
import SpiralAbyssEntryScreen from "#src/components/SpiralAbyss/Entry/Index.vue";
import { useWorldScreenContext } from "#src/composables/world/session/useWorldScreenContext";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { useWorldSpiralAbyssStore } from "#src/store/encounters/spiralAbyss";
import { storeToRefs } from "pinia";

const worldSpiralAbyssStore = useWorldSpiralAbyssStore();
const { abyssBlessing, abyssChoiceChamberIndex, abyssChoiceFloorIndex, abyssChoices, abyssFloorsOffered } =
  storeToRefs(worldSpiralAbyssStore);
const { chooseAbyssBenediction, enterAbyssChamber } = worldSpiralAbyssStore;
const { closeScreen, gameText, nameText, screenKind } = useWorldScreenContext();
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
