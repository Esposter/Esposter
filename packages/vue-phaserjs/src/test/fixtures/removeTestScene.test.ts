import { ExternalSceneStore } from "#src/services/ExternalSceneStore";
import { testGameState } from "#src/test/fixtures/testGameState.test";
import { describe } from "vitest";

// oxlint-disable-next-line import/no-unassigned-import -- runtime: the import registers the game hooks it needs
import "#src/test/fixtures/headlessGame.test";

export const removeTestScene = (key: string): void => {
  const testGame = testGameState.game;
  if (testGame.scene.getScene(key)) testGame.scene.remove(key);
  for (const listenersMap of ExternalSceneStore.lifecycleListenersMap.values()) listenersMap.delete(key);
  ExternalSceneStore.sceneReadyMap.delete(key);
};

describe.todo("removeTestScene");
