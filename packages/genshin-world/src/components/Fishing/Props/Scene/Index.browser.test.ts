import type { Scene } from "three";

import PropsScene from "#src/components/Fishing/Props/Scene/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { createLightUniforms } from "genshin-engine";
import { DataTexture } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("fishingPropsScene", () => {
  test("the region's fishing props attach their group to the canvas's scene and detach it when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the props' attach can be counted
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
            h(PropsScene, { lightUniforms: createLightUniforms(), places: [], rampTexture: new DataTexture() }),
            h(probe),
          ]),
      }),
    );
    const scene = await promise;

    expect(scene.children).toHaveLength(1);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
