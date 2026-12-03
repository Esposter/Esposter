// @vitest-environment nuxt
/* oxlint-disable vitest/prefer-import-in-mock -- runtime: a partial fake: the typed module holds constants this test
   never reads */
import { DebugChannel } from "#src/models/debug/DebugChannel";
import { LocalStorageKey } from "#src/services/shared/LocalStorageKey";
import { useDebugStore } from "#src/store/debug";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, test, vi } from "vitest";

const environment = vi.hoisted(() => ({ isNuxtDevelopment: true }));

vi.mock("#shared/util/environment/constants", async (importOriginal) => ({
  ...(await importOriginal<typeof import("#shared/util/environment/constants")>()),
  get IS_NUXT_DEVELOPMENT() {
    return environment.isNuxtDevelopment;
  },
}));

const getStoredChannels = () => useLocalStorage<string[]>(LocalStorageKey.DebugChannels, []);

describe(useDebugStore, () => {
  beforeEach(async () => {
    getStoredChannels().value = [];
    await nextTick();
    setActivePinia(createPinia());
    environment.isNuxtDevelopment = true;
  });

  test("a channel switched on is answered and kept for the next load", async () => {
    expect.hasAssertions();

    const debugStore = useDebugStore();
    const { setChannels } = debugStore;
    const { enabledChannels } = storeToRefs(debugStore);

    expect(enabledChannels.value).toStrictEqual([]);

    setChannels([DebugChannel.CollisionLayer]);
    await nextTick();

    expect(enabledChannels.value).toStrictEqual([DebugChannel.CollisionLayer]);
    expect(getStoredChannels().value).toStrictEqual([DebugChannel.CollisionLayer]);
  });

  test("a stored channel does not light a build that is not in development", async () => {
    expect.hasAssertions();

    getStoredChannels().value = [DebugChannel.CollisionLayer];
    await nextTick();
    environment.isNuxtDevelopment = false;
    const debugStore = useDebugStore();
    const { setChannels } = debugStore;
    const { enabledChannels } = storeToRefs(debugStore);
    setChannels([DebugChannel.EncounterLayer]);
    await nextTick();

    expect(enabledChannels.value).toStrictEqual([]);
    expect(getStoredChannels().value).toStrictEqual([DebugChannel.CollisionLayer]);
  });

  test("a stored name the set no longer declares is dropped", async () => {
    expect.hasAssertions();

    getStoredChannels().value = ["Removed", DebugChannel.EncounterLayer];
    await nextTick();
    const debugStore = useDebugStore();
    const { enabledChannels } = storeToRefs(debugStore);

    expect(enabledChannels.value).toStrictEqual([DebugChannel.EncounterLayer]);
  });
});
