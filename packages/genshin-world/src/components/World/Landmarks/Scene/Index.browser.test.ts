import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { OfferingLandmark } from "#src/models/world/OfferingLandmark";
import type { Scene } from "three";

import WorldLandmarksScene from "#src/components/World/Landmarks/Scene/Index.vue";
import { OfferingKind } from "#src/models/offering/OfferingKind";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { SCENE_FAMILY_KEY } from "#src/services/scene/constants";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createWindriseSurfaces } from "#src/services/windrise/createWindriseSurfaces.fixture";
import { createLandmarkCollider, createLightUniforms, createWindUniforms } from "genshin-engine";
import { BoxGeometry, DataTexture, Group } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldLandmarksScene", () => {
  test("each landmark's group attaches under the landmarks' group with its family marked and its piece inside, and the landmarks detach when they unmount", async () => {
    expect.hasAssertions();

    const family = "offering";
    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the landmarks' attach can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    const offering: OfferingLandmark = {
      id: "offering",
      kind: LandmarkKind.Offering,
      offeringKind: OfferingKind.MemoryCore,
      position: { x: 0, z: 0 },
    };
    const region: LoadedRegion = {
      enemyCamps: [],
      goToPlaces: [],
      id: "region",
      landmarks: [offering],
      outcropPlaces: [],
      regionPalettes: {},
      residents: [],
      rivers: [],
      waterfalls: [],
    };
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [
            h(WorldLandmarksScene, {
              getGroundHeight: () => 0,
              hiddenKinds: [],
              kindFamilyMap: { [LandmarkKind.Offering]: family },
              landmarkCollider: createLandmarkCollider(),
              lightUniforms: createLightUniforms(),
              rampTexture: new DataTexture(),
              regionDataMap: new Map([[region.id, region]]),
              sceneExportMap: new Map(),
              statue: { parts: [] },
              surfaces: createWindriseSurfaces(),
              treeGeometryCache: {
                dispose: () => undefined,
                get: () => ({ branchGeometry: new BoxGeometry(1, 1, 1), leafGeometry: new BoxGeometry(1, 1, 1) }),
              },
              windUniforms: createWindUniforms(),
            }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const groups = scene.children.filter((child): child is Group => child instanceof Group);
    const [landmarksGroup] = groups;

    expect(scene.children).toHaveLength(1);
    expect(landmarksGroup?.children).toHaveLength(1);

    const [entry] = landmarksGroup?.children ?? [];

    expect(entry?.userData[SCENE_FAMILY_KEY]).toBe(family);
    expect(entry?.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
