import type { PlaneGeometry } from "three";

import WaterScene from "#src/components/World/Water/Index.vue";
import { WATER_SURFACE_SIZE } from "#src/services/constants";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createFogUniforms, createLightUniforms, createSkyUniforms, createWaterUniforms } from "genshin-engine";
import { Mesh, Vector3 } from "three";
import { assert, describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldWaterScene", () => {
  test("the water piece attaches its surface to the canvas's scene and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(WaterScene, {
        fogUniforms: createFogUniforms(),
        lightUniforms: createLightUniforms(),
        origin: new Vector3(),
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
});
