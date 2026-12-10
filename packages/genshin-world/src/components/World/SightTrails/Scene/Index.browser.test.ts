import SightTrailsScene from "#src/components/World/SightTrails/Scene/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { Mesh, Scene } from "three";
import { assert, describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, ScenePerspectiveCamera, SceneRoot, useSceneContext } from "vue-threejs-headless";

describe("worldSightTrailsScene", () => {
  test("the trails piece draws into the scene its root gives it, and leaves that scene when it unmounts", async () => {
    expect.hasAssertions();

    const sightScene = new Scene();
    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's own scene once the canvas has mounted its pieces, so the trails' attach can be checked against it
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
            h(ScenePerspectiveCamera),
            h(SceneRoot, { object: sightScene }, () => [h(SightTrailsScene, { ends: [], getGroundHeight: () => 0 })]),
            h(probe),
          ]),
      }),
    );
    const canvasScene = await promise;
    const [trails] = sightScene.children;
    assert.instanceOf(trails, Mesh);

    expect(sightScene.children).toHaveLength(1);
    expect(canvasScene.getObjectById(trails.id)).toBeUndefined();

    await screen.unmount();

    expect(sightScene.children).toHaveLength(0);
  });
});
