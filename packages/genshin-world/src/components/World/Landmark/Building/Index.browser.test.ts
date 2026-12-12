import type { BuildingLandmark } from "#src/models/world/BuildingLandmark";

import BuildingScene from "#src/components/World/Landmark/Building/Index.vue";
import { BuildingKit } from "#src/models/world/BuildingKit";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createLightUniforms, createToonMaterial, RoofKind } from "genshin-engine";
import { DataTexture, Group, Mesh } from "three";
import { assert, describe, expect, test, vi } from "vitest";
import { h } from "vue";

describe("worldLandmarkBuildingScene", () => {
  test("the building's group attaches to the canvas's scene with its part inside, the part casts and receives shadows, and its geometry is disposed when it unmounts", async () => {
    expect.hasAssertions();

    const landmark: BuildingLandmark = {
      areaId: "areaId",
      building: {
        kit: BuildingKit.Natlan,
        options: {
          depth: 2,
          platformHeight: 0.2,
          roofHeight: 1,
          roofKind: RoofKind.Flat,
          wallHeight: 2,
          wallThickness: 0.2,
          width: 3,
        },
      },
      heightOffset: 0,
      id: "id",
      kind: LandmarkKind.Building,
      position: { x: 0, z: 0 },
      rotation: 0,
    };
    const { scene, screen } = await mountScene(
      h(BuildingScene, {
        getGroundHeight: () => 0,
        landmark,
        partMaterial: createToonMaterial({
          color: "#ffffff",
          lightUniforms: createLightUniforms(),
          rampTexture: new DataTexture(),
        }),
        regionPalettes: { [BuildingKit.Natlan]: { building: 0xffffff } },
      }),
    );
    const groups = scene.children.filter((child): child is Group => child instanceof Group);

    expect(groups).toHaveLength(1);
    expect(groups[0]?.children).toHaveLength(1);

    const [mesh] = groups[0]?.children ?? [];

    assert.instanceOf(mesh, Mesh);

    const geometryDisposed = vi.spyOn(mesh.geometry, "dispose");

    expect(mesh.castShadow).toBe(true);
    expect(mesh.receiveShadow).toBe(true);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
    expect(geometryDisposed).toHaveBeenCalledExactlyOnceWith();
  });
});
