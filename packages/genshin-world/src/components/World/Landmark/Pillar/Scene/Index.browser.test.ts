import type { LandmarkArrival } from "#src/models/world/LandmarkArrival";
import type { Scene } from "three";

import PillarScene from "#src/components/World/Landmark/Pillar/Scene/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createLightUniforms, createToonMaterial } from "genshin-engine";
import { DataTexture } from "three";
import { assert, describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldLandmarkPillarScene", () => {
  test("the pillar's group attaches to the canvas's scene with its mesh inside, and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the pillar's attach can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    const arrival: LandmarkArrival = { heightOffset: 0, position: { x: 0, z: 0 }, rotation: 0 };
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [
            h(PillarScene, {
              arrival,
              color: "#ffffff",
              getGroundHeight: () => 0,
              height: 3,
              partMaterial: createToonMaterial({
                color: "#ffffff",
                lightUniforms: createLightUniforms(),
                rampTexture: new DataTexture(),
              }),
              width: 1,
            }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const [group] = scene.children;

    expect(scene.children).toHaveLength(1);

    assert.exists(group);

    expect(group.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
