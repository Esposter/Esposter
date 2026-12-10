import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { Scene } from "three";

import WaterfallScene from "#src/components/World/Waterfalls/Scene/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createWaterUniforms } from "genshin-engine";
import { Mesh, Vector3 } from "three";
import { assert, describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldWaterfallsScene", () => {
  test("each waterfall sheet attaches its mesh to the canvas's scene and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so each sheet's attach can be counted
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
      rivers: [],
      waterfalls: [{ across: new Vector3(1, 0, 0), drop: 10, lip: new Vector3(0, 20, 0), width: 5 }],
    };
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [
            h(WaterfallScene, {
              regionDataMap: new Map([[region.id, region]]),
              sceneExportMap: new Map(),
              waterUniforms: createWaterUniforms(),
            }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const [sheet] = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(scene.children).toHaveLength(1);
    assert.exists(sheet);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
