// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { WebGPURenderer } from "three/webgpu";

import SceneBoxGeometryHost from "#src/components/SceneBoxGeometryHost.test.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { BoxGeometry, BufferGeometry, Mesh } from "three/webgpu";
import { assert, describe, expect, test, vi } from "vitest";
import { nextTick } from "vue";

describe("sceneBoxGeometry", () => {
  test("a box that unmounts gives its mesh back the geometry it held before, and disposes its own box", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const handed = new BufferGeometry();
    const wrapper = mount(SceneBoxGeometryHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, geometry: handed, show: true, width: 0.1 },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);
    const box = mesh.geometry;
    assert.instanceOf(box, BoxGeometry);
    const disposed = vi.spyOn(box, "dispose");
    const handedDisposed = vi.spyOn(handed, "dispose");

    await wrapper.setProps({ show: false });
    await nextTick();

    expect(mesh.geometry).toBe(handed);

    expect(disposed).toHaveBeenCalledExactlyOnceWith();
    expect(handedDisposed).not.toHaveBeenCalled();
  });

  test("a box that unmounts leaves alone a geometry the parent handed in while it was mounted", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const wrapper = mount(SceneBoxGeometryHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, show: true, width: 0.1 },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);

    const handed = new BufferGeometry();
    await wrapper.setProps({ geometry: handed });
    await nextTick();

    expect(mesh.geometry).toBe(handed);

    await wrapper.setProps({ show: false });
    await nextTick();

    expect(mesh.geometry).toBe(handed);
  });

  test("a box piece rebuilds its geometry when its size changes, and releases the one it replaces", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const wrapper = mount(SceneBoxGeometryHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, show: true, width: 0 },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);
    const replaced = mesh.geometry;
    assert.instanceOf(replaced, BoxGeometry);
    const disposed = vi.spyOn(replaced, "dispose");

    await wrapper.setProps({ width: 0.1 });
    await nextTick();

    assert.instanceOf(mesh.geometry, BoxGeometry);

    expect(mesh.geometry).not.toBe(replaced);
    expect(mesh.geometry.parameters.width).toBe(0.1);
    expect(disposed).toHaveBeenCalledExactlyOnceWith();
  });
});
