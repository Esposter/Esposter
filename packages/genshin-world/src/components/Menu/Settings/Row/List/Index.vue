<script setup lang="ts">
import type { GenshinSettings } from "#src/models/menu/GenshinSettings";
import type { SettingsRow } from "#src/models/menu/SettingsRow";
import type { GameText } from "genshin-text";

import MenuSettingsRowButton from "#src/components/Menu/Settings/Row/Button/Index.vue";
import { SettingsRowKind } from "#src/models/menu/SettingsRowKind";
import { getLanguageDisplayName } from "genshin-text";

interface Props {
  // The game's words in the reader's language
  gameText: GameText;
  // The Graphics Quality's words for the tier the setting holds
  qualityValue: string;
  // The quality or language row this button draws, which opens a list of the world's own
  row: Extract<SettingsRow, { kind: typeof SettingsRowKind.Language | typeof SettingsRowKind.Quality }>;
}
// The settings the list's language is read from, which the host keeps on this device
const settings = defineModel<GenshinSettings>("settings", { required: true });
// The kind of the list that is open, which this row's own list is when the kind is its own
const openedList = defineModel<SettingsRowKind | undefined>("openedList");
const { row } = defineProps<Props>();
// The game language's name in its own words, which a Language row shows; building its display names is the costly part,
// So it is held until the language changes rather than rebuilt on every render of the row
const languageValue = computed(() => getLanguageDisplayName(settings.value.language, settings.value.language));
// Opens the row's own list, or closes it when that list is the one open
const toggleList = (): void => {
  openedList.value = openedList.value === row.kind ? undefined : row.kind;
};
</script>

<template>
  <MenuSettingsRowButton
    :aria-expanded="openedList === row.kind"
    :aria-label="gameText[row.labelKey]"
    @click="toggleList()"
  >
    {{ row.kind === SettingsRowKind.Quality ? qualityValue : languageValue }}
  </MenuSettingsRowButton>
</template>
