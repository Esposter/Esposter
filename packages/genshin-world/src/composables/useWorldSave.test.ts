import { useWorldSave } from "#src/composables/useWorldSave";
import { Currency } from "#src/models/inventory/Currency";
import { useWorldWishStore } from "#src/store/economy/wish";
import { useWorldAchievementsStore } from "#src/store/progression/achievements";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { storeToRefs } from "pinia";
import { assert, describe, expect, test, vi } from "vitest";
import { effectScope, nextTick } from "vue";

describe(useWorldSave, () => {
  const PRIMOGEMS = 1;

  test("emits one grant for every change made in one tick", async () => {
    expect.hasAssertions();

    const worldSessionStore = startTestWorldSession();
    const emitGrant = vi.fn<() => void>();
    const scope = effectScope();
    scope.run(() => useWorldSave({ emitGrant }));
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
    const worldSave = scope.run(() => useWorldSave({ emitGrant }));
    assert.exists(worldSave);

    const worldAchievementsStore = useWorldAchievementsStore();
    worldAchievementsStore.achievementProgressMap = new Map();
    await nextTick();

    expect(emitGrant).toHaveBeenCalledExactlyOnceWith();

    scope.stop();
  });

  test("emits no grant before anything changes", async () => {
    expect.hasAssertions();

    startTestWorldSession();
    const emitGrant = vi.fn<() => void>();
    const scope = effectScope();
    scope.run(() => useWorldSave({ emitGrant }));
    await nextTick();

    expect(emitGrant).not.toHaveBeenCalled();

    scope.stop();
  });
});
