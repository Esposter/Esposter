import type { SceneExport } from "#src/models/scene/SceneExport";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";
import type { Scene } from "three";

import WorldLofts from "#src/components/World/Lofts/Index.vue";
import { createLoadedRegion } from "#src/composables/createLoadedRegion.test";
import { RegionId } from "#src/models/shared/RegionId";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { toPlacedLofts } from "#src/services/world/toPlacedLofts";
import { createLandmarkCollider, createLightUniforms } from "genshin-engine";
import { BatchedMesh, DataTexture, Vector3 } from "three";
import { assert, describe, expect, test } from "vitest";
import { defineComponent, h, nextTick, shallowRef } from "vue";
import { ScenePerspectiveCamera } from "vue-threejs-headless";

// A region's meshes join the scene after the stand-ins that build their programs
const getLastMesh = (scene: Scene) =>
  scene.children.findLast((child): child is BatchedMesh => child instanceof BatchedMesh);

describe("worldLoftsScene", () => {
  const REGION_ID = RegionId.Snezhnaya;
  const MESH = "a";
  // A slab ten metres square and two high, placed five metres up
  const lofts = toPlacedLofts({
    lofts: {
      [MESH]: [
        {
          color: 0,
          outline: [
            [0, 1],
            [1, 1],
            [1, 0],
            [0, 0],
          ],
          rings: [
            [0, -5, -5, 5, 5],
            [2, -5, -5, 5, 5],
          ],
          rotation: [0, 0, 0, 1],
        },
      ],
    },
    placements: [{ mesh: MESH, position: [100, 5, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] }],
  });

  test("a region's lofts are drawn and collided with while it is in reach, and its export stands in for them", async () => {
    expect.hasAssertions();

    const landmarkCollider = createLandmarkCollider();
    const regionDataMap = shallowRef<ReadonlyMap<RegionId, LoadedRegion>>(
      new Map([[REGION_ID, { ...createLoadedRegion(REGION_ID), lofts }]]),
    );
    const sceneExportMap = shallowRef<ReadonlyMap<string, SceneExport>>(new Map());
    const lightUniforms = createLightUniforms();
    const rampTexture = new DataTexture();
    const { scene, screen } = await mountScene(
      h(
        defineComponent({
          setup: () => () =>
            h(WorldLofts, {
              isWorldReady: false,
              landmarkCollider,
              lightUniforms,
              rampTexture,
              regionDataMap: regionDataMap.value,
              sceneExportMap: sceneExportMap.value,
            }),
        }),
      ),
    );
    const castDown = () => landmarkCollider.castSphere(new Vector3(100, 20, 0), new Vector3(0, -1, 0), 20, 0.1);
    const mesh = getLastMesh(scene);
    assert.exists(mesh);

    expect(mesh.instanceCount).toBe(1);
    expect(mesh.visible).toBe(true);
    // The slab's top is seven metres up, thirteen below where the sphere is dropped from
    expect(castDown()).toBeCloseTo(12.9, 0);

    sceneExportMap.value = new Map([[REGION_ID, {} as SceneExport]]);
    await nextTick();

    expect(mesh.visible).toBe(false);

    regionDataMap.value = new Map();
    await nextTick();

    expect(scene.children).not.toContain(mesh);
    expect(castDown()).toBe(20);

    await screen.unmount();
  });

  test("a region that arrives in a world already shown is drawn a mesh at a time over the frames that follow", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<void>();
    const { scene, screen } = await mountScene(
      h(WorldLofts, {
        isWorldReady: true,
        landmarkCollider: createLandmarkCollider(),
        lightUniforms: createLightUniforms(),
        onDraw: resolve,
        rampTexture: new DataTexture(),
        regionDataMap: new Map([[REGION_ID, { ...createLoadedRegion(REGION_ID), lofts: [...lofts, ...lofts] }]]),
        sceneExportMap: new Map(),
      }),
    );
    await promise;
    await nextTick();
    const mesh = getLastMesh(scene);
    assert.exists(mesh);

    expect(mesh.instanceCount).toBe(2);

    await screen.unmount();
  });

  test("a mesh out of view is drawn once as it arrives, and culled from then on", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<void>();
    const regionDataMap = shallowRef<ReadonlyMap<RegionId, LoadedRegion>>(new Map());
    const landmarkCollider = createLandmarkCollider();
    const lightUniforms = createLightUniforms();
    const rampTexture = new DataTexture();
    // The slab stands behind the camera
    const { scene, screen } = await mountScene(
      h(ScenePerspectiveCamera, { lookAt: [-100, 5, 0], position: [0, 5, 0] }),
      h(
        defineComponent({
          setup: () => () =>
            h(WorldLofts, {
              isWorldReady: true,
              landmarkCollider,
              lightUniforms,
              onDraw: resolve,
              rampTexture,
              regionDataMap: regionDataMap.value,
              sceneExportMap: new Map(),
            }),
        }),
      ),
    );
    const waitForDraws = async (count: number, onDrawn?: () => void) => {
      const { promise: drawn, resolve: resolveDrawn } = Promise.withResolvers<void>();
      let sceneDrawCount = 0;
      scene.onAfterRender = () => {
        onDrawn?.();
        sceneDrawCount++;
        if (sceneDrawCount === count) resolveDrawn();
      };
      await drawn;
    };
    // The canvas's first resize draws once more outside the frames, so the region arrives after it
    await waitForDraws(2);
    regionDataMap.value = new Map([[REGION_ID, { ...createLoadedRegion(REGION_ID), lofts }]]);
    await promise;
    await nextTick();
    const mesh = getLastMesh(scene);
    assert.exists(mesh);
    let meshDrawCount = 0;
    mesh.onAfterRender = () => {
      meshDrawCount++;
    };
    const meshDrawCounts: number[] = [];
    await waitForDraws(2, () => {
      meshDrawCounts.push(meshDrawCount);
    });

    expect(meshDrawCounts).toStrictEqual([1, 1]);

    await screen.unmount();
  });
});
