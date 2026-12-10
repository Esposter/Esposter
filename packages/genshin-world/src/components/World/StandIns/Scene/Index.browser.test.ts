import type { Scene } from "three";

import StandInsScene from "#src/components/World/StandIns/Scene/Index.vue";
import { StandInShape } from "#src/models/world/StandInShape";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createLightUniforms } from "genshin-engine";
import { DataTexture, Mesh } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldStandInsScene", () => {
  test("the stand-ins' instanced mesh attaches to the canvas's scene and detaches when it unmounts", async () => {
    expect.hasAssertions();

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
            h(StandInsScene, {
              color: 0xffffff,
              getGroundHeight: () => 0,
              lightUniforms: createLightUniforms(),
              places: [{ position: { x: 0, z: 0 } }],
              radius: 1,
              rampTexture: new DataTexture(),
              shape: StandInShape.Sphere,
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
