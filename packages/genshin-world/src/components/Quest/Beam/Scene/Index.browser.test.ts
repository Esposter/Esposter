import type { Scene } from "three";

import QuestBeamScene from "#src/components/Quest/Beam/Scene/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { Mesh, Vector3 } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("questBeamScene", () => {
  test("the beam's mesh attaches to the canvas's scene at the objective and detaches when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the beam's attach can be counted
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
            h(QuestBeamScene, { origin: new Vector3(), position: { x: 0, z: 0 } }),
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
