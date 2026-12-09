// @vitest-environment happy-dom
import SceneObject from "#src/components/SceneObject.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { mountSceneCanvas } from "#src/services/mountSceneCanvas.test";
import { flushPromises } from "@vue/test-utils";
import { BoxGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial } from "three/webgpu";
import { assert, describe, expect, test } from "vitest";
import { h, nextTick, shallowRef } from "vue";

describe("sceneObject", () => {
  test("a keyed list of objects keeps every object across a reorder, and a removed one is detached", async () => {
    expect.hasAssertions();

    const meshes = [new Mesh(), new Mesh(), new Mesh()];
    const entries = shallowRef(meshes.map((object, index) => ({ key: `${index}`, object })));
    const renderer = createFakeRenderer();
    mountSceneCanvas(renderer, () => [
      h(ScenePerspectiveCamera),
      ...entries.value.map(({ key, object }) => h(SceneObject, { key, object })),
    ]);
    await flushPromises();

    entries.value = entries.value.toReversed();
    await nextTick();
    await flushPromises();

    expect(meshes.map((mesh) => mesh.parent)).not.toContain(null);

    entries.value = entries.value.slice(0, 2);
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
    const instances = new InstancedMesh(new BoxGeometry(), new MeshBasicMaterial(), 2);
    const renderer = createFakeRenderer();
    mountSceneCanvas(renderer, () => [
      h(ScenePerspectiveCamera),
      h(SceneObject, { object: group }),
      h(SceneObject, { object: instances }),
    ]);
    await flushPromises();

    expect(group.parent).not.toBeNull();
    expect(instances.parent).not.toBeNull();
  });

  test("an object under a v-if detaches when the condition turns false", async () => {
    expect.hasAssertions();

    const mesh = new Mesh();
    const visible = shallowRef(true);
    const renderer = createFakeRenderer();
    mountSceneCanvas(renderer, () => [
      h(ScenePerspectiveCamera),
      visible.value ? h(SceneObject, { object: mesh }) : null,
    ]);
    await flushPromises();
    assert.exists(mesh.parent);

    visible.value = false;
    await nextTick();
    await flushPromises();

    expect(mesh.parent).toBeNull();
  });

  test("an object's transform props set its initial position, and move the same object when they change", async () => {
    expect.hasAssertions();

    // Upstream: tres #791.
    const mesh = new Mesh();
    const position = shallowRef<readonly [number, number, number]>([0, 0, 0.1]);
    const renderer = createFakeRenderer();
    mountSceneCanvas(renderer, () => [
      h(ScenePerspectiveCamera),
      h(SceneObject, { object: mesh, position: position.value }),
    ]);
    await flushPromises();

    expect(mesh.position.toArray()).toStrictEqual([0, 0, 0.1]);

    position.value = [0, 0, -1];
    await nextTick();
    await flushPromises();

    assert.exists(mesh.parent);

    expect(mesh.position.toArray()).toStrictEqual([0, 0, -1]);
  });
});
