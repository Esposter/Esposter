import { Dungeons } from "#shared/models/dungeons/data/Dungeons";
import { Save } from "#shared/models/dungeons/data/Save";
import { fadeSwitchToScene } from "#src/store/dungeons/fadeSwitchToScene.test";
import { saveData } from "#src/store/dungeons/saveData.test";
import { saveDungeons } from "#src/store/dungeons/saveDungeons.test";
import { setDungeons } from "#src/store/dungeons/setDungeons.test";
import { describe } from "vitest";

// The dungeons store with its save and scene switch stubbed, the one double every suite that mocks the store reads.
// It is a Pinia store built with `defineStore`, so it has the real store's shape: refs where the store holds refs.
// Its actions are spies typed against the real store's own members, each in its own file and returned as they are
// Rather than read off the store, since Pinia wraps every action it returns, and a wrapper is not a spy. A suite that
// Asserts on an action imports its spy.

// It takes the active Pinia like the real store, so a suite reads it through `useDungeonsStore()` inside a test or a
// `beforeEach`, after its `setActivePinia(createPinia())`, and each suite's store starts with fresh state
export const useDungeonsStore = defineStore("dungeons", () => {
  const dungeons = ref(new Dungeons());
  const save = ref(new Save());

  return { dungeons, fadeSwitchToScene, save, saveData, saveDungeons, setDungeons };
});

describe.todo("useDungeonsStore");
