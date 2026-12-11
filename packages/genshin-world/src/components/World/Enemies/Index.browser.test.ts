import type { Scene as ThreeScene } from "three";

import EnemiesScene from "#src/components/World/Enemies/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createLightUniforms } from "genshin-engine";
import { createPinia } from "pinia";
import { DataTexture, Scene } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldEnemiesScene", () => {
  test("the enemies' three meshes attach to the canvas's scene and their sight stand-in to the sight's, with no enemy in them, and detach when it unmounts", async () => {
    expect.hasAssertions();

    const sightScene = new Scene();
    const { promise, resolve } = Promise.withResolvers<ThreeScene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the enemies' attach can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    const screen = await render(
      defineComponent({
        setup: () => () =>
          h(SceneCanvas, { createRenderer: createSceneRenderer, style: { height: "100%", width: "100%" } }, () => [
            h(EnemiesScene, {
              bossDefeatMap: new Map(),
              enemyMap: new Map(),
              enemyRespawnMap: new Map(),
              enemyTables: {
                enemyDropTableMap: new Map(),
                enemyKindMap: new Map(),
                enemyLevelCurves: {},
                reactionPoiseMap: new Map(),
              },
              getGroundHeight: () => 0,
              getWorldNow: () => Temporal.Instant.fromEpochMilliseconds(0),
              isHeld: false,
              isPaused: false,
              kitEffectState: { effects: [] },
              lastTeleportAts: new Map(),
              lightUniforms: createLightUniforms(),
              outcropCamps: [],
              rampTexture: new DataTexture(),
              regionDataMap: new Map(),
              sightScene,
              trounceBlossoms: new Map(),
              worldLevel: 0,
              worldLevelRows: [],
            }),
            h(probe),
          ]),
      }),
      { global: { plugins: [createPinia()] } },
    );
    const scene = await promise;

    expect(scene.children).toHaveLength(3);
    expect(sightScene.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
    expect(sightScene.children).toHaveLength(0);
  });
});
