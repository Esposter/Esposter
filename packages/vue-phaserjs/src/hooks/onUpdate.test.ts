import { onUpdate } from "#src/hooks/onUpdate";
import { removeTestScene, startTestScene, stepScene } from "#src/test/fixtures/headlessGame.test";
import { describe, expect, test, vi } from "vitest";

describe(onUpdate, () => {
  const sceneKey = "a";

  test("fires listener on each step", () => {
    expect.hasAssertions();

    const scene = startTestScene(sceneKey);
    const listener = vi.fn<() => void>();
    onUpdate(listener, sceneKey);

    stepScene(scene, 2);

    expect(listener).toHaveBeenCalledTimes(2);

    removeTestScene(sceneKey);
  });
});
