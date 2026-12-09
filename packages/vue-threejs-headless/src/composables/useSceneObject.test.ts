// @vitest-environment happy-dom
import type { SceneContext } from "#src/models/SceneContext";
import type { PropType } from "vue";

import { useSceneGroup } from "#src/composables/useSceneGroup";
import { useSceneObject } from "#src/composables/useSceneObject";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { createScenePiece } from "#src/services/createScenePiece.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { flushPromises, mount } from "@vue/test-utils";
import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from "three/webgpu";
import { assert, describe, expect, onTestFinished, test, vi } from "vitest";
import { defineComponent, h, nextTick, shallowRef } from "vue";

describe(useSceneObject, () => {
  test("a scene piece attaches its object to the parent it is nested in", async () => {
    expect.hasAssertions();

    const group = new Group();
    const mesh = new Mesh();
    const GroupPiece = defineComponent({
      render: () => null,
      setup(_props, { slots }) {
        useSceneGroup(group);
        return () => slots.default?.();
      },
    });
    const wrapper = mountSceneHost(
      createFakeRenderer(),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () =>
        h(GroupPiece, null, {
          default: () =>
            h(
              createScenePiece(() => {
                useSceneObject(mesh);
              }),
            ),
        }),
    );
    await flushPromises();

    expect(mesh.parent).toBe(group);
    expect(wrapper.element.children).toHaveLength(1);
  });

  test("a scene piece detaches its object when its v-if turns false", async () => {
    expect.hasAssertions();

    const mesh = new Mesh();
    const visible = shallowRef(true);
    let context: SceneContext | undefined;
    mountSceneHost(
      createFakeRenderer(),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () =>
        visible.value
          ? h(
              createScenePiece(() => {
                useSceneObject(mesh);
              }),
            )
          : null,
      (sceneContext) => {
        context = sceneContext;
      },
    );
    await flushPromises();
    assert.exists(context);

    expect(mesh.parent).toBe(context.scene);

    visible.value = false;
    await nextTick();

    expect(mesh.parent).toBeNull();
  });

  test("a keyed reorder keeps every scene piece's object", async () => {
    expect.hasAssertions();

    const meshes = [new Mesh(), new Mesh(), new Mesh()];
    const ObjectPiece = defineComponent({
      props: { object: { required: true, type: Object as PropType<Mesh> } },
      render: () => null,
      setup(props) {
        useSceneObject(props.object);
      },
    });
    const entries = shallowRef(meshes.map((object, index) => ({ key: `${index}`, object })));
    let context: SceneContext | undefined;
    mountSceneHost(
      createFakeRenderer(),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () => entries.value.map(({ key, object }) => h(ObjectPiece, { key, object })),
      (sceneContext) => {
        context = sceneContext;
      },
    );
    await flushPromises();
    entries.value = entries.value.toReversed();
    await nextTick();
    assert.exists(context);

    expect(context.scene.children).toStrictEqual(meshes);
  });

  test("a scene piece mounted with no parent object throws", () => {
    expect.hasAssertions();

    const Piece = createScenePiece(() => {
      useSceneObject(new Mesh());
    });

    expect(() => mount(Piece)).toThrowErrorMatchingInlineSnapshot(
      `[SceneParentMissingError: A scene piece has no canvas or group above it]`,
    );
  });

  test("a scene piece disposes the resources it created when it unmounts", async () => {
    expect.hasAssertions();

    const visible = shallowRef(true);
    const disposeGeometry = vi.spyOn(BoxGeometry.prototype, "dispose");
    const disposeMaterial = vi.spyOn(MeshBasicMaterial.prototype, "dispose");
    onTestFinished(() => {
      vi.restoreAllMocks();
    });
    mountSceneHost(
      createFakeRenderer(),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () =>
        visible.value
          ? h(
              createScenePiece(() => {
                const geometry = new BoxGeometry();
                const material = new MeshBasicMaterial();
                useSceneObject(new Mesh(geometry, material), { owned: [geometry, material, {}] });
              }),
            )
          : null,
    );
    await flushPromises();

    visible.value = false;
    await nextTick();

    expect(disposeGeometry).toHaveBeenCalledExactlyOnceWith();
    expect(disposeMaterial).toHaveBeenCalledExactlyOnceWith();
  });

  test("a scene piece never disposes a resource handed to it", async () => {
    expect.hasAssertions();

    const visible = shallowRef(true);
    const geometry = new BoxGeometry();
    const disposeGeometry = vi.spyOn(geometry, "dispose");
    const material = new MeshBasicMaterial();
    const disposeMaterial = vi.spyOn(material, "dispose");
    mountSceneHost(
      createFakeRenderer(),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () =>
        visible.value
          ? h(
              createScenePiece(() => {
                useSceneObject(new Mesh(geometry, material), { owned: [material] });
              }),
            )
          : null,
    );
    await flushPromises();

    visible.value = false;
    await nextTick();

    expect(disposeGeometry).not.toHaveBeenCalled();
    expect(disposeMaterial).toHaveBeenCalledExactlyOnceWith();
  });
});
