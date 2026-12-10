import GrassScene from "#src/components/World/Grass/Index.vue";
import { GRASS_CAPTURE_RESOLUTION, GRASS_CAPTURE_SIZE, TILE_SELECTION_CAPACITY } from "#src/services/constants";
import { mountScene } from "#src/services/scene/mountScene.fixture";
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
import { describe, expect, test } from "vitest";
import { h } from "vue";

describe("worldGrassScene", () => {
  test("each grass ring attaches its mesh to the canvas's scene and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const { scene, screen } = await mountScene(
      h(GrassScene, {
        bladeHeight: GRASS_BLADE_HEIGHT,
        bladeWidth: GRASS_BLADE_WIDTH,
        grassTrail: createGrassTrail(),
        groundCapture: createGroundCapture(GRASS_CAPTURE_SIZE, GRASS_CAPTURE_RESOLUTION),
        lightUniforms: createLightUniforms(),
        origin: new Vector3(),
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

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
