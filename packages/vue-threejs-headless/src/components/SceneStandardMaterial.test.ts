// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { WebGPURenderer } from "three/webgpu";

import SceneStandardMaterialHost from "#src/components/SceneStandardMaterialHost.test.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { Mesh, MeshStandardMaterial } from "three/webgpu";
import { assert, describe, expect, test } from "vitest";
import { nextTick } from "vue";

describe("sceneStandardMaterial", () => {
  test("a material that unmounts gives its mesh back the material it drew before", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const wrapper = mount(SceneStandardMaterialHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, show: false },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);
    const drawn = mesh.material;

    await wrapper.setProps({ show: true });
    await nextTick();

    assert.instanceOf(mesh.material, MeshStandardMaterial);

    await wrapper.setProps({ show: false });
    await nextTick();

    expect(mesh.material).toBe(drawn);
  });

  test("a material that unmounts leaves alone a material the parent handed in while it was mounted", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const wrapper = mount(SceneStandardMaterialHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, show: true },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);

    const handed = new MeshStandardMaterial();
    await wrapper.setProps({ handed });
    await nextTick();

    expect(mesh.material).toBe(handed);

    await wrapper.setProps({ show: false });
    await nextTick();

    expect(mesh.material).toBe(handed);
  });
});
