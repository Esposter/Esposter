import { onNextTick } from "#src/hooks/onNextTick";
import { removeTestScene } from "#src/test/fixtures/removeTestScene.test";
import { startTestScene } from "#src/test/fixtures/startTestScene.test";
import { stepScene } from "#src/test/fixtures/stepScene.test";
import { describe, expect, test, vi } from "vitest";

describe(onNextTick, () => {
  const sceneKey = "a";

  test("fires once on the next step then clears", () => {
    expect.hasAssertions();

    const scene = startTestScene(sceneKey);

    const listener = vi.fn<() => void>();
    onNextTick(listener, sceneKey);
    stepScene(scene, 1);

    expect(listener).toHaveBeenCalledTimes(1);

    stepScene(scene, 1);

    expect(listener).toHaveBeenCalledTimes(1);

    removeTestScene(sceneKey);
  });
});
