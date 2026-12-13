import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { OfferingLandmark } from "#src/models/world/OfferingLandmark";
import type { DomainEntranceLandmark } from "#src/services/world/DomainEntranceLandmark";

import WorldLandmarksScene from "#src/components/World/Landmarks/Index.vue";
import { DomainKind } from "#src/models/domains/DomainKind";
import { OfferingKind } from "#src/models/offering/OfferingKind";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { SCENE_FAMILY_KEY } from "#src/services/scene/constants";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createWindriseSurfaces } from "#src/services/windrise/createWindriseSurfaces.fixture";
import { createLandmarkCollider, createLightUniforms, createWindUniforms } from "genshin-engine";
import { GameTextKey } from "genshin-text";
import { BoxGeometry, DataTexture, Group, Vector3 } from "three";
import { describe, expect, test } from "vitest";
import { defineComponent, h, nextTick, shallowRef } from "vue";

describe("worldLandmarksScene", () => {
  test("each landmark's group attaches under the landmarks' group with its family marked and its piece inside, and the landmarks detach when they unmount", async () => {
    expect.hasAssertions();

    const family = " ";
    const offering: OfferingLandmark = {
      id: "id",
      kind: LandmarkKind.Offering,
      offeringKind: OfferingKind.MemoryCore,
      position: { x: 0, z: 0 },
    };
    const region: LoadedRegion = {
      enemyCamps: [],
      goToPlaces: [],
      id: "id",
      landmarks: [offering],
      outcropPlaces: [],
      regionPalettes: {},
      residents: [],
      rivers: [],
      waterfalls: [],
    };
    const { scene, screen } = await mountScene(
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
    );
    const landmarksGroup = scene.children.find((child): child is Group => child instanceof Group);

    expect(scene.children).toHaveLength(1);
    expect(landmarksGroup?.children).toHaveLength(1);

    const [entry] = landmarksGroup?.children ?? [];

    expect(entry?.userData[SCENE_FAMILY_KEY]).toBe(family);
    expect(entry?.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });

  test("a landmark and its collider follow the ground that arrives after them", async () => {
    expect.hasAssertions();

    const offering: OfferingLandmark = {
      id: "id",
      kind: LandmarkKind.Offering,
      offeringKind: OfferingKind.MemoryCore,
      position: { x: 0, z: 0 },
    };
    const region: LoadedRegion = {
      enemyCamps: [],
      goToPlaces: [],
      id: "id",
      landmarks: [offering],
      outcropPlaces: [],
      regionPalettes: {},
      residents: [],
      rivers: [],
      waterfalls: [],
    };
    // The ground is a new function each time a height it gives changes, as the world's is
    const getGroundHeight = shallowRef<() => number>(() => 0);
    const landmarkCollider = createLandmarkCollider();
    const lightUniforms = createLightUniforms();
    const rampTexture = new DataTexture();
    const regionDataMap = new Map([[region.id, region]]);
    const sceneExportMap = new Map();
    const statue = { parts: [] };
    const surfaces = createWindriseSurfaces();
    const treeGeometryCache = {
      dispose: () => undefined,
      get: () => ({ branchGeometry: new BoxGeometry(1, 1, 1), leafGeometry: new BoxGeometry(1, 1, 1) }),
    };
    const windUniforms = createWindUniforms();
    const { screen } = await mountScene(
      h(
        defineComponent({
          setup: () => () =>
            h(WorldLandmarksScene, {
              getGroundHeight: getGroundHeight.value,
              hiddenKinds: [],
              landmarkCollider,
              lightUniforms,
              rampTexture,
              regionDataMap,
              sceneExportMap,
              statue,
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
      landmarkCollider.castSphere(new Vector3(0, dropHeight, 0), new Vector3(0, -1, 0), dropHeight, 0.1);
    const fallBefore = castDown();
    getGroundHeight.value = () => 5;
    await nextTick();

    expect(fallBefore).toBeLessThan(dropHeight);
    expect(castDown()).toBeCloseTo(fallBefore - 5, 0);

    await screen.unmount();
  });

  test("a domain entrance's pillar stands on the ground under its arrival, and follows that ground when it arrives later", async () => {
    expect.hasAssertions();

    const arrival = { heightOffset: 0, position: { x: 10, z: 10 }, rotation: 0 };
    const entrance: DomainEntranceLandmark = {
      areaId: "areaId",
      arrival,
      domainKind: DomainKind.Trounce,
      entryId: 1,
      heightOffset: 0,
      id: "id",
      kind: LandmarkKind.DomainEntrance,
      position: { x: 0, z: 0 },
      rotation: 0,
      titleTextKey: GameTextKey.Traveler,
    };
    const region: LoadedRegion = {
      enemyCamps: [],
      goToPlaces: [],
      id: "id",
      landmarks: [entrance],
      outcropPlaces: [],
      regionPalettes: {},
      residents: [],
      rivers: [],
      waterfalls: [],
    };
    // The ground under the arrival arrives after the pillar mounts, while the ground under the entrance never changes
    const getGroundHeight = shallowRef<(x: number, z: number) => number>(() => 0);
    const landmarkCollider = createLandmarkCollider();
    const lightUniforms = createLightUniforms();
    const rampTexture = new DataTexture();
    const regionDataMap = new Map([[region.id, region]]);
    const sceneExportMap = new Map();
    const statue = { parts: [] };
    const surfaces = createWindriseSurfaces();
    const treeGeometryCache = {
      dispose: () => undefined,
      get: () => ({ branchGeometry: new BoxGeometry(1, 1, 1), leafGeometry: new BoxGeometry(1, 1, 1) }),
    };
    const windUniforms = createWindUniforms();
    const { screen } = await mountScene(
      h(
        defineComponent({
          setup: () => () =>
            h(WorldLandmarksScene, {
              getGroundHeight: getGroundHeight.value,
              hiddenKinds: [],
              landmarkCollider,
              lightUniforms,
              rampTexture,
              regionDataMap,
              sceneExportMap,
              statue,
              surfaces,
              treeGeometryCache,
              windUniforms,
            }),
        }),
      ),
    );
    // How far a sphere dropped from above the arrival falls before it reaches the pillar's collider
    const dropHeight = 20;
    const castDown = () =>
      landmarkCollider.castSphere(
        new Vector3(arrival.position.x, dropHeight, arrival.position.z),
        new Vector3(0, -1, 0),
        dropHeight,
        0.1,
      );
    const fallBefore = castDown();
    getGroundHeight.value = (x) => (x === arrival.position.x ? 5 : 0);
    await nextTick();

    expect(fallBefore).toBeLessThan(dropHeight);
    expect(castDown()).toBeCloseTo(fallBefore - 5, 0);

    getGroundHeight.value = (x) => (x === arrival.position.x ? -3 : 0);
    await nextTick();

    expect(castDown()).toBeCloseTo(fallBefore + 3, 0);

    await screen.unmount();
  });
});
