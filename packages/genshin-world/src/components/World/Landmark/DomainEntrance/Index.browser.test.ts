import type { DomainEntranceLandmark } from "#src/services/world/DomainEntranceLandmark";

import DomainEntranceScene from "#src/components/World/Landmark/DomainEntrance/Index.vue";
import { DomainKind } from "#src/models/domains/DomainKind";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms, createToonMaterial } from "genshin-engine";
import { GameTextKey } from "genshin-text";
import { DataTexture, Group } from "three";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldLandmarkDomainEntranceScene", () => {
  test("the entrance's pillar attaches to the canvas's scene with its mesh inside, and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const landmark: DomainEntranceLandmark = {
      areaId: "area",
      arrival: { heightOffset: 0, position: { x: 0, z: 0 }, rotation: 0 },
      domainKind: DomainKind.Trounce,
      entryId: 1,
      heightOffset: 0,
      id: "domain-entrance",
      kind: LandmarkKind.DomainEntrance,
      position: { x: 0, z: 0 },
      rotation: 0,
      titleTextKey: GameTextKey.Traveler,
    };
    const { scene, screen } = await mountScene(
      h(DomainEntranceScene, {
        getGroundHeight: () => 0,
        landmark,
        partMaterial: createToonMaterial({
          color: "#ffffff",
          lightUniforms: createLightUniforms(),
          rampTexture: new DataTexture(),
        }),
      }),
    );
    const groups = scene.children.filter((child): child is Group => child instanceof Group);

    expect(scene.children).toHaveLength(1);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
