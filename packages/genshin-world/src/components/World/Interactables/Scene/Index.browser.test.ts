import type { Scene } from "three";

import InteractablesScene from "#src/components/World/Interactables/Scene/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createLightUniforms } from "genshin-engine";
import { DataTexture, Mesh, Scene as SightScene } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldInteractablesScene", () => {
  test("the drops, chests and residents attach their three meshes to the canvas's scene and their stand-ins to the sight's, and detach them when it unmounts", async () => {
    expect.hasAssertions();

    const sightScene = new SightScene();
    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the stand-ins' attach can be counted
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
            h(InteractablesScene, {
              interactables: [],
              lightUniforms: createLightUniforms(),
              rampTexture: new DataTexture(),
              sightScene,
            }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(3);
    expect(sightScene.children).toHaveLength(3);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
    expect(sightScene.children).toHaveLength(0);
  });
});
