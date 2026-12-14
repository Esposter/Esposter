import { useCameraStore } from "#src/store/camera";
import { getTestPinia } from "#src/test/fixtures/getTestPinia.test";
import { removeTestScene } from "#src/test/fixtures/removeTestScene.test";
import { startTestScene } from "#src/test/fixtures/startTestScene.test";
import { setActivePinia, storeToRefs } from "pinia";
import { afterEach, describe, expect, test, vi } from "vitest";

describe(useCameraStore, () => {
  const sceneKey = "a";
  const durationMs = 1;

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test.each(["fadeIn", "fadeOut"] as const)("%s sets isFading and forwards to the main camera", (fade) => {
    expect.hasAssertions();

    setActivePinia(getTestPinia());

    const cameraStore = useCameraStore();
    const { isFading } = storeToRefs(cameraStore);
    const scene = startTestScene(sceneKey);
    const fadeSpy = vi.spyOn(scene.cameras.main, fade);

    cameraStore[fade](scene, durationMs);

    expect(isFading.value).toBe(true);
    expect(fadeSpy).toHaveBeenCalledWith(durationMs);

    removeTestScene(sceneKey);
  });
});
