import type { StatueLandmark } from "#src/models/world/StatueLandmark";

import StatueScene from "#src/components/World/Landmark/Statue/Index.vue";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createWindriseStatue } from "#src/services/windrise/createWindriseStatue.fixture";
import { createWindriseSurfaces } from "#src/services/windrise/createWindriseSurfaces.fixture";
import { createLightUniforms, createToonMaterial } from "genshin-engine";
import { DataTexture, Group, Mesh } from "three";
import { assert, describe, expect, test, vi } from "vitest";
import { h } from "vue";

describe("worldLandmarkStatueScene", () => {
  test("the statue's group attaches to the canvas's scene at its place and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const landmark: StatueLandmark = {
      areaId: "areaId",
      heightOffset: 1,
      id: "id",
      kind: LandmarkKind.StatueOfTheSeven,
      position: { x: 0, z: 0 },
      rotation: 0,
    };
    const { scene, screen } = await mountScene(
      h(StatueScene, {
        getGroundHeight: () => 0,
        landmark,
        partMaterial: createToonMaterial({
          color: "#ffffff",
          lightUniforms: createLightUniforms(),
          rampTexture: new DataTexture(),
        }),
        statue: { parts: [] },
        surfaces: createWindriseSurfaces(),
      }),
    );
    const [group] = scene.children;

    expect(scene.children).toHaveLength(1);

    assert.exists(group);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });

  test("the statue's parts attach to the group with each part inside, the parts cast and receive shadows, and each part's geometry is disposed exactly once when it unmounts", async () => {
    expect.hasAssertions();

    const landmark: StatueLandmark = {
      areaId: "areaId",
      heightOffset: 1,
      id: "id",
      kind: LandmarkKind.StatueOfTheSeven,
      position: { x: 0, z: 0 },
      rotation: 0,
    };
    const [shaft] = createWindriseStatue().parts;

    assert.exists(shaft);

    const { scene, screen } = await mountScene(
      h(StatueScene, {
        getGroundHeight: () => 0,
        landmark,
        partMaterial: createToonMaterial({
          color: "#ffffff",
          lightUniforms: createLightUniforms(),
          rampTexture: new DataTexture(),
        }),
        statue: { parts: [shaft, { ...shaft, part: "Head" }] },
        surfaces: createWindriseSurfaces(),
      }),
    );
    const groups = scene.children.filter((child): child is Group => child instanceof Group);

    expect(groups).toHaveLength(1);
    expect(groups[0]?.children).toHaveLength(2);

    const meshes = (groups[0]?.children ?? []).filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(2);

    const geometryDisposals = meshes.map(({ geometry }) => vi.spyOn(geometry, "dispose"));

    expect(meshes.map(({ castShadow }) => castShadow)).toStrictEqual([true, true]);
    expect(meshes.map(({ receiveShadow }) => receiveShadow)).toStrictEqual([true, true]);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);

    for (const geometryDisposal of geometryDisposals) expect(geometryDisposal).toHaveBeenCalledExactlyOnceWith();
  });
});
