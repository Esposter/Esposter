import type { BuildingLandmark } from "#src/models/world/BuildingLandmark";
import type { Scene } from "three";

import BuildingScene from "#src/components/World/Landmark/Building/Scene/Index.vue";
import { BuildingKit } from "#src/models/world/BuildingKit";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createLightUniforms, createToonMaterial, RoofKind } from "genshin-engine";
import { DataTexture, Group } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldLandmarkBuildingScene", () => {
  test("the building's group attaches to the canvas's scene with its part inside, and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the building's attach can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    const landmark: BuildingLandmark = {
      areaId: "area",
      building: {
        kit: BuildingKit.Natlan,
        options: {
          depth: 2,
          platformHeight: 0.2,
          roofHeight: 1,
          roofKind: RoofKind.Flat,
          wallHeight: 2,
          wallThickness: 0.2,
          width: 3,
        },
      },
      heightOffset: 0,
      id: "building",
      kind: LandmarkKind.Building,
      position: { x: 0, z: 0 },
      rotation: 0,
    };
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [
            h(BuildingScene, {
              getGroundHeight: () => 0,
              landmark,
              partMaterial: createToonMaterial({
                color: "#ffffff",
                lightUniforms: createLightUniforms(),
                rampTexture: new DataTexture(),
              }),
              regionPalettes: { [BuildingKit.Natlan]: { building: 0xffffff } },
            }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const groups = scene.children.filter((child): child is Group => child instanceof Group);

    expect(groups).toHaveLength(1);
    expect(groups[0]?.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
