<script setup lang="ts">
import type { SettingsRow } from "#src/models/menu/SettingsRow";
import type { SettingsRowKind } from "#src/models/menu/SettingsRowKind";
import type { GameText } from "genshin-text";

import MenuSettingsRowButton from "#src/components/Menu/Settings/Row/Button/Index.vue";

interface Props {
  // The game's words in the reader's language
  gameText: GameText;
  // The action row this button draws, whose value is the game's words its key names
  row: Extract<SettingsRow, { kind: typeof SettingsRowKind.Action }>;
}

defineProps<Props>();
</script>

<template>
  <MenuSettingsRowButton :aria-label="gameText[row.labelKey]" disabled is-action>
    {{ gameText[row.valueKey] }}
  </MenuSettingsRowButton>
</template>
