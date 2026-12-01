import type { useDungeonsStore as useRealDungeonsStore } from "#src/store/dungeons/index";

import { Dungeons } from "#shared/models/dungeons/data/Dungeons";
import { Save } from "#shared/models/dungeons/data/Save";
import { describe, vi } from "vitest";

type RealDungeonsStore = ReturnType<typeof useRealDungeonsStore>;

// The dungeons store with its save and scene switch stubbed, the one double every suite that mocks the store reads.
// It is a Pinia store built with `defineStore`, so it has the real store's shape: refs where the store holds refs.
// Its actions are spies typed against the real store's own members, held here rather than read off the store, since
// Pinia wraps every action it returns, and a wrapper is not a spy. A suite that asserts on an action imports its spy.
export const fadeSwitchToScene = vi.fn<RealDungeonsStore["fadeSwitchToScene"]>();
export const saveData = vi.fn<RealDungeonsStore["saveData"]>();
export const saveDungeons = vi.fn<RealDungeonsStore["saveDungeons"]>();
export const setDungeons = vi.fn<RealDungeonsStore["setDungeons"]>();

// It takes the active Pinia like the real store, so a suite reads it through `useDungeonsStore()` inside a test or a
// `beforeEach`, after its `setActivePinia(createPinia())`, and each suite's store starts with fresh state
export const useDungeonsStore = defineStore("dungeons", () => {
  const dungeons = ref(new Dungeons());
  const save = ref(new Save());

  return { dungeons, fadeSwitchToScene, save, saveData, saveDungeons, setDungeons };
});

describe.todo("useDungeonsStore");
