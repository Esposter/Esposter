import FishScene from "#src/components/Fishing/Scene/Fish/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms } from "genshin-engine";
import { DataTexture } from "three";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("fishingFishScene", () => {
  test("the hooked fish attaches its mesh to the canvas's scene and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(FishScene, {
        fish: { position: { x: 0, z: 0 }, shape: { bodyDepth: 0.3, bodyLength: 1, tailSpread: 0.4 } },
        getGroundHeight: () => 0,
        lightUniforms: createLightUniforms(),
        rampTexture: new DataTexture(),
      }),
    );

    expect(scene.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
