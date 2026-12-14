import { removeTestScene } from "#src/test/fixtures/removeTestScene.test";
import { startTestScene } from "#src/test/fixtures/startTestScene.test";
import { afterEach, describe } from "vitest";

// The suite's scene key, and a starter that boots the scene under it; the scene is removed after each test
export const setupSceneSuite = () => {
  const sceneKey = "a";

  afterEach(() => {
    removeTestScene(sceneKey);
  });

  return { sceneKey, startScene: () => startTestScene(sceneKey) };
};

describe.todo("setupSceneSuite");
