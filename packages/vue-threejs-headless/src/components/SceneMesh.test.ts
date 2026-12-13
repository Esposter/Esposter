// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { WebGPURenderer } from "three/webgpu";

import SceneMeshHost from "#src/components/SceneMeshHost.test.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { BoxGeometry, Mesh, MeshBasicMaterial } from "three/webgpu";
import { assert, describe, expect, test, vi } from "vitest";
import { nextTick } from "vue";

describe("sceneMesh", () => {
  test("a mesh piece never disposes the geometry or material it is handed", async () => {
    expect.hasAssertions();

    const geometry = new BoxGeometry();
    const material = new MeshBasicMaterial();
    const geometryDisposed = vi.spyOn(geometry, "dispose");
    const materialDisposed = vi.spyOn(material, "dispose");
    const renderer = createFakeRenderer();
    const wrapper = mount(SceneMeshHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, geometry, material, show: true },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);

    expect(mesh.geometry).toBe(geometry);
    expect(mesh.material).toBe(material);

    await wrapper.setProps({ show: false });
    await nextTick();

    expect(geometryDisposed).not.toHaveBeenCalled();
    expect(materialDisposed).not.toHaveBeenCalled();
  });

  test("a withdrawn geometry or material is no longer drawn, and is not disposed", async () => {
    expect.hasAssertions();

    const geometry = new BoxGeometry();
    const material = new MeshBasicMaterial();
    const geometryDisposed = vi.spyOn(geometry, "dispose");
    const materialDisposed = vi.spyOn(material, "dispose");
    const renderer = createFakeRenderer();
    const wrapper = mount(SceneMeshHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, geometry, material, show: true },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);

    await wrapper.setProps({ geometry: undefined, material: undefined });
    await nextTick();

    expect(mesh.geometry).not.toBe(geometry);
    expect(mesh.material).not.toBe(material);
    expect(geometryDisposed).not.toHaveBeenCalled();
    expect(materialDisposed).not.toHaveBeenCalled();
  });

  test("a mesh piece casts and receives the shadows it is told to, and neither by default", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    mount(SceneMeshHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, isCastingShadow: true, show: true },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);

    expect(mesh.castShadow).toBe(true);
    expect(mesh.receiveShadow).toBe(false);
  });

  test("a mesh piece draws with the user data it is handed", async () => {
    expect.hasAssertions();

    const userData = { surface: "surface" };
    const renderer = createFakeRenderer();
    mount(SceneMeshHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, show: true, userData },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);

    expect(mesh.userData).toBe(userData);
  });
});
