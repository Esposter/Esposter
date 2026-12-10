import type { StatueLandmark } from "#src/models/world/StatueLandmark";
import type { Scene } from "three";

import StatueScene from "#src/components/World/Landmark/Statue/Scene/Index.vue";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createWindriseSurfaces } from "#src/services/windrise/createWindriseSurfaces.fixture";
import { createLightUniforms, createToonMaterial } from "genshin-engine";
import { DataTexture } from "three";
import { assert, describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldLandmarkStatueScene", () => {
  test("the statue's group attaches to the canvas's scene at its place and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the statue's attach can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    const landmark: StatueLandmark = {
      areaId: "area",
      heightOffset: 1,
      id: "statue",
      kind: LandmarkKind.StatueOfTheSeven,
      position: { x: 0, z: 0 },
      rotation: 0,
    };
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [
            h(StatueScene, {
              getGroundHeight: () => 0,
              landmark,
              partMaterial: createToonMaterial({
                color: "#ffffff",
                lightUniforms: createLightUniforms(),
                rampTexture: new DataTexture(),
              }),
              statue: { parts: [] },
              surfaces: createWindriseSurfaces(),
            }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const [group] = scene.children;

    expect(scene.children).toHaveLength(1);

    assert.exists(group);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
