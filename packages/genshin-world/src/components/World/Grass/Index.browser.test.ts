import GrassScene from "#src/components/World/Grass/Index.vue";
import { GRASS_CAPTURE_RESOLUTION, GRASS_CAPTURE_SIZE, TILE_SELECTION_CAPACITY } from "#src/services/constants";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { nextFrame } from "#src/services/scene/nextFrame.fixture";
import {
  GRASS_BLADE_HEIGHT,
  GRASS_BLADE_WIDTH,
  MIDDLE_GRASS_RING,
  NEAR_GRASS_RING,
} from "#src/services/windrise/constants";
import {
  createGrassTrail,
  createGroundCapture,
  createLightUniforms,
  createTerrainSelection,
  createWaterUniforms,
  createWindUniforms,
  QualityTier,
} from "genshin-engine";
import { DataTexture, Mesh, Vector3 } from "three";
import { describe, expect, test, vi } from "vitest";
import { h } from "vue";
import { ScenePerspectiveCamera } from "vue-threejs-headless";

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
  test("the rings share a fresh capture before culling, reuse it while still and detach on unmount", async () => {
    expect.hasAssertions();

    const origin = new Vector3();
    const { scene, screen } = await mountScene(
      h(ScenePerspectiveCamera, { far: 100, fov: 45, position: [0, 2, 0] }),
      h(GrassScene, {
        bladeHeight: GRASS_BLADE_HEIGHT,
        bladeWidth: GRASS_BLADE_WIDTH,
        grassTrail: createGrassTrail(),
        groundCapture: createGroundCapture(GRASS_CAPTURE_SIZE, GRASS_CAPTURE_RESOLUTION),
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
          maxHeight: 0,
          minHeight: 0,
        },
        waterUniforms: createWaterUniforms(),
        windUniforms: createWindUniforms(),
      }),
    );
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
});
