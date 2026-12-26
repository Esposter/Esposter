import type { LoadedRegion } from "#src/models/world/LoadedRegion";

import RiverScene from "#src/components/World/Rivers/Index.vue";
import { RegionId } from "#src/models/shared/RegionId";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms, createSkyUniforms, createWaterUniforms } from "genshin-engine";
import { Mesh } from "three";
import { assert, describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldRiversScene", () => {
  test("each river ribbon attaches its mesh to the canvas's scene and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const region: LoadedRegion = {
      enemyCamps: [],
      goToPlaces: [],
      id: RegionId.Mondstadt,
      landmarkModelMap: new Map(),
      landmarks: [],
      outcropPlaces: [],
      regionPalettes: {},
      residents: [],
      rivers: [
        [
          { level: 0, width: 1, x: 0, z: 0 },
          { level: 0, width: 1, x: 1, z: 0 },
        ],
      ],
      waterfalls: [],
      waters: [],
    };
    const { scene, screen } = await mountScene(
      h(RiverScene, {
        lightUniforms: createLightUniforms(),
        regionDataMap: new Map([[region.id, region]]),
        sceneExportMap: new Map(),
        skyUniforms: createSkyUniforms(),
        waterUniforms: createWaterUniforms(),
      }),
    );
    const ribbon = scene.children.find((child): child is Mesh => child instanceof Mesh);

    expect(scene.children).toHaveLength(1);

    assert.exists(ribbon);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
