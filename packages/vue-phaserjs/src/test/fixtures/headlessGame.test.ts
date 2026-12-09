import type { SceneWithPlugins } from "#src/models/scene/SceneWithPlugins";

import { Lifecycle } from "#src/models/lifecycle/Lifecycle";
import { ExternalSceneStore } from "#src/services/ExternalSceneStore";
import { runLifecycleListeners } from "#src/services/hooks/runLifecycleListeners";
import { runSceneShutdown } from "#src/services/hooks/runSceneShutdown";
import { createSceneClass } from "#src/services/shared/createSceneClass";
import { usePhaserStore } from "#src/store/index";
import { NotInitializedError } from "@esposter/shared";
import { Core, Game, HEADLESS, Scenes } from "phaser";
import { createPinia, setActivePinia, storeToRefs } from "pinia";
import { afterAll, beforeAll, describe } from "vitest";
import { createApp } from "vue";

let testPinia: ReturnType<typeof createPinia>;
export const getTestPinia = (): ReturnType<typeof createPinia> => testPinia;
let testGame: Game;
export const getTestGame = (): Game => testGame;

export const startTestScene = (key: string): SceneWithPlugins => {
  const Scene = createSceneClass(key);
  // Add without autoStart so READY/SHUTDOWN listeners are in place before the scene boots.
  testGame.scene.add(key, Scene, false);
  const scene = testGame.scene.getScene(key);
  const readyListener = () => {
    ExternalSceneStore.sceneReadyMap.set(key, true);
  };
  const shutdownListener = () => {
    runSceneShutdown(scene);
  };
  scene.events.on(Scenes.Events.READY, readyListener);
  scene.events.on(Scenes.Events.SHUTDOWN, shutdownListener);
  testGame.scene.start(key);
  return scene;
};
// Advances the scene by firing its onUpdate and onNextTick listeners directly: the HEADLESS renderer is null, so
// Game.step() would fall over in renderer.preRender()
export const stepScene = (scene: SceneWithPlugins, steps = 1): void => {
  for (let step = 0; step < steps; step++) {
    runLifecycleListeners(scene, Lifecycle.Update, false);
    runLifecycleListeners(scene, Lifecycle.NextTick);
  }
};

export const removeTestScene = (key: string): void => {
  if (testGame.scene.getScene(key)) testGame.scene.remove(key);
  for (const listenersMap of ExternalSceneStore.lifecycleListenersMap.values()) listenersMap.delete(key);
  ExternalSceneStore.sceneReadyMap.delete(key);
};

beforeAll(async () => {
  const app = createApp({});
  testPinia = createPinia();
  app.use(testPinia);
  setActivePinia(testPinia);
  testGame = new Game({ audio: { noAudio: true }, scene: [], type: HEADLESS });
  if (!testGame.isBooted) throw new NotInitializedError(Game.name);
  // Boot is synchronous, but the base textures load after the constructor, as in a browser, so the scene manager's
  // First boot and the loop's start follow READY: wait for it before the loop is stopped below
  await new Promise((resolve) => {
    testGame.events.once(Core.Events.READY, resolve);
  });
  // Stop the automatic Request Animation Frame (RAF) loop — the browser API that drives
  // Phaser's game loop — so it never fires testGame.step() unexpectedly during tests.
  testGame.loop.sleep();

  const phaserStore = usePhaserStore();
  const { game } = storeToRefs(phaserStore);
  game.value = testGame;
});

afterAll(() => {
  testGame.destroy(true);
});

describe.todo("headlessGame");
