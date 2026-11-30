<script setup lang="ts">
import type { GenshinSettings } from "#src/models/menu/GenshinSettings";
import type { SettingsRow } from "#src/models/menu/SettingsRow";
import type { SettingsRowKind } from "#src/models/menu/SettingsRowKind";
import type { GameText } from "genshin-text";

import MenuSettingsRowButton from "#src/components/Menu/Settings/Row/Button/Index.vue";

interface Props {
  // The game's words in the reader's language
  gameText: GameText;
  // The choice row this button draws, whose getValue gives the words it shows
  row: Extract<SettingsRow, { kind: typeof SettingsRowKind.Choice }>;
}
// The settings whose game language the choice's words are read in, which the host keeps on this device
const settings = defineModel<GenshinSettings>("settings", { required: true });
const { gameText, row } = defineProps<Props>();
// A choice's words, which the row's own getValue reads in the language the setting holds
const choiceValue = computed(() => row.getValue(gameText, settings.value.language));
</script>

<template>
  <MenuSettingsRowButton :aria-label="gameText[row.labelKey]" disabled>
    {{ choiceValue }}
  </MenuSettingsRowButton>
</template>
