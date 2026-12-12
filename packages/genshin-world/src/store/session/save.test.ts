import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { useWorldSaveStore } from "#src/store/session/save";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, test } from "vitest";
import { computed } from "vue";

describe(useWorldSaveStore, () => {
  const ADVENTURE_EXP = 5;
  const TRAVELER_NAME = "Aether";

  beforeEach(() => {
    setActivePinia(createPinia());
  });

  test("collects every registered slice over the empty save", () => {
    expect.hasAssertions();

    const worldSaveStore = useWorldSaveStore();
    const { register, toSave } = worldSaveStore;
    register(() => ({ adventureExp: ADVENTURE_EXP }));
    register(() => ({ travelerName: TRAVELER_NAME }));

    expect(toSave()).toStrictEqual({ ...EMPTY_GENSHIN_SAVE, adventureExp: ADVENTURE_EXP, travelerName: TRAVELER_NAME });
  });

  test("collects a slice registered after a read in the next read of a computed save", () => {
    expect.hasAssertions();

    const worldSaveStore = useWorldSaveStore();
    const { register, toSave } = worldSaveStore;
    const save = computed(() => toSave());
    register(() => ({ travelerName: TRAVELER_NAME }));

    expect(save.value.travelerName).toBe(TRAVELER_NAME);
  });
});
