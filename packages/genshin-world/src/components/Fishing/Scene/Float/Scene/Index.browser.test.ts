import type { Scene } from "three";

import FloatScene from "#src/components/Fishing/Scene/Float/Scene/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createLightUniforms } from "genshin-engine";
import { DataTexture } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("fishingFloatScene", () => {
  test("the float attaches its mesh to the canvas's scene at the lure and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the float's attach can be counted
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
            h(FloatScene, {
              getGroundHeight: () => 0,
              lightUniforms: createLightUniforms(),
              lure: { x: 0, z: 0 },
              rampTexture: new DataTexture(),
            }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;

    expect(scene.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
