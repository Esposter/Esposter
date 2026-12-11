import type { VNode } from "vue";
import type { SceneContext } from "vue-threejs-headless";

import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

// Mounts one scene piece in a scene canvas, beside a probe that reads the canvas's context once the canvas has mounted
// Its Pieces, so the piece's attach can be counted and the camera the canvas holds can be read. The caller unmounts the
// Returned screen to count the detach
export const mountScene = async (...pieces: VNode[]) => {
  const { promise, resolve } = Promise.withResolvers<SceneContext>();
  const probe = defineComponent({
    setup() {
      resolve(useSceneContext());
      return () => null;
    },
  });
  const screen = await render(
    defineComponent({
      setup: () => () =>
        h(SceneCanvas, { createRenderer: createSceneRenderer, style: { height: "100%", width: "100%" } }, () => [
          ...pieces,
          h(probe),
        ]),
    }),
  );
  const { camera, scene } = await promise;

  return { camera, scene, screen };
};
