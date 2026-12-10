import type { Scene } from "three";

import RealmScene from "#src/components/World/Realm/Scene/Index.vue";
import { createSceneRenderer } from "#src/services/scene/createSceneRenderer";
import { DirectionalLight, Light, Mesh } from "three";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { defineComponent, h } from "vue";
import { SceneCanvas, useSceneContext } from "vue-threejs-headless";

describe("worldRealmScene", () => {
  test("the realm's lights and its island, steward and exit attach to the canvas's scene and detach when it unmounts", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<Scene>();
    // Reads the canvas's scene once the canvas has mounted its pieces, so the realm's attaches can be counted
    const probe = defineComponent({
      setup() {
        resolve(useSceneContext().scene);
        return () => null;
      },
    });
    const screen = await render(
      defineComponent({
        setup: () => () => h(SceneCanvas, { createRenderer: createSceneRenderer }, () => [h(RealmScene), h(probe)]),
      }),
    );
    const scene = await promise;
    const lights = scene.children.filter((child) => child instanceof Light);
    const meshes = scene.children.filter((child): child is Mesh => child instanceof Mesh);

    expect(lights).toHaveLength(2);
    expect(meshes).toHaveLength(3);
    expect(lights.some((light) => light instanceof DirectionalLight)).toBe(true);

    await screen.unmount();

    expect(scene.children).toHaveLength(0);
  });
});
