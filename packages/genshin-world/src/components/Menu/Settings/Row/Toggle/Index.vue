<script setup lang="ts">
import type { GenshinSettings } from "#src/models/menu/GenshinSettings";
import type { SettingsRow } from "#src/models/menu/SettingsRow";
import type { SettingsRowKind } from "#src/models/menu/SettingsRowKind";
import type { GameText } from "genshin-text";

import MenuSettingsRowButton from "#src/components/Menu/Settings/Row/Button/Index.vue";
import { GameTextKey } from "genshin-text";

interface Props {
  // The game's words in the reader's language
  gameText: GameText;
  // The toggle row this button draws, whose setting it flips and whose on or off word it shows
  row: Extract<SettingsRow, { kind: typeof SettingsRowKind.Toggle }>;
}
// The settings the toggle shows and flips, which the host keeps on this device
const settings = defineModel<GenshinSettings>("settings", { required: true });
const { row } = defineProps<Props>();
// Flips the toggle's setting, and keeps the rest of the settings as they are
const flipSetting = (): void => {
  settings.value = { ...settings.value, [row.setting]: !settings.value[row.setting] };
};
</script>

<template>
  <MenuSettingsRowButton :aria-label="gameText[row.labelKey]" @click="flipSetting()">
    {{ gameText[settings[row.setting] ? GameTextKey.SettingsOn : GameTextKey.SettingsOff] }}
  </MenuSettingsRowButton>
</template>
