import type { VNode } from "vue";

import GrassScene from "#src/components/World/Grass/Index.vue";
import { GRASS_CAPTURE_RESOLUTION, GRASS_CAPTURE_SIZE, TILE_SELECTION_CAPACITY } from "#src/services/constants";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { nextFrame } from "#src/services/scene/nextFrame.fixture";
import { webGpuAdapter } from "#src/services/scene/webGpuAdapter.fixture";
import {
  GRASS_BLADE_HEIGHT,
  GRASS_BLADE_WIDTH,
  MIDDLE_GRASS_RING,
  NEAR_GRASS_RING,
} from "#src/services/windrise/constants";
import { takeOne } from "@esposter/shared";
import {
  createGrassTrail,
  createGroundCapture,
  createLightUniforms,
  createTerrainSelection,
  createWaterUniforms,
  createWindUniforms,
  QualityTier,
  sampleGroundCapture,
  TERRAIN_LAYER,
} from "genshin-engine";
import { BufferAttribute, DataTexture, DataUtils, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3 } from "three";
import { float, Fn, instanceIndex, storage, vec2 } from "three/tsl";
import { StorageBufferAttribute } from "three/webgpu";
import { assert, beforeEach, describe, expect, test, vi } from "vitest";
import { defineComponent, h, ref } from "vue";
import { SceneObject, ScenePerspectiveCamera } from "vue-threejs-headless";

const { capture, cull } = vi.hoisted(() => ({
  capture: vi.fn<typeof import("genshin-engine").renderGroundCapture>(),
  cull: vi.fn<ReturnType<typeof import("genshin-engine").createGrassCulling>["cull"]>(),
}));
vi.mock(import("genshin-engine"), async (importOriginal) => {
  const engine = await importOriginal<typeof import("genshin-engine")>();
  return {
    ...engine,
    createGrassCulling: (options: Parameters<typeof engine.createGrassCulling>[0]) => ({
      ...engine.createGrassCulling(options),
      cull,
    }),
    renderGroundCapture: capture,
  };
});

describe("worldGrassScene", () => {
  // The ground's height in the capture's reading, standing under the capture's camera
  const HILL_HEIGHT = 2;

  // Mounts the grass over the pieces given, its ground rebuilt as many times as the count reads
  const mountGrass = (origin: Vector3, ...pieces: VNode[]) => {
    const groundCapture = createGroundCapture(GRASS_CAPTURE_SIZE, GRASS_CAPTURE_RESOLUTION);
    const terrainRebuildCount = ref(0);
    const props = {
      bladeHeight: GRASS_BLADE_HEIGHT,
      bladeWidth: GRASS_BLADE_WIDTH,
      grassTrail: createGrassTrail(),
      groundCapture,
      lightUniforms: createLightUniforms(),
      origin,
      qualityTier: QualityTier.High,
      rampTexture: new DataTexture(),
      rings: [NEAR_GRASS_RING, MIDDLE_GRASS_RING],
      terrainDraws: createTerrainSelection(TILE_SELECTION_CAPACITY),
      terrainOptions: {
        cellsPerSide: 32,
        finestRange: 64,
        finestTileSize: 16,
        levelCount: 6,
        maxHeight: HILL_HEIGHT,
        minHeight: 0,
      },
      waterUniforms: createWaterUniforms(),
      windUniforms: createWindUniforms(),
    };
    const grass = defineComponent({
      setup: () => () => h(GrassScene, { ...props, terrainRebuildCount: terrainRebuildCount.value }),
    });
    return {
      groundCapture,
      screen: mountScene(h(ScenePerspectiveCamera, { far: 100, fov: 45, position: [0, 2, 0] }), ...pieces, h(grass)),
      terrainRebuildCount,
    };
  };

  beforeEach(() => {
    capture.mockReset();
    cull.mockClear();
  });

  test("the rings share a fresh capture before culling, reuse it while still and detach on unmount", async () => {
    expect.hasAssertions();

    const origin = new Vector3();
    const { scene, screen } = await mountGrass(origin).screen;
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(2);

    await nextFrame();
    await nextFrame();

    expect(cull.mock.calls.length).toBeGreaterThan(2);
    expect(capture).toHaveBeenCalledTimes(1);
    expect(capture).toHaveBeenCalledBefore(cull);

    cull.mockClear();
    capture.mockClear();
    origin.x = GRASS_CAPTURE_SIZE;

    await nextFrame();
    await nextFrame();

    expect(cull.mock.calls.length).toBeGreaterThan(2);
    expect(capture).toHaveBeenCalledTimes(1);
    expect(capture).toHaveBeenCalledBefore(cull);

    await screen.unmount();

    expect(scene.children.filter((child) => child instanceof Mesh)).toHaveLength(0);
  });

  test("the capture is redrawn once the ground under it is built again in place", async () => {
    expect.hasAssertions();

    const { screen, terrainRebuildCount } = mountGrass(new Vector3());
    await screen;
    await nextFrame();
    await nextFrame();
    capture.mockClear();
    terrainRebuildCount.value++;
    await nextFrame();
    await nextFrame();

    expect(capture).toHaveBeenCalledTimes(1);
  });

  // A grey hill of ground on the capture's layer, standing over half the capture's width either way
  const createHill = (z: number) => {
    const geometry = new PlaneGeometry(GRASS_CAPTURE_SIZE / 2, GRASS_CAPTURE_SIZE / 2).rotateX(-Math.PI / 2);
    const vertexCount = geometry.getAttribute("position").count;
    geometry.setAttribute("color", new BufferAttribute(new Float32Array(vertexCount * 3).fill(0.5), 3));
    const hill = new Mesh(geometry, new MeshBasicMaterial());
    hill.position.set(0, HILL_HEIGHT, z);
    hill.layers.enable(TERRAIN_LAYER);
    return hill;
  };
  // Draws the capture for real over a hill, and hands back the renderer it was drawn by
  const captureHill = async (z: number) => {
    const { renderGroundCapture } = await vi.importActual<typeof import("genshin-engine")>("genshin-engine");
    capture.mockImplementation(renderGroundCapture);
    const { groundCapture, screen } = mountGrass(new Vector3(), h(SceneObject, { object: createHill(z) }));
    await screen;
    await nextFrame();
    await nextFrame();
    const [renderer] = capture.mock.lastCall ?? [];
    assert.exists(renderer);
    return { groundCapture, renderer };
  };

  test.skipIf(!webGpuAdapter)("the capture holds a hill in its own colour, and no ground far below it", async () => {
    expect.hasAssertions();

    const { groundCapture, renderer } = await captureHill(0);
    const readTexel = async (index: number) => {
      const texel = await renderer.readRenderTargetPixelsAsync(groundCapture.renderTarget, index, index, 1, 1);
      return Array.from(texel, (half) => DataUtils.fromHalfFloat(half));
    };
    const hillTexel = await readTexel(GRASS_CAPTURE_RESOLUTION / 2);
    const emptyTexel = await readTexel(0);

    expect(hillTexel).toStrictEqual([0.5, 0.5, 0.5, HILL_HEIGHT]);
    expect(takeOne(emptyTexel, 3)).toBeLessThan(-1000);
  });

  test.skipIf(!webGpuAdapter)(
    "a point reads the ground under it, never the ground across the eye from it",
    async () => {
      expect.hasAssertions();

      const { groundCapture, renderer } = await captureHill(GRASS_CAPTURE_SIZE / 4);
      const heights = new StorageBufferAttribute(new Float32Array(2), 1);
      const readHeights = Fn(() => {
        // The hill's middle, then the point as far the other side of the eye
        const z = float(instanceIndex)
          .mul(-GRASS_CAPTURE_SIZE / 2)
          .add(GRASS_CAPTURE_SIZE / 4);
        storage(heights, "float")
          .element(instanceIndex)
          .assign(sampleGroundCapture(groundCapture, vec2(0, z)).captured.a);
      })().compute(2);
      await renderer.computeAsync(readHeights);
      const [hillHeight, acrossHeight] = new Float32Array(await renderer.getArrayBufferAsync(heights));

      expect(hillHeight).toBe(HILL_HEIGHT);
      expect(acrossHeight).toBeLessThan(-1000);
    },
  );
});
