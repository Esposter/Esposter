import type { SceneKey } from "#src/models/dungeons/keys/SceneKey";
import type { SceneWithPlugins } from "vue-phaserjs";

import { Dungeons } from "#shared/models/dungeons/data/Dungeons";
import { Save } from "#shared/models/dungeons/data/Save";
import { dungeonsLocalSave } from "#src/services/dungeons/dungeonsLocalSave";
import { fadeOutThen } from "#src/services/dungeons/scene/fadeOutThen";
import { usePhaserStore } from "vue-phaserjs";

export const useDungeonsStore = defineStore("dungeons", () => {
  const { $trpc } = useNuxtApp();
  const phaserStore = usePhaserStore();
  const { switchToScene } = phaserStore;

  const dungeons = ref(new Dungeons());
  const { save: saveDungeons, setState: setDungeons } = useSave(dungeons, {
    auth: { save: (dungeonsValue, etag) => $trpc.dungeons.saveDungeons.mutate({ data: dungeonsValue, etag }) },
    unauth: dungeonsLocalSave,
  });

  const save = ref(new Save());
  const saveData = () => {
    dungeons.value.save = save.value;
    saveDungeons();
  };

  const fadeSwitchToScene = (scene: SceneWithPlugins, sceneKey: SceneKey, durationMs?: number) => {
    fadeOutThen(scene, () => switchToScene(sceneKey), durationMs);
  };

  return { dungeons, fadeSwitchToScene, save, saveData, saveDungeons, setDungeons };
});
