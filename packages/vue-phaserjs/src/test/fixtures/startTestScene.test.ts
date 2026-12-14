import type { SceneWithPlugins } from "#src/models/scene/SceneWithPlugins";

import { ExternalSceneStore } from "#src/services/ExternalSceneStore";
import { runSceneShutdown } from "#src/services/hooks/runSceneShutdown";
import { createSceneClass } from "#src/services/shared/createSceneClass";
import { testGameState } from "#src/test/fixtures/testGameState.test";
import { Scenes } from "phaser";
import { describe } from "vitest";

// oxlint-disable-next-line import/no-unassigned-import -- runtime: the import registers the game hooks it needs
import "#src/test/fixtures/headlessGame.test";

export const startTestScene = (key: string): SceneWithPlugins => {
  const Scene = createSceneClass(key);
  const testGame = testGameState.game;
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

describe.todo("startTestScene");
