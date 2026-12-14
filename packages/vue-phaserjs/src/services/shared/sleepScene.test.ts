import { sleepScene } from "#src/services/shared/sleepScene";
import { getTestGame } from "#src/test/fixtures/getTestGame.test";
import { removeTestScene } from "#src/test/fixtures/removeTestScene.test";
import { startTestScene } from "#src/test/fixtures/startTestScene.test";
import { describe, expect, test } from "vitest";

describe(sleepScene, () => {
  const sceneKey = "a";
  const durationMs = 1;

  // The clock only advances on a game step, which the headless fixture never takes, so the timer here can only be
  // The one the scene's shutdown discards
  test("settles when the scene is stopped mid-wait", async () => {
    expect.hasAssertions();

    const sleep = sleepScene(startTestScene(sceneKey), durationMs);
    getTestGame().scene.stop(sceneKey);

    await expect(sleep).resolves.toBeUndefined();

    removeTestScene(sceneKey);
  });

  test("resolves at once for a scene that has already shut down", async () => {
    expect.hasAssertions();

    const scene = startTestScene(sceneKey);
    getTestGame().scene.stop(sceneKey);

    await expect(sleepScene(scene, durationMs)).resolves.toBeUndefined();

    removeTestScene(sceneKey);
  });
});
