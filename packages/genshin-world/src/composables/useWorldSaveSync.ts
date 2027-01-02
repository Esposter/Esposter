import type { GenshinSave } from "#src/models/save/GenshinSave";

import { toComposableGenshinSave } from "#src/services/save/toComposableGenshinSave";
import { useWorldSaveStore } from "#src/store/session/save";
import { storeToRefs } from "pinia";
import { computed, watch } from "vue";

// The save as the stores register it, emitted on every change at once, so a grant's emit after its change carries it.
// The slices the composables hold come through getSaveState, read through getters, so it is made last, once every
// System it reads exists
// A change to a grant source is a grant the host saves: the changes made in one tick are one grant, so a pickup is one
// Save, a Wish is one save with its spend and its pity, and an achievement's progress is saved with the Primogems paid
export const useWorldSaveSync = ({
  emitGrant,
  emitSave,
  getSaveState,
}: {
  emitGrant: () => void;
  emitSave: (save: GenshinSave) => void;
  getSaveState: () => Parameters<typeof toComposableGenshinSave>[0];
}) => {
  const worldSaveStore = useWorldSaveStore();
  const { toSave: toRegisteredSave } = worldSaveStore;
  const { grantRevision } = storeToRefs(worldSaveStore);
  const gameSave = computed(() => ({ ...toRegisteredSave(), ...toComposableGenshinSave(getSaveState()) }));
  watch(
    gameSave,
    (newGameSave) => {
      emitSave(newGameSave);
    },
    { flush: "sync" },
  );
  watch(grantRevision, () => {
    emitGrant();
  });
};
