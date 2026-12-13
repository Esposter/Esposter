// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { WebGPURenderer } from "three/webgpu";

import SceneRootHost from "#src/components/SceneRootHost.test.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { Object3D } from "three/webgpu";
import { assert, describe, expect, test } from "vitest";

describe("sceneRoot", () => {
  test("a piece nested in a root attaches to the root's object, not to the canvas's scene", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const root = new Object3D();
    const mesh = new Object3D();
    mount(SceneRootHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, mesh, root },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;

    expect(mesh.parent).toBe(root);
    expect(scene.getObjectById(mesh.id)).toBeUndefined();
  });
});
