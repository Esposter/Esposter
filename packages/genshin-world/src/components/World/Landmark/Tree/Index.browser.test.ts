import type { TreeLandmark } from "#src/models/world/TreeLandmark";

import TreeScene from "#src/components/World/Landmark/Tree/Index.vue";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { TreeSpecies } from "#src/models/world/TreeSpecies";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createWindriseSurfaces } from "#src/services/windrise/createWindriseSurfaces.fixture";
import { createLightUniforms, createToonMaterial } from "genshin-engine";
import { BoxGeometry, DataTexture, Group } from "three";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldLandmarkTreeScene", () => {
  test("the tree's group attaches to the canvas's scene with its branch and leaf meshes inside, and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const landmark: TreeLandmark = {
      areaId: "areaId",
      heightOffset: 0,
      id: "id",
      kind: LandmarkKind.Tree,
      position: { x: 0, z: 0 },
      rotation: 0,
      species: TreeSpecies.GreatOak,
    };
    const { scene, screen } = await mountScene(
      h(TreeScene, {
        barkMaterial: createToonMaterial({
          color: "#ffffff",
          lightUniforms: createLightUniforms(),
          rampTexture: new DataTexture(),
        }),
        getGroundHeight: () => 0,
        landmark,
        leafMaterial: createToonMaterial({
          color: "#ffffff",
          lightUniforms: createLightUniforms(),
          rampTexture: new DataTexture(),
        }),
        lightUniforms: createLightUniforms(),
        rampTexture: new DataTexture(),
        surfaces: createWindriseSurfaces(),
        treeGeometry: { branchGeometry: new BoxGeometry(1, 1, 1), leafGeometry: new BoxGeometry(1, 1, 1) },
        treeSpeciesImpostorMap: new Map(),
      }),
    );
    const groups = scene.children.filter((child): child is Group => child instanceof Group);

    expect(scene.children).toHaveLength(1);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.children).toHaveLength(2);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
