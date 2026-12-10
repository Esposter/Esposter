import WildlifeScene from "#src/components/World/Wildlife/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms } from "genshin-engine";
import { DataTexture, Mesh } from "three";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldWildlifeScene", () => {
  test("the animals' capsule mesh attaches to the canvas's scene and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(WildlifeScene, {
        getGroundHeight: () => 0,
        isHeld: false,
        lightUniforms: createLightUniforms(),
        rampTexture: new DataTexture(),
        wildlifeList: [],
      }),
    );
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
