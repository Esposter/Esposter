import { useStoredGenshinSettings } from "#src/composables/useStoredGenshinSettings";
import { GENSHIN_SETTINGS_DEFAULTS } from "#src/services/menu/constants";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { defineStore } from "pinia";
import { ref } from "vue";

// The settings the device keeps, read over the defaults the host gives for the language and the quality tier, and the
// Tier the world renders at. Its renderer and grass take the tier at setup, so the world keeps the tier the device
// Holds as each session starts, and a tier chosen in Settings applies from the next start
export const useWorldSettingsStore = defineStore("world/settings", () => {
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const settings = useStoredGenshinSettings({
    ...GENSHIN_SETTINGS_DEFAULTS,
    language: worldTablesStore.language,
    qualityTier: worldSessionStore.qualityTier,
  });
  const worldQualityTier = ref(settings.value.qualityTier);
  // Read again as each session starts, so a session renders at the tier the device holds when it starts
  const start = (): void => {
    worldQualityTier.value = settings.value.qualityTier;
  };
  return { settings, start, worldQualityTier };
});
