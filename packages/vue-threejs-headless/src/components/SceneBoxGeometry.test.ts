// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { WebGPURenderer } from "three/webgpu";

import SceneBoxGeometryHost from "#src/components/SceneBoxGeometryHost.test.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { BoxGeometry, BufferGeometry, Mesh } from "three/webgpu";
import { assert, describe, expect, onTestFinished, test, vi } from "vitest";
import { nextTick } from "vue";

describe("sceneBoxGeometry", () => {
  test("a box that unmounts leaves its mesh an empty geometry, which is disposed with the piece", async () => {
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
    const disposed = vi.spyOn(BufferGeometry.prototype, "dispose");
    onTestFinished(() => {
      disposed.mockRestore();
    });

    await wrapper.setProps({ show: false });
    await nextTick();

    assert.notInstanceOf(mesh.geometry, BoxGeometry);

    expect(disposed.mock.contexts).toContain(mesh.geometry);
  });

  test("a box that unmounts disposes its geometry and empties its mesh, which no longer draws it", async () => {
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
    const geometry = mesh.geometry;
    assert.instanceOf(geometry, BoxGeometry);
    const disposed = vi.spyOn(geometry, "dispose");

    await wrapper.setProps({ show: false });
    await nextTick();

    expect(disposed).toHaveBeenCalledExactlyOnceWith();
    expect(mesh.geometry).not.toBe(geometry);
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
