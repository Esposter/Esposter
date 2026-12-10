import type { Scene } from "three";

import WaterScene from "#src/components/World/Water/Scene/Index.vue";
import { WATER_SURFACE_SIZE } from "#src/services/constants";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createFogUniforms, createLightUniforms, createSkyUniforms, createWaterUniforms } from "genshin-engine";
import { Mesh, PlaneGeometry, Vector3 } from "three";
import { assert, describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldWaterScene", () => {
  test("the water piece attaches its surface to the canvas's scene and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the piece's attach can be counted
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
            h(WaterScene, {
              fogUniforms: createFogUniforms(),
              lightUniforms: createLightUniforms(),
              origin: new Vector3(),
              skyUniforms: createSkyUniforms(),
              waterUniforms: createWaterUniforms(),
            }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const surfaces = scene.children.filter((child): child is Mesh<PlaneGeometry> => child instanceof Mesh);
    const [surface] = surfaces;

    expect(scene.children).toHaveLength(1);
    assert.exists(surface);
    expect(surface.geometry.parameters.width).toBe(WATER_SURFACE_SIZE);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
