<script setup lang="ts">
import MenuSettings from "#src/components/Menu/Settings/Index.vue";
import { useWorldScreenContext } from "#src/composables/world/session/useWorldScreenContext";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldSettingsStore } from "#src/store/session/settings";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

const worldSettingsStore = useWorldSettingsStore();
const { settings } = storeToRefs(worldSettingsStore);
const worldSessionStore = useWorldSessionStore();
const { qualityTier } = storeToRefs(worldSessionStore);
const { closeScreen, gameText } = useWorldScreenContext();
const worldTablesStore = useWorldTablesStore();
const { language } = storeToRefs(worldTablesStore);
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
