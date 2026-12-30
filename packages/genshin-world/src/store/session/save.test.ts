import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { readGenshinSave } from "#src/services/save/readGenshinSave";
import { roundTripGenshinSave } from "#src/services/save/roundTripGenshinSave.fixture";
import { toComposableGenshinSave } from "#src/services/save/toComposableGenshinSave";
import { useWorldSaveStore } from "#src/store/session/save";
import { createPinia, setActivePinia, storeToRefs } from "pinia";
import { beforeEach, describe, expect, test } from "vitest";
import { computed } from "vue";

describe(useWorldSaveStore, () => {
  const ADVENTURE_EXP = -1;
  const TRAVELER_NAME = " ";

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

    expect(save.value.travelerName).toBe(EMPTY_GENSHIN_SAVE.travelerName);

    register(() => ({ travelerName: TRAVELER_NAME }));

    expect(save.value.travelerName).toBe(TRAVELER_NAME);
  });

  // A slice store that forgets its register leaves its key at the empty save's default, and the collected save
  // Still holds every key, so the save's keys alone cannot show it. The owners are read from the registered list
  test("every key of the empty save is written by exactly one owner, a registered slice or the composable slice", async () => {
    expect.hasAssertions();

    const savedState = readGenshinSave(EMPTY_GENSHIN_SAVE, {}, new Map(), new Map(), new Map());
    await roundTripGenshinSave(savedState);
    const worldSaveStore = useWorldSaveStore();
    const { savers } = storeToRefs(worldSaveStore);
    const ownedKeys = [
      ...savers.value.flatMap((saver) => Object.keys(saver())),
      ...Object.keys(toComposableGenshinSave(savedState)),
    ];

    expect(Object.keys(EMPTY_GENSHIN_SAVE).filter((key) => !ownedKeys.includes(key))).toStrictEqual([]);
    expect(ownedKeys.filter((key, index) => ownedKeys.indexOf(key) !== index)).toStrictEqual([]);
  });
});
