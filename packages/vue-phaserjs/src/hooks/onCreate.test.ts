import type { SceneWithPlugins } from "#src/models/scene/SceneWithPlugins";

import { onCreate } from "#src/hooks/onCreate";
import { removeTestScene } from "#src/test/fixtures/removeTestScene.test";
import { startTestScene } from "#src/test/fixtures/startTestScene.test";
import { describe, expect, test, vi } from "vitest";

describe(onCreate, () => {
  const sceneKey = "a";
  const otherSceneKey = "b";

  test("fires listener exactly once during create", () => {
    expect.hasAssertions();

    const listener = vi.fn<(scene: SceneWithPlugins) => void>();
    onCreate(listener, sceneKey);
    startTestScene(sceneKey);

    expect(listener).toHaveBeenCalledTimes(1);

    removeTestScene(sceneKey);
  });

  test("a scene's listener does not fire when another scene starts", () => {
    expect.hasAssertions();

    const listener = vi.fn<(scene: SceneWithPlugins) => void>();
    const otherListener = vi.fn<(scene: SceneWithPlugins) => void>();
    onCreate(listener, sceneKey);
    onCreate(otherListener, otherSceneKey);

    startTestScene(sceneKey);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(otherListener).toHaveBeenCalledTimes(0);

    startTestScene(otherSceneKey);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(otherListener).toHaveBeenCalledTimes(1);

    removeTestScene(sceneKey);
    removeTestScene(otherSceneKey);
  });
});
