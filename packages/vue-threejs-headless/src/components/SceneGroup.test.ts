// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { WebGPURenderer } from "three/webgpu";

import SceneGroupHost from "#src/components/SceneGroupHost.test.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { BoxGeometry, Mesh, MeshStandardMaterial } from "three/webgpu";
import { assert, describe, expect, test } from "vitest";
import { nextTick } from "vue";

describe("sceneGroup", () => {
  test("a mesh nested in a group attaches to it, and the pieces under the mesh set its geometry and material", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const position = [0, 0, 0.1] as const;
    mount(SceneGroupHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, material: true, position, width: 0 },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);

    expect(mesh.parent?.type).toBe("Group");
    expect(mesh.parent?.position.toArray()).toStrictEqual(position);

    assert.instanceOf(mesh.geometry, BoxGeometry);
    assert.instanceOf(mesh.material, MeshStandardMaterial);
  });

  test("a group marks itself with the user data it is given", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const userData = { family: "ground" };
    mount(SceneGroupHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, userData, width: 1 },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);

    expect(mesh.parent?.userData).toStrictEqual(userData);
  });

  test("a group follows a change of the user data it is given", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const wrapper = mount(SceneGroupHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, userData: { family: "ground" }, width: 1 },
    });
    await flushPromises();

    await wrapper.setProps({ userData: { family: "sky" } });
    await nextTick();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);

    expect(mesh.parent?.userData).toStrictEqual({ family: "sky" });
  });

  test("a group falls back to the user data it is made with when the user data it is given is withdrawn", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const wrapper = mount(SceneGroupHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, userData: { family: "ground" }, width: 1 },
    });
    await flushPromises();

    await wrapper.setProps({ userData: undefined });
    await nextTick();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);

    expect(mesh.parent?.userData).toStrictEqual({});
  });

  test("a group and the mesh under it are drawn when no isVisible prop is given", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    mount(SceneGroupHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, width: 0.1 },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);

    expect(mesh.parent?.visible).toBe(true);
    expect(mesh.visible).toBe(true);
  });
});
