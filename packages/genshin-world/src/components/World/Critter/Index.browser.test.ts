import CritterScene from "#src/components/World/Critter/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms } from "genshin-engine";
import { DataTexture, Mesh } from "three";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldCritterScene", () => {
  test("the critters' instanced mesh attaches to the canvas's scene and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(CritterScene, {
        getGroundHeight: () => 0,
        lightUniforms: createLightUniforms(),
        materialSources: [],
        rampTexture: new DataTexture(),
      }),
    );
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
