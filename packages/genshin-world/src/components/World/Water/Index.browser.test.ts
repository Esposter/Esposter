import WaterScene from "#src/components/World/Water/Index.vue";
import { createLoadedRegion } from "#src/composables/createLoadedRegion.test";
import { RegionId } from "#src/models/shared/RegionId";
import { WATER_SURFACE_SIZE } from "#src/services/constants";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createFogUniforms, createLightUniforms, createSkyUniforms, createWaterUniforms } from "genshin-engine";
import { Box3, Mesh, PlaneGeometry, Vector3 } from "three";
import { assert, describe, expect, test } from "vitest";
import { h } from "vue";
import { ScenePerspectiveCamera } from "vue-threejs-headless";

describe("worldWaterScene", () => {
  test("the water piece attaches its surface to the canvas's scene and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(WaterScene, {
        fogUniforms: createFogUniforms(),
        getWaterLevel: () => 0,
        lightUniforms: createLightUniforms(),
        origin: new Vector3(),
        regionDataMap: new Map(),
        seaLevel: 0,
        skyUniforms: createSkyUniforms(),
        waterUniforms: createWaterUniforms(),
      }),
    );
    const surface = scene.children.find((child): child is Mesh<PlaneGeometry> => child instanceof Mesh);

    expect(scene.children).toHaveLength(1);

    assert.exists(surface);

    expect(surface.geometry.parameters.width).toBe(WATER_SURFACE_SIZE);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });

  test("a region's own waters are drawn in the sea's place while the camera is over the region", async () => {
    expect.hasAssertions();

    const level = 2;
    const outline = [
      { x: -1, z: -1 },
      { x: 1, z: -1 },
      { x: 1, z: 1 },
      { x: -1, z: 1 },
    ];
    // The level is read on each frame, once the frame has settled which water is drawn
    const { promise: firstFrame, resolve } = Promise.withResolvers<void>();
    const { scene, screen } = await mountScene(
      h(ScenePerspectiveCamera),
      h(WaterScene, {
        fogUniforms: createFogUniforms(),
        getWaterLevel: () => {
          resolve();
          return level;
        },
        lightUniforms: createLightUniforms(),
        origin: new Vector3(),
        regionDataMap: new Map([
          [RegionId.Mondstadt, { ...createLoadedRegion(RegionId.Mondstadt), waters: [{ level, outline }] }],
        ]),
        seaLevel: 0,
        skyUniforms: createSkyUniforms(),
        waterUniforms: createWaterUniforms(),
      }),
    );
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);
    const sea = meshes.find(({ geometry }) => geometry instanceof PlaneGeometry);
    const ownWater = meshes.find((mesh) => mesh !== sea);
    assert.exists(sea);
    assert.exists(ownWater);
    await firstFrame;

    expect(sea.visible).toBe(false);
    expect(ownWater.visible).toBe(true);
    expect(new Box3().setFromObject(ownWater).min.y).toBe(level);

    await screen.unmount();
  });
});
