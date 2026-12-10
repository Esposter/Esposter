import FloatScene from "#src/components/Fishing/Scene/Float/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms } from "genshin-engine";
import { DataTexture } from "three";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("fishingFloatScene", () => {
  test("the float attaches its mesh to the canvas's scene at the lure and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(FloatScene, {
        getGroundHeight: () => 0,
        lightUniforms: createLightUniforms(),
        lure: { x: 0, z: 0 },
        rampTexture: new DataTexture(),
      }),
    );

    expect(scene.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
