import type { GenshinSettings } from "#src/models/menu/GenshinSettings";
import type { EffectScope, Ref } from "vue";

import { useStoredGenshinSettings } from "#src/composables/useStoredGenshinSettings";
import { GENSHIN_SETTINGS_DEFAULTS } from "#src/services/menu/constants";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { NotInitializedError } from "@esposter/shared";
import { defineStore } from "pinia";
import { computed, effectScope, shallowRef } from "vue";

// The settings the device keeps, read as each session starts over the defaults the host gives for the language and the
// Quality tier, so a device with nothing saved starts at the host it is in, and a saved choice wins over the host. The
// Storage watchers of that read live in the session's scope, which stops as the session unmounts
export const useWorldSettingsStore = defineStore("world/settings", () => {
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  let sessionScope: EffectScope | undefined;
  const sessionSettings = shallowRef<Ref<GenshinSettings>>();
  const getSessionSettings = () => {
    if (!sessionSettings.value) throw new NotInitializedError("WorldSettingsStore");
    return sessionSettings.value;
  };
  const settings = computed({
    get: () => getSessionSettings().value,
    set: (nextSettings) => {
      getSessionSettings().value = nextSettings;
    },
  });
  const stop = (): void => {
    sessionScope?.stop();
    sessionScope = undefined;
    sessionSettings.value = undefined;
  };
  const start = (): void => {
    stop();
    sessionScope = effectScope();
    sessionSettings.value = sessionScope.run(() =>
      useStoredGenshinSettings({
        ...GENSHIN_SETTINGS_DEFAULTS,
        language: worldTablesStore.language,
        qualityTier: worldSessionStore.qualityTier,
      }),
    );
  };
  return { settings, start, stop };
});
