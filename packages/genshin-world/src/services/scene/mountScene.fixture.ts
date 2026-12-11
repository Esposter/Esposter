import type { Scene } from "three";
import type { VNode } from "vue";

import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

// Mounts one scene piece in a scene canvas, beside a probe that reads the canvas's scene once the canvas has mounted
// Its Pieces, so the piece's attach can be counted. The caller unmounts the returned screen to count the detach
export const mountScene = async (...pieces: VNode[]) => {
  const { promise, resolve } = Promise.withResolvers<Scene>();
  const probe = defineComponent({
    setup() {
      resolve(useSceneContext().scene);
      return () => null;
    },
  });
  const screen = await render(
    defineComponent({
      setup: () => () => h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [...pieces, h(probe)]),
    }),
  );

  return { scene: await promise, screen };
};
