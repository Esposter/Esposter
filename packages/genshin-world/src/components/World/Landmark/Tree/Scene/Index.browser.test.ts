import type { TreeLandmark } from "#src/models/world/TreeLandmark";
import type { Scene } from "three";

import TreeScene from "#src/components/World/Landmark/Tree/Scene/Index.vue";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { TreeSpecies } from "#src/models/world/TreeSpecies";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createWindriseSurfaces } from "#src/services/windrise/createWindriseSurfaces.fixture";
import { createLightUniforms, createToonMaterial } from "genshin-engine";
import { BoxGeometry, DataTexture, Group } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldLandmarkTreeScene", () => {
  test("the tree's group attaches to the canvas's scene with its branch and leaf meshes inside, and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the tree's attach can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    const landmark: TreeLandmark = {
      areaId: "area",
      heightOffset: 0,
      id: "tree",
      kind: LandmarkKind.Tree,
      position: { x: 0, z: 0 },
      rotation: 0,
      species: TreeSpecies.GreatOak,
    };
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [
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
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const groups = scene.children.filter((child): child is Group => child instanceof Group);

    expect(scene.children).toHaveLength(1);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.children).toHaveLength(2);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
