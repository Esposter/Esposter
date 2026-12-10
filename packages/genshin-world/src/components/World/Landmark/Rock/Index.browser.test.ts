import type { RockLandmark } from "#src/models/world/RockLandmark";

import RockScene from "#src/components/World/Landmark/Rock/Index.vue";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms, createToonMaterial } from "genshin-engine";
import { BoxGeometry, DataTexture, Mesh } from "three";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldLandmarkRockScene", () => {
  test("the rock's mesh attaches to the canvas's scene and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const landmark: RockLandmark = {
      boxes: [],
      hull: "hull",
      id: "rock",
      kind: LandmarkKind.Rock,
      place: [0, 0, 0],
      scale: [1, 1, 1],
      turn: [0, 0, 0, 1],
    };
    const { scene, screen } = await mountScene(
      h(RockScene, {
        geometry: new BoxGeometry(1, 1, 1),
        landmark,
        partMaterial: createToonMaterial({
          color: "#ffffff",
          lightUniforms: createLightUniforms(),
          rampTexture: new DataTexture(),
        }),
      }),
    );
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
