import type { SceneWithPlugins } from "#src/models/scene/SceneWithPlugins";

import { onShutdown } from "#src/hooks/onShutdown";
import { getTestGame } from "#src/test/fixtures/getTestGame.test";
import { removeTestScene } from "#src/test/fixtures/removeTestScene.test";
import { startTestScene } from "#src/test/fixtures/startTestScene.test";
import { describe, expect, test, vi } from "vitest";

describe(onShutdown, () => {
  const sceneKey = "a";

  test("fires listener when the scene is stopped", () => {
    expect.hasAssertions();

    const listener = vi.fn<(scene: SceneWithPlugins) => void>();
    onShutdown(listener, sceneKey);
    startTestScene(sceneKey);

    expect(listener).toHaveBeenCalledTimes(0);

    getTestGame().scene.stop(sceneKey);

    expect(listener).toHaveBeenCalledTimes(1);

    removeTestScene(sceneKey);
  });

  test("stops firing a listener once its remover is called", () => {
    expect.hasAssertions();

    const listener = vi.fn<(scene: SceneWithPlugins) => void>();
    const removeListener = onShutdown(listener, sceneKey);
    removeListener();
    startTestScene(sceneKey);
    getTestGame().scene.stop(sceneKey);

    expect(listener).toHaveBeenCalledTimes(0);

    removeTestScene(sceneKey);
  });
});
