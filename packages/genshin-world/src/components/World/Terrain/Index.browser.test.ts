import TerrainScene from "#src/components/World/Terrain/Index.vue";
import { TILE_SELECTION_CAPACITY } from "#src/services/constants";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { createWindriseSurfaces } from "#src/services/windrise/createWindriseSurfaces.fixture";
import { createWholeArrivalQueue } from "#src/services/world/createWholeArrivalQueue.test";
import { createLightUniforms, createTerrainSelection, createWaterUniforms, createWindUniforms } from "genshin-engine";
import { DataTexture, Group, Vector3 } from "three";
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldTerrainScene", () => {
  test("the terrain's tile group attaches to the canvas's scene with no tile in it before a worker answers, and detaches when it unmounts", async () => {
    expect.hasAssertions();

    // The workers stand in for the app's, and never answer, so no tile is received
    const workerUrl = URL.createObjectURL(new Blob(["self.onmessage = () => {};"], { type: "text/javascript" }));
    const { scene, screen } = await mountScene(
      h(TerrainScene, {
        arrivalQueue: createWholeArrivalQueue(),
        createTerrainWorker: () => new Worker(workerUrl),
        draws: createTerrainSelection(TILE_SELECTION_CAPACITY),
        isGroundSettled: true,
        laidRegionMap: new Map(),
        lightUniforms: createLightUniforms(),
        origin: new Vector3(),
        rampTexture: new DataTexture(),
        shadowReach: 0,
        terrainOptions: {
          cellsPerSide: 32,
          finestRange: 64,
          finestTileSize: 16,
          levelCount: 6,
          maxHeight: 0,
          minHeight: 0,
        },
        terrainWorkerGround: {
          baseGrounds: [{ base: 0, features: [], hills: [] }],
          groundLayers: { cellSize: 1, layers: {}, origin: [0, 0], size: [1, 1] },
          surfaces: createWindriseSurfaces(),
          waterLevel: 0,
        },
        waterUniforms: createWaterUniforms(),
        windUniforms: createWindUniforms(),
      }),
    );
    const group = scene.children.find((child): child is Group => child instanceof Group);

    expect(scene.children).toHaveLength(1);
    expect(group?.children).toHaveLength(0);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);

    URL.revokeObjectURL(workerUrl);
  });
});
