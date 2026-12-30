import RiverScene from "#src/components/World/Rivers/Index.vue";
import { createLoadedRegion } from "#src/composables/createLoadedRegion.test";
import { RegionId } from "#src/models/shared/RegionId";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms, createSkyUniforms, createWaterUniforms } from "genshin-engine";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldRiversScene", () => {
  test("each river ribbon attaches its mesh to the canvas's scene and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const region = {
      ...createLoadedRegion(RegionId.Mondstadt),
      rivers: [
        [
          { level: 0, width: 1, x: 0, z: 0 },
          { level: 0, width: 1, x: 1, z: 0 },
        ],
      ],
    };
    const { scene, screen } = await mountScene(
      h(RiverScene, {
        isWorldReady: true,
        lightUniforms: createLightUniforms(),
        regionDataMap: new Map([[region.id, region]]),
        sceneExportMap: new Map(),
        skyUniforms: createSkyUniforms(),
        waterUniforms: createWaterUniforms(),
      }),
    );

    expect(scene.children.filter(({ visible }) => visible)).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
