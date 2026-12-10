import type { Scene } from "three";

import FrostbearingTreeScene from "#src/components/World/FrostbearingTree/Scene/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createLightUniforms } from "genshin-engine";
import { DataTexture, Mesh } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldFrostbearingTreeScene", () => {
  test("the frostbearing trees' instanced mesh attaches to the canvas's scene and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the trees' attach can be counted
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
            h(FrostbearingTreeScene, {
              getGroundHeight: () => 0,
              lightUniforms: createLightUniforms(),
              places: [{ id: "tree", position: { x: 0, z: 0 } }],
              rampTexture: new DataTexture(),
            }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(meshes).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
