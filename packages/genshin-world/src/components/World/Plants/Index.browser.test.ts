import type { Matrix4 } from "three";
import type { StorageBufferAttribute } from "three/webgpu";

import PlantsScene from "#src/components/World/Plants/Index.vue";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { nextFrame } from "#src/services/scene/nextFrame.fixture";
import { createWindriseSurfaces } from "#src/services/windrise/createWindriseSurfaces.fixture";
import { createWholeArrivalQueue } from "#src/services/world/createWholeArrivalQueue.test";
import { takeOne } from "@esposter/shared";
import { createLightUniforms } from "genshin-engine";
import { BoxGeometry, DataTexture, Group, Vector3 } from "three";
import { describe, expect, test, vi } from "vitest";
import { defineComponent, h, nextTick, shallowRef } from "vue";
import { ScenePerspectiveCamera } from "vue-threejs-headless";

// Each buffer the plants create is kept as it is made, so a test reads the matrices the component writes into it
const { createdBuffers } = vi.hoisted(() => ({ createdBuffers: new Array<StorageBufferAttribute>() }));

vi.mock(import("genshin-engine"), async (importOriginal) => {
  const actual = await importOriginal<typeof import("genshin-engine")>();

  return {
    ...actual,
    createInstanceMatrixBuffer: (matrices: Matrix4[]) => {
      const attribute = actual.createInstanceMatrixBuffer(matrices);
      createdBuffers.push(attribute);
      return attribute;
    },
  };
});

describe("worldPlantsScene", () => {
  const treeGeometryCache = {
    dispose: vi.fn<() => void>(),
    get: () => ({ branchGeometry: new BoxGeometry(1, 1, 1), leafGeometry: new BoxGeometry(1, 1, 1) }),
  };

  test("the plants' group attaches to the canvas's scene and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(PlantsScene, {
        arrivalQueue: createWholeArrivalQueue(),
        getGroundHeight: () => 0,
        lightUniforms: createLightUniforms(),
        origin: new Vector3(),
        plants: [],
        rampTexture: new DataTexture(),
        surfaces: createWindriseSurfaces(),
        treeGeometryCache,
      }),
    );
    const groups = scene.children.filter((child): child is Group => child instanceof Group);

    expect(groups).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });

  test("a plant's place follows the ground that arrives after it mounts", async () => {
    expect.hasAssertions();

    createdBuffers.length = 0;
    // The ground is a new function each time a height it gives changes, as the world's is
    const getGroundHeight = shallowRef<() => number>(() => 0);
    const plants = [{ name: "name", places: [{ position: { x: 0, z: 0 }, rotation: 0, scale: [1, 1, 1] }] }];
    const { screen } = await mountScene(
      h(ScenePerspectiveCamera, { far: 2000, fov: 45, position: [0, 2, 0] }),
      h(
        defineComponent({
          setup: () => () =>
            h(PlantsScene, {
              arrivalQueue: createWholeArrivalQueue(),
              getGroundHeight: getGroundHeight.value,
              lightUniforms: createLightUniforms(),
              origin: new Vector3(),
              plants,
              rampTexture: new DataTexture(),
              surfaces: createWindriseSurfaces(),
              treeGeometryCache,
            }),
        }),
      ),
    );
    // The place's height is the translation's y, the element after its x in the matrix's column-major elements
    const attribute = takeOne(createdBuffers, 0);

    expect(attribute.array[13]).toBe(0);

    getGroundHeight.value = () => 1;
    await nextTick();
    await nextFrame();

    expect(attribute.array[13]).toBe(1);

    await screen.unmount();
  });
});
