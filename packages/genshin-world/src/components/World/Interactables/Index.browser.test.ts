import InteractablesScene from "#src/components/World/Interactables/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms } from "genshin-engine";
import { DataTexture, Mesh, Scene as SightScene } from "three";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldInteractablesScene", () => {
  test("the drops, chests and residents attach their three meshes to the canvas's scene and their stand-ins to the sight's, and detach them when it unmounts", async () => {
    expect.hasAssertions();

    const sightScene = new SightScene();
    const { scene, screen } = await mountScene(
      h(InteractablesScene, {
        getGroundHeight: () => 0,
        interactables: [],
        lightUniforms: createLightUniforms(),
        rampTexture: new DataTexture(),
        sightScene,
      }),
    );
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(3);
    expect(sightScene.children).toHaveLength(3);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
    expect(sightScene.children).toHaveLength(0);
  });
});
