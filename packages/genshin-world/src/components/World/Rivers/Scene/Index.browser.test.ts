import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { Scene } from "three";

import RiverScene from "#src/components/World/Rivers/Scene/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createLightUniforms, createSkyUniforms, createWaterUniforms } from "genshin-engine";
import { Mesh } from "three";
import { assert, describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldRiversScene", () => {
  test("each river ribbon attaches its mesh to the canvas's scene and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so each ribbon's attach can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    const region: LoadedRegion = {
      enemyCamps: [],
      goToPlaces: [],
      id: "region",
      landmarks: [],
      outcropPlaces: [],
      regionPalettes: {},
      residents: [],
      rivers: [
        [
          { level: 0, width: 1, x: 0, z: 0 },
          { level: 0, width: 1, x: 10, z: 0 },
        ],
      ],
      waterfalls: [],
    };
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [
            h(RiverScene, {
              lightUniforms: createLightUniforms(),
              regionDataMap: new Map([[region.id, region]]),
              sceneExportMap: new Map(),
              skyUniforms: createSkyUniforms(),
              waterUniforms: createWaterUniforms(),
            }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const [ribbon] = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(scene.children).toHaveLength(1);
    assert.exists(ribbon);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
