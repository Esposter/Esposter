import type { OfferingLandmark } from "#src/models/world/OfferingLandmark";
import type { Scene } from "three";

import OfferingScene from "#src/components/World/Landmark/Offering/Scene/Index.vue";
import { OfferingKind } from "#src/models/offering/OfferingKind";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createLightUniforms, createToonMaterial } from "genshin-engine";
import { DataTexture } from "three";
import { assert, describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldLandmarkOfferingScene", () => {
  test("the offering's group attaches to the canvas's scene with its mesh inside, and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the offering's attach can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    const landmark: OfferingLandmark = {
      id: "offering",
      kind: LandmarkKind.Offering,
      offeringKind: OfferingKind.MemoryCore,
      position: { x: 0, z: 0 },
    };
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [
            h(OfferingScene, {
              getGroundHeight: () => 0,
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
    const [group] = scene.children;

    expect(scene.children).toHaveLength(1);

    assert.exists(group);

    expect(group.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
