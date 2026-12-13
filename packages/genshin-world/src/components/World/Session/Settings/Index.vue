<script setup lang="ts">
import MenuSettings from "#src/components/Menu/Settings/Index.vue";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldSettingsStore } from "#src/store/session/settings";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

const worldSettingsStore = useWorldSettingsStore();
const { settings } = storeToRefs(worldSettingsStore);
const worldSessionStore = useWorldSessionStore();
const { qualityTier } = storeToRefs(worldSessionStore);
const worldScreenStore = useWorldScreenStore();
const { closeScreen } = worldScreenStore;
const worldTablesStore = useWorldTablesStore();
const { gameText, language } = storeToRefs(worldTablesStore);
</script>

<template>
  <MenuSettings
    v-model:settings="settings"
    :default-quality-tier="qualityTier"
    :game-text
    :language
    @close="closeScreen()"
  />
</template>
