import { useWorldSave } from "#src/composables/useWorldSave";
import { Currency } from "#src/models/inventory/Currency";
import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { readGenshinSave } from "#src/services/save/readGenshinSave";
import { useWorldWishStore } from "#src/store/economy/wish";
import { useWorldAchievementsStore } from "#src/store/progression/achievements";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { storeToRefs } from "pinia";
import { assert, describe, expect, test, vi } from "vitest";
import { effectScope, nextTick } from "vue";

describe(useWorldSave, () => {
  const PRIMOGEMS = 1;
  const savedState = readGenshinSave(EMPTY_GENSHIN_SAVE, {}, new Map(), new Map(), new Map());

  test("emits one grant for every change made in one tick", async () => {
    expect.hasAssertions();

    const worldSessionStore = startTestWorldSession();
    const emitGrant = vi.fn<() => void>();
    const scope = effectScope();
    scope.run(() => useWorldSave({ emitGrant, savedState }));
    const worldWishStore = useWorldWishStore();
    const { wishPityMap } = storeToRefs(worldWishStore);

    worldSessionStore.setWallet({ ...worldSessionStore.wallet, [Currency.Primogem]: PRIMOGEMS });
    worldSessionStore.setInventory({ ...worldSessionStore.inventory });
    wishPityMap.value = { ...wishPityMap.value };
    await nextTick();

    expect(emitGrant).toHaveBeenCalledExactlyOnceWith();

    scope.stop();
  });

  test("emits a grant for an achievement's progress, which carries no bag or wallet change", async () => {
    expect.hasAssertions();

    startTestWorldSession();
    const emitGrant = vi.fn<() => void>();
    const scope = effectScope();
    const worldSave = scope.run(() => useWorldSave({ emitGrant, savedState }));
    assert.exists(worldSave);

    const worldAchievementsStore = useWorldAchievementsStore();
    worldAchievementsStore.achievementProgressMap = new Map();
    await nextTick();

    expect(emitGrant).toHaveBeenCalledExactlyOnceWith();

    scope.stop();
  });

  test("keeps a camp cleared again once", () => {
    expect.hasAssertions();

    const { events } = startTestWorldSession();
    const scope = effectScope();
    const worldSave = scope.run(() => useWorldSave({ emitGrant: vi.fn<() => void>(), savedState }));
    assert.exists(worldSave);
    const camp = { id: "id", position: { x: 1, z: 2 } };

    events.emit("clearCamp", camp);
    events.emit("clearCamp", camp);

    expect(worldSave.clearedCamps.value).toStrictEqual([camp]);
  });

  test("emits no grant before anything changes", async () => {
    expect.hasAssertions();

    startTestWorldSession();
    const emitGrant = vi.fn<() => void>();
    const scope = effectScope();
    scope.run(() => useWorldSave({ emitGrant, savedState }));
    await nextTick();

    expect(emitGrant).not.toHaveBeenCalled();

    scope.stop();
  });
});
