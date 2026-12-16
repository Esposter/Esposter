import type { Camera, PerspectiveCamera } from "three";
import type { SceneClock } from "vue-threejs-headless";

import { useFloatingOrigin } from "#src/composables/world/windrise/useFloatingOrigin";
import { ORIGIN_SHIFT_THRESHOLD } from "#src/services/constants";
import { renderFrame } from "#src/services/shared/renderFrame.test";
import { stubSceneFrame } from "#src/services/shared/stubSceneFrame.test";
import { PerspectiveCamera as SceneCamera, Vector3 } from "three";
import { describe, expect, test, vi } from "vitest";

const { camera, onBeforeRender } = vi.hoisted(() => {
  const view: { value?: Camera | undefined } = { value: undefined };
  return { camera: view, onBeforeRender: vi.fn<(callback: () => void) => void>() };
});

vi.mock(import("vue-threejs-headless"), async (importOriginal) => ({
  ...(await importOriginal()),
  useSceneFrame: (callback: (clock: SceneClock) => void) => {
    stubSceneFrame(callback, onBeforeRender, () => camera.value as PerspectiveCamera);
  },
}));

describe(useFloatingOrigin, () => {
  test("the world's group is moved in the same frame the camera is pulled back", () => {
    expect.hasAssertions();

    camera.value = new SceneCamera();
    camera.value.position.x = ORIGIN_SHIFT_THRESHOLD * 2;
    const origin = new Vector3();
    const worldGroup = useFloatingOrigin(origin);
    renderFrame(onBeforeRender);

    expect(origin.x).toBe(ORIGIN_SHIFT_THRESHOLD * 2);
    expect(camera.value.position.x + origin.x).toBe(ORIGIN_SHIFT_THRESHOLD * 2);
    expect(worldGroup.position.x).toBe(-origin.x);
  });
});
