import type { InputState } from "genshin-engine";
import type { SceneContext } from "vue-threejs-headless";

import FreeCameraScene from "#src/components/World/FreeCamera/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { MILLISECONDS_PER_SECOND } from "@esposter/shared";
import { Vector3 } from "three";
import { afterEach, assert, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, ScenePerspectiveCamera, SceneRenderMode, useSceneContext } from "vue-threejs-headless";

// The clock reads this time, so the test sets how long each draw's frame runs: the first frame is read at zero
const mountScene = async (isHeld: boolean) => {
  let now = 0;
  vi.spyOn(performance, "now").mockImplementation(() => now);
  const { promise: isReady, resolve: resolveReady } = Promise.withResolvers<void>();
  const { promise: contextReady, resolve: resolveContext } = Promise.withResolvers<SceneContext>();
  const inputState: InputState = {
    heldActions: new Set(),
    lookPitch: 0,
    lookYaw: 0,
    menuDown: 0,
    menuRight: 0,
    menuTabSteps: 0,
    moveForward: 1,
    moveRight: 0,
    moveUp: 0,
    pressedActions: new Set(),
    zoomSteps: 0,
  };
  // Reads the canvas's context once its pieces have set up, so the test can draw a frame and read the camera
  const probe = defineComponent({
    setup() {
      resolveContext(useSceneContext());
      return () => null;
    },
  });
  await render(
    defineComponent({
      setup: () => () =>
        h(
          SceneCanvas,
          {
            createRenderer: createSceneRenderer,
            onReady: () => {
              resolveReady();
            },
            renderMode: SceneRenderMode.Manual,
            // The headless canvas fills its parent only when told to, and a canvas with no area draws no frame
            style: { height: "100%", width: "100%" },
          },
          () => [
            h(ScenePerspectiveCamera),
            h(FreeCameraScene, {
              getGroundHeight: () => 0,
              inputState,
              isHeld,
              origin: new Vector3(),
              waterLevel: -100,
            }),
            h(probe),
          ],
        ),
    }),
  );
  const context = await contextReady;
  await isReady;
  const camera = context.camera.value;
  assert.exists(camera);
  const start = camera.position.clone();
  // Two sixtieths of a second: the fixed step runs twice, so the camera flies two steps' distance
  now = (2 * MILLISECONDS_PER_SECOND) / 60;
  context.advance();

  return { camera, start };
};

describe("worldFreeCameraScene", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("the free camera piece flies the canvas's camera along the input on each frame", async () => {
    expect.hasAssertions();

    const { camera, start } = await mountScene(false);

    expect(camera.position.z).toBeLessThan(start.z);
  });

  test("the free camera piece holds the canvas's camera where it stands while a screen holds the world", async () => {
    expect.hasAssertions();

    const { camera, start } = await mountScene(true);

    expect(camera.position.toArray()).toStrictEqual(start.toArray());
  });
});
