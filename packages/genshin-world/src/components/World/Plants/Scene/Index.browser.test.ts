import type { Scene } from "three";

import PlantsScene from "#src/components/World/Plants/Scene/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createWindriseSurfaces } from "#src/services/windrise/createWindriseSurfaces.fixture";
import { createLightUniforms } from "genshin-engine";
import { BoxGeometry, DataTexture, Group, Vector3 } from "three";
import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldPlantsScene", () => {
  test("the plants' group attaches to the canvas's scene and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the plants' attach can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [
            h(PlantsScene, {
              getGroundHeight: () => 0,
              lightUniforms: createLightUniforms(),
              origin: new Vector3(),
              plants: [],
              rampTexture: new DataTexture(),
              surfaces: createWindriseSurfaces(),
              treeGeometryCache: {
                dispose: vi.fn<() => void>(),
                get: () => ({ branchGeometry: new BoxGeometry(1, 1, 1), leafGeometry: new BoxGeometry(1, 1, 1) }),
              },
            }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const groups = scene.children.filter((child): child is Group => child instanceof Group);

    expect(groups).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
