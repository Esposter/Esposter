import type { Scene } from "three";

import GrassScene from "#src/components/World/Grass/Scene/Index.vue";
import { GRASS_CAPTURE_RESOLUTION, GRASS_CAPTURE_SIZE, TILE_SELECTION_CAPACITY } from "#src/services/constants";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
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
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldGrassScene", () => {
  test("each grass ring attaches its mesh to the canvas's scene and detaches it when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so each ring's attach can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [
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
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(2);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
