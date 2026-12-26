import type { LoadedRegion } from "#src/models/world/LoadedRegion";

import WaterfallScene from "#src/components/World/Waterfalls/Index.vue";
import { RegionId } from "#src/models/shared/RegionId";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createWaterUniforms } from "genshin-engine";
import { Mesh, Vector3 } from "three";
import { assert, describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldWaterfallsScene", () => {
  test("each waterfall sheet attaches its mesh to the canvas's scene and detaches it when it unmounts", async () => {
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
      rivers: [],
      waterfalls: [{ across: new Vector3(1, 0, 0), drop: 10, lip: new Vector3(0, 20, 0), width: 5 }],
      waters: [],
    };
    const { scene, screen } = await mountScene(
      h(WaterfallScene, {
        regionDataMap: new Map([[region.id, region]]),
        sceneExportMap: new Map(),
        waterUniforms: createWaterUniforms(),
      }),
    );
    const sheet = scene.children.find((child): child is Mesh => child instanceof Mesh);

    expect(scene.children).toHaveLength(1);

    assert.exists(sheet);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
