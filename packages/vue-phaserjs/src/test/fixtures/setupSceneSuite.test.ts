import { removeTestScene, startTestScene } from "#src/test/fixtures/headlessGame.test";
import { afterEach, describe } from "vitest";

// The suite's scene key, and a starter that boots the scene under it; the scene is removed after each test
export const setupSceneSuite = () => {
  const sceneKey = "sceneKey";

  afterEach(() => {
    removeTestScene(sceneKey);
  });

  return { sceneKey, startScene: () => startTestScene(sceneKey) };
};

describe.todo("setupSceneSuite");
