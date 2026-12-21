<script setup lang="ts">
import type { GameLanguage, GameText } from "genshin-text";
import type { DevRegistry } from "genshin-world";
import type { GenshinSave } from "genshin-world/save";

import { GENSHIN_REGION_DATA_BASE_URL } from "#shared/services/genshin/constants";
import { createDevRegistry, exposeDevRegistry } from "genshin-world";

interface Props {
  // Hands a changed save back to the page, which applies it by a reload
  applySave: (save: GenshinSave) => void;
  gameDataBaseUrl: string;
  gameText: GameText;
  // The save the world last wrote, which the developer's save commands read
  getSave: () => GenshinSave;
  language: GameLanguage;
}
// The developer commands, loaded only in a development build: it makes the registry and hands it up before the world
// Mounts, since the world's parts take the registry as they set up, registers the save commands and puts the registry
// On the window for an agent to call. It draws nothing
const { applySave, gameDataBaseUrl, gameText, getSave, language } = defineProps<Props>();
const emit = defineEmits<{ registry: [registry: DevRegistry] }>();
const devRegistry = createDevRegistry();
emit("registry", devRegistry);
useGenshinDevSaveCommands({
  applySave,
  devRegistry,
  gameDataBaseUrl,
  gameText,
  getSave,
  language,
  regionDataBaseUrl: GENSHIN_REGION_DATA_BASE_URL,
});
onMounted(() => {
  exposeDevRegistry(devRegistry, window);
});
</script>

<template>
  <slot />
</template>
