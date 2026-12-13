// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { WebGPURenderer } from "three/webgpu";

import SceneObjectHost from "#src/components/SceneObjectHost.test.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { BoxGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial } from "three/webgpu";
import { assert, describe, expect, test } from "vitest";
import { nextTick } from "vue";

describe("sceneObject", () => {
  test("a keyed list of objects keeps every object across a reorder, and a removed one is detached", async () => {
    expect.hasAssertions();

    const meshes = [new Mesh(), new Mesh(), new Mesh()];
    const entries = meshes.map((object, index) => ({ key: `${index}`, object }));
    const renderer = createFakeRenderer();
    const wrapper = mount(SceneObjectHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, entries },
    });
    await flushPromises();

    await wrapper.setProps({ entries: entries.toReversed() });
    await nextTick();
    await flushPromises();

    expect(meshes.map((mesh) => mesh.parent)).not.toContain(null);

    await wrapper.setProps({ entries: entries.toReversed().slice(0, 2) });
    await nextTick();
    await flushPromises();

    expect(meshes[0]?.parent).toBeNull();
    expect(meshes[1]?.parent).not.toBeNull();
    expect(meshes[2]?.parent).not.toBeNull();
  });

  test("any object is attached, a group and an instanced mesh alike", async () => {
    expect.hasAssertions();

    // Upstream: tres #72, #446.
    const group = new Group();
    const instances = new InstancedMesh(new BoxGeometry(), new MeshBasicMaterial(), 0);
    const renderer = createFakeRenderer();
    mount(SceneObjectHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        entries: [
          { key: "", object: group },
          { key: " ", object: instances },
        ],
      },
    });
    await flushPromises();

    expect(group.parent).not.toBeNull();
    expect(instances.parent).not.toBeNull();
  });

  test("an object under a v-if detaches when the condition turns false", async () => {
    expect.hasAssertions();

    const mesh = new Mesh();
    const renderer = createFakeRenderer();
    const wrapper = mount(SceneObjectHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, mesh, visible: true },
    });
    await flushPromises();
    assert.exists(mesh.parent);

    await wrapper.setProps({ visible: false });
    await nextTick();
    await flushPromises();

    expect(mesh.parent).toBeNull();
  });

  test("an object keeps the visibility it was made with when no isVisible prop is given", async () => {
    expect.hasAssertions();

    const hidden = new Mesh();
    hidden.visible = false;
    const shown = new Mesh();
    const renderer = createFakeRenderer();
    mount(SceneObjectHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        entries: [
          { key: "", object: hidden },
          { key: " ", object: shown },
        ],
      },
    });
    await flushPromises();

    expect(hidden.visible).toBe(false);
    expect(shown.visible).toBe(true);
  });

  test("an object prop that changes attaches the object it now is, and detaches the one it was", async () => {
    expect.hasAssertions();

    const first = new Mesh();
    const second = new Mesh();
    const renderer = createFakeRenderer();
    const wrapper = mount(SceneObjectHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, mesh: first, visible: true },
    });
    await flushPromises();
    assert.exists(first.parent);

    await wrapper.setProps({ mesh: second });
    await nextTick();
    await flushPromises();

    expect(first.parent).toBeNull();

    assert.exists(second.parent);
  });

  test("an object's transform props set its initial position, and move the same object when they change", async () => {
    expect.hasAssertions();

    // Upstream: tres #791.
    const mesh = new Mesh();
    const renderer = createFakeRenderer();
    const wrapper = mount(SceneObjectHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        mesh,
        position: [0, 0, 0.1],
        visible: true,
      },
    });
    await flushPromises();

    expect(mesh.position.toArray()).toStrictEqual([0, 0, 0.1]);

    await wrapper.setProps({ position: [0, 0, -1] });
    await nextTick();
    await flushPromises();

    assert.exists(mesh.parent);

    expect(mesh.position.toArray()).toStrictEqual([0, 0, -1]);
  });
});
