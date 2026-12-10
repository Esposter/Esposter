import PointRingScene from "#src/components/Fishing/Scene/PointRing/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms } from "genshin-engine";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("fishingPointRingScene", () => {
  test("the fishing points' rings attach their instanced mesh to the canvas's scene and detach it when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(PointRingScene, { getGroundHeight: () => 0, lightUniforms: createLightUniforms(), points: [] }),
    );

    expect(scene.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
