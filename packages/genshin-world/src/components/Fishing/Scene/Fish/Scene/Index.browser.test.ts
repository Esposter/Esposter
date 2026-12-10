import type { Scene } from "three";

import FishScene from "#src/components/Fishing/Scene/Fish/Scene/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createLightUniforms } from "genshin-engine";
import { DataTexture } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("fishingFishScene", () => {
  test("the hooked fish attaches its mesh to the canvas's scene and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the fish's attach can be counted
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
            h(FishScene, {
              fish: { position: { x: 0, z: 0 }, shape: { bodyDepth: 0.3, bodyLength: 1, tailSpread: 0.4 } },
              getGroundHeight: () => 0,
              lightUniforms: createLightUniforms(),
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
