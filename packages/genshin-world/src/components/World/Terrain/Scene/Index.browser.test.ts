import type { Scene } from "three";

import TerrainScene from "#src/components/World/Terrain/Scene/Index.vue";
import { TILE_SELECTION_CAPACITY } from "#src/services/constants";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createWindriseSurfaces } from "#src/services/windrise/createWindriseSurfaces.fixture";
import { createLightUniforms, createTerrainSelection, createWaterUniforms, createWindUniforms } from "genshin-engine";
import { DataTexture, Group, Vector3 } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldTerrainScene", () => {
  test("the terrain's tile group attaches to the canvas's scene with no tile in it before a worker answers, and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the terrain's attach can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    // The workers stand in for the app's, and never answer, so no tile is received
    const workerUrl = URL.createObjectURL(new Blob(["self.onmessage = () => {};"], { type: "text/javascript" }));
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [
            h(TerrainScene, {
              createTerrainWorker: () => new Worker(workerUrl),
              draws: createTerrainSelection(TILE_SELECTION_CAPACITY),
              isGroundSettled: true,
              laidGrounds: [],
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
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const groups = scene.children.filter((child): child is Group => child instanceof Group);

    expect(scene.children).toHaveLength(1);
    expect(groups[0]?.children).toHaveLength(0);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
    URL.revokeObjectURL(workerUrl);
  });
});
