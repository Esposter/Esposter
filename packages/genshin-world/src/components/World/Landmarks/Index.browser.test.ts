import type { OfferingLandmark } from "#src/models/world/OfferingLandmark";

import WorldLandmarksScene from "#src/components/World/Landmarks/Index.vue";
import { createLoadedRegion } from "#src/composables/createLoadedRegion.test";
import { OfferingKind } from "#src/models/offering/OfferingKind";
import { RegionId } from "#src/models/shared/RegionId";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { SCENE_FAMILY_KEY } from "#src/services/scene/constants";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createWindriseSurfaces } from "#src/services/windrise/createWindriseSurfaces.fixture";
import { createWholeArrivalQueue } from "#src/services/world/createWholeArrivalQueue.test";
import { createLandmarkCollider, createLightUniforms, createWindUniforms } from "genshin-engine";
import { BoxGeometry, DataTexture, Group, Vector3 } from "three";
import { describe, expect, test } from "vitest";
import { defineComponent, h, nextTick, shallowRef } from "vue";

describe("worldLandmarksScene", () => {
  const offering: OfferingLandmark = {
    id: "id",
    kind: LandmarkKind.Offering,
    offeringKind: OfferingKind.MemoryCore,
    position: { x: 0, z: 0 },
  };
  const offeringRegion = { ...createLoadedRegion(RegionId.Mondstadt), landmarks: [offering] };
  const treeGeometryCache = {
    dispose: () => undefined,
    get: () => ({ branchGeometry: new BoxGeometry(1, 1, 1), leafGeometry: new BoxGeometry(1, 1, 1) }),
  };

  test("each landmark's group attaches under the landmarks' group with its family marked and its piece inside, and the landmarks detach when they unmount", async () => {
    expect.hasAssertions();

    const family = " ";
    const { scene, screen } = await mountScene(
      h(WorldLandmarksScene, {
        arrivalQueue: createWholeArrivalQueue(),
        getGroundHeight: () => 0,
        hiddenKinds: [],
        isWorldReady: true,
        kindFamilyMap: { [LandmarkKind.Offering]: family },
        landmarkCollider: createLandmarkCollider(),
        lightUniforms: createLightUniforms(),
        rampTexture: new DataTexture(),
        regionDataMap: new Map([[offeringRegion.id, offeringRegion]]),
        sceneExportMap: new Map(),
        surfaces: createWindriseSurfaces(),
        treeGeometryCache,
        windUniforms: createWindUniforms(),
      }),
    );
    const landmarksGroup = scene.children.find((child): child is Group => child instanceof Group);

    expect(scene.children.filter(({ visible }) => visible)).toHaveLength(1);
    expect(landmarksGroup?.children).toHaveLength(1);

    const [entry] = landmarksGroup?.children ?? [];

    expect(entry?.userData[SCENE_FAMILY_KEY]).toBe(family);
    expect(entry?.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });

  test("a landmark and its collider follow the ground that arrives after them", async () => {
    expect.hasAssertions();

    // The ground is a new function each time a height it gives changes, as the world's is
    const getGroundHeight = shallowRef<() => number>(() => 0);
    const landmarkCollider = createLandmarkCollider();
    const lightUniforms = createLightUniforms();
    const rampTexture = new DataTexture();
    const regionDataMap = new Map([[offeringRegion.id, offeringRegion]]);
    const sceneExportMap = new Map();
    const surfaces = createWindriseSurfaces();
    const windUniforms = createWindUniforms();
    const { screen } = await mountScene(
      h(
        defineComponent({
          setup: () => () =>
            h(WorldLandmarksScene, {
              arrivalQueue: createWholeArrivalQueue(),
              getGroundHeight: getGroundHeight.value,
              hiddenKinds: [],
              isWorldReady: true,
              landmarkCollider,
              lightUniforms,
              rampTexture,
              regionDataMap,
              sceneExportMap,
              surfaces,
              treeGeometryCache,
              windUniforms,
            }),
        }),
      ),
    );
    // How far a sphere dropped from above the landmark falls before it reaches the landmark's collider
    const dropHeight = 20;
    const castDown = () =>
      landmarkCollider.castSphere(new Vector3(0, dropHeight, 0), new Vector3(0, -1, 0), dropHeight, 0.1) ?? 0;
    const fallBefore = castDown();
    getGroundHeight.value = () => 5;
    await nextTick();

    expect(fallBefore).toBeLessThan(dropHeight);
    expect(castDown()).toBeCloseTo(fallBefore - 5, 0);

    await screen.unmount();
  });
});
