import FrostbearingTreeScene from "#src/components/World/FrostbearingTree/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms } from "genshin-engine";
import { DataTexture, Mesh } from "three";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldFrostbearingTreeScene", () => {
  test("the frostbearing trees' instanced mesh attaches to the canvas's scene and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(FrostbearingTreeScene, {
        getGroundHeight: () => 0,
        lightUniforms: createLightUniforms(),
        places: [{ id: "tree", position: { x: 0, z: 0 } }],
        rampTexture: new DataTexture(),
      }),
    );
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
