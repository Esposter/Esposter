<script setup lang="ts">
import TipPopup from "#src/components/World/Tip/Index.vue";
import { useWorldTipsStore } from "#src/store/progression/tips";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

const worldTipsStore = useWorldTipsStore();
const { showingTip, tipText } = storeToRefs(worldTipsStore);
const { closeTip } = worldTipsStore;
const worldTablesStore = useWorldTablesStore();
const { gameText } = storeToRefs(worldTablesStore);
</script>

<template>
  <TipPopup
    v-if="showingTip"
    :game-text
    :subtitle="tipText[showingTip.subtitleTextId] || ''"
    :title="tipText[showingTip.titleTextId] || ''"
    @close="closeTip()"
  />
</template>
