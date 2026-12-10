import RodScene from "#src/components/Fishing/Scene/Rod/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms } from "genshin-engine";
import { DataTexture } from "three";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("fishingRodScene", () => {
  test("the rod attaches its group to the canvas's scene and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(RodScene, {
        getGroundHeight: () => 0,
        lightUniforms: createLightUniforms(),
        lure: { x: 1, z: 0 },
        rampTexture: new DataTexture(),
        target: { x: 0, z: 0 },
      }),
    );

    expect(scene.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
