import type { OfferingLandmark } from "#src/models/world/OfferingLandmark";

import OfferingScene from "#src/components/World/Landmark/Offering/Index.vue";
import { OfferingKind } from "#src/models/offering/OfferingKind";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms, createToonMaterial } from "genshin-engine";
import { DataTexture } from "three";
import { assert, describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldLandmarkOfferingScene", () => {
  test("the offering's group attaches to the canvas's scene with its mesh inside, and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const landmark: OfferingLandmark = {
      id: "offering",
      kind: LandmarkKind.Offering,
      offeringKind: OfferingKind.MemoryCore,
      position: { x: 0, z: 0 },
    };
    const { scene, screen } = await mountScene(
      h(OfferingScene, {
        getGroundHeight: () => 0,
        landmark,
        partMaterial: createToonMaterial({
          color: "#ffffff",
          lightUniforms: createLightUniforms(),
          rampTexture: new DataTexture(),
        }),
      }),
    );
    const [group] = scene.children;

    expect(scene.children).toHaveLength(1);

    assert.exists(group);

    expect(group.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
