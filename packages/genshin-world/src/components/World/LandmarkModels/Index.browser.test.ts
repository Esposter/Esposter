import type { SceneExport } from "#src/models/scene/SceneExport";
import type { Landmark } from "#src/models/world/Landmark";
import type { LandmarkModel } from "#src/models/world/LandmarkModel";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { StatueLandmark } from "#src/models/world/StatueLandmark";
import type { DomainEntranceLandmark } from "#src/services/world/DomainEntranceLandmark";
import type { Object3D } from "three";

import WorldLandmarkModels from "#src/components/World/LandmarkModels/Index.vue";
import { createLoadedRegion } from "#src/composables/createLoadedRegion.test";
import { DomainKind } from "#src/models/domains/DomainKind";
import { RegionId } from "#src/models/shared/RegionId";
import { WindrisePartFamily } from "#src/models/windrise/WindrisePartFamily";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import { SCENE_FAMILY_KEY } from "#src/services/scene/constants";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createPartMaterials } from "#src/services/world/createPartMaterials";
import { createWholeArrivalQueue } from "#src/services/world/createWholeArrivalQueue.test";
import { noop } from "@esposter/shared";
import { createLandmarkCollider, createLightUniforms } from "genshin-engine";
import { GameTextKey } from "genshin-text";
import { BatchedMesh, Box3, DataTexture, Group, Vector3 } from "three";
import { assert, describe, expect, test, vi } from "vitest";
import { defineComponent, h, nextTick, shallowRef } from "vue";

describe("worldLandmarkModelsScene", () => {
  const FAMILY = " ";
  const PART = "a";
  // A square post a metre wide and two tall, standing on its landmark's point
  const model: LandmarkModel = {
    parts: {
      [PART]: {
        stacks: [
          {
            position: [0, 0, 0],
            rotation: [0, 0, 0, 1],
            sections: [{ centre: [0, 0], colors: [0, 0, 0, 0], height: 2, radii: [1, 1, 1, 1] }],
          },
        ],
      },
    },
    placements: [{ mesh: PART, position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] }],
  };
  const landmarkModelMap = new Map([
    [LandmarkModelId.DomainDoor, model],
    [LandmarkModelId.StatueMondstadt, model],
  ]);
  const entrance: DomainEntranceLandmark = {
    areaId: "areaId",
    arrival: { heightOffset: 0, position: { x: 0, z: 0 }, rotation: 0 },
    domainKind: DomainKind.Trounce,
    entryId: 1,
    heightOffset: 0,
    id: "entrance",
    kind: LandmarkKind.DomainEntrance,
    modelId: LandmarkModelId.DomainDoor,
    position: { x: 10, z: 10 },
    rotation: 0,
    titleTextKey: GameTextKey.Traveler,
  };
  const { modelId: _modelId, ...effectEntrance } = { ...entrance, id: "effectEntrance", position: { x: -10, z: 0 } };
  const statue: StatueLandmark = {
    areaId: "areaId",
    arrival: { heightOffset: 0, position: { x: 0, z: 0 }, rotation: 0 },
    heightOffset: 0,
    id: "statue",
    kind: LandmarkKind.StatueOfTheSeven,
    modelId: LandmarkModelId.StatueMondstadt,
    position: { x: 0, z: 0 },
    rotation: 0,
  };
  const dropHeight = 20;

  const mountLandmarkModels = async (landmarks: Landmark[]) => {
    const landmarkCollider = createLandmarkCollider();
    // The ground is a new function each time a height it gives changes, as the world's is
    const getGroundHeight = shallowRef<(x: number, z: number) => number>(() => 0);
    const hiddenKinds = shallowRef<LandmarkKind[]>([]);
    const onDraw = vi.fn<() => void>();
    const regionDataMap = shallowRef<ReadonlyMap<RegionId, LoadedRegion>>(
      new Map([[RegionId.Mondstadt, { ...createLoadedRegion(RegionId.Mondstadt), landmarkModelMap, landmarks }]]),
    );
    const sceneExportMap = shallowRef<ReadonlyMap<string, SceneExport>>(new Map());
    const partMaterials = createPartMaterials({ lightUniforms: createLightUniforms(), rampTexture: new DataTexture() });
    const { scene, screen } = await mountScene(
      h(
        defineComponent({
          setup: () => () =>
            h(WorldLandmarkModels, {
              arrivalQueue: createWholeArrivalQueue(),
              getGroundHeight: getGroundHeight.value,
              hiddenKinds: hiddenKinds.value,
              kindFamilyMap: { [LandmarkKind.StatueOfTheSeven]: FAMILY },
              landmarkCollider,
              onDraw,
              partMaterials,
              regionDataMap: regionDataMap.value,
              sceneExportMap: sceneExportMap.value,
            }),
        }),
      ),
    );
    // How far a sphere dropped from above a landmark falls before it reaches the collider
    const castDown = ({ position: { x, z } }: Pick<StatueLandmark, "position">) =>
      landmarkCollider.castSphere(new Vector3(x, dropHeight, z), new Vector3(0, -1, 0), dropHeight, 0.1) ?? 0;
    const getGroups = () => scene.children.filter((child): child is Group => child instanceof Group);
    const getMeshes = () =>
      getGroups().flatMap(({ children }) =>
        children.filter((child): child is BatchedMesh => child instanceof BatchedMesh),
      );
    return {
      castDown,
      getGroundHeight,
      getGroups,
      getMeshes,
      hiddenKinds,
      onDraw,
      regionDataMap,
      scene,
      sceneExportMap,
      screen,
    };
  };

  test("a landmark stood anew leaves the scene before the mesh it was drawn in is freed", async () => {
    expect.hasAssertions();

    const { getGroundHeight, getMeshes, screen } = await mountLandmarkModels([statue]);
    const [oldMesh] = getMeshes();
    assert.exists(oldMesh);
    const onDispose = vi.fn<(parent: null | Object3D) => void>();
    oldMesh.geometry.addEventListener("dispose", () => {
      onDispose(oldMesh.parent);
    });
    getGroundHeight.value = () => 1;
    await nextTick();
    await nextTick();

    expect(getMeshes()).toHaveLength(1);
    expect(getMeshes()).not.toContain(oldMesh);
    expect(onDispose).toHaveBeenCalledExactlyOnceWith(null);

    await screen.unmount();
  });

  test("the landmarks are drawn a group a kind, the kind's family marked on it, and a hidden kind stays mounted", async () => {
    expect.hasAssertions();

    const { getGroups, getMeshes, hiddenKinds, onDraw, screen } = await mountLandmarkModels([
      statue,
      { ...statue, id: "secondStatue", position: { x: 5, z: 5 } },
      entrance,
      effectEntrance,
    ]);

    expect(getMeshes().map(({ instanceCount }) => instanceCount)).toStrictEqual([2, 1]);
    expect(onDraw).toHaveBeenCalledTimes(2);
    expect(getGroups().map(({ userData }) => userData[SCENE_FAMILY_KEY])).toStrictEqual([FAMILY, undefined]);

    hiddenKinds.value = [LandmarkKind.StatueOfTheSeven];
    await nextTick();

    expect(getGroups().map(({ visible }) => visible)).toStrictEqual([false, true]);

    await screen.unmount();
  });

  test("a nation's statue stands in its region", async () => {
    expect.hasAssertions();

    const { castDown, getMeshes, screen } = await mountLandmarkModels([statue]);

    expect(getMeshes().map(({ instanceCount }) => instanceCount)).toStrictEqual([1]);
    // The post is two metres tall, so the sphere stops a radius above it
    expect(castDown(statue)).toBeCloseTo(17.9, 0);

    await screen.unmount();
  });

  test("a nation with no statue record draws no statue", async () => {
    expect.hasAssertions();

    const { castDown, getMeshes, screen } = await mountLandmarkModels([
      { ...statue, modelId: LandmarkModelId.StatueLiyue },
    ]);

    expect(getMeshes()).toHaveLength(0);
    expect(castDown(statue)).toBe(dropHeight);

    await screen.unmount();
  });

  test("a landmark's model stands on the ground at its own place, and follows that ground when it arrives later", async () => {
    expect.hasAssertions();

    const { castDown, getGroundHeight, screen } = await mountLandmarkModels([entrance]);
    const fallBefore = castDown(entrance);
    getGroundHeight.value = (x) => (x === entrance.position.x ? 5 : 0);
    await nextTick();

    expect(fallBefore).toBeLessThan(dropHeight);
    expect(castDown(entrance)).toBeCloseTo(fallBefore - 5, 0);

    await screen.unmount();
  });

  test("a statue an export draws is left out and still collided with, and a released region's landmarks go", async () => {
    expect.hasAssertions();

    const { castDown, getMeshes, regionDataMap, scene, sceneExportMap, screen } = await mountLandmarkModels([statue]);
    const fallBefore = castDown(statue);
    const bounds = new Box3(new Vector3(-1, -1, -1), new Vector3(1, 1, 1));
    sceneExportMap.value = new Map([
      [
        RegionId.Mondstadt,
        { dispose: noop, familyBoundsMap: new Map([[WindrisePartFamily.Statue, bounds]]), parts: new Group() },
      ],
    ]);
    await nextTick();

    expect(getMeshes()).toHaveLength(0);
    expect(castDown(statue)).toBe(fallBefore);

    regionDataMap.value = new Map();
    await nextTick();

    expect(scene.children).toHaveLength(0);
    expect(castDown(statue)).toBe(dropHeight);

    await screen.unmount();
  });
});
