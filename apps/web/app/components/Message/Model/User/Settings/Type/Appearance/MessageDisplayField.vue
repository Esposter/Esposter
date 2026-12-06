<script setup lang="ts">
import { MessageDisplayModeItems } from "#src/services/message/user/settings/MessageDisplayModeItems";
import { useAppearanceStore } from "#src/store/message/ui/appearance";

const appearanceStore = useAppearanceStore();
const { messageDisplayMode } = storeToRefs(appearanceStore);
</script>

<template>
  <UiRadioGroup
    :items="MessageDisplayModeItems"
    label="Message display"
    :model-value="messageDisplayMode"
    @update:model-value="(mode) => {
      if (mode !== undefined) messageDisplayMode = mode;
    }"
  />
</template>
