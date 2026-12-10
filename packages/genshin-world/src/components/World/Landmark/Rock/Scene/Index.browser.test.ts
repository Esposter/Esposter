import type { RockLandmark } from "#src/models/world/RockLandmark";
import type { Scene } from "three";

import RockScene from "#src/components/World/Landmark/Rock/Scene/Index.vue";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createLightUniforms, createToonMaterial } from "genshin-engine";
import { BoxGeometry, DataTexture, Mesh } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldLandmarkRockScene", () => {
  test("the rock's mesh attaches to the canvas's scene and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the rock's attach can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    const landmark: RockLandmark = {
      boxes: [],
      hull: "hull",
      id: "rock",
      kind: LandmarkKind.Rock,
      place: [0, 0, 0],
      scale: [1, 1, 1],
      turn: [0, 0, 0, 1],
    };
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [
            h(RockScene, {
              geometry: new BoxGeometry(1, 1, 1),
              landmark,
              partMaterial: createToonMaterial({
                color: "#ffffff",
                lightUniforms: createLightUniforms(),
                rampTexture: new DataTexture(),
              }),
            }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
