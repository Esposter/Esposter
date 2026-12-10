// @vitest-environment happy-dom
import type { SceneContext } from "#src/models/SceneContext";
import type { PropType, VNode } from "vue";

import { useSceneFrame } from "#src/composables/useSceneFrame";
import { useSceneGroup } from "#src/composables/useSceneGroup";
import { useSceneObject } from "#src/composables/useSceneObject";
import { useSceneOwned } from "#src/composables/useSceneOwned";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { createScenePiece } from "#src/services/createScenePiece.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { flushPromises, mount } from "@vue/test-utils";
import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from "three/webgpu";
import { assert, describe, expect, onTestFinished, test, vi } from "vitest";
import { defineComponent, h, nextTick, shallowRef } from "vue";

describe(useSceneObject, () => {
  // Upstream: tres #160, #706.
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

  // Upstream: tres #188, #303.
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

  // Upstream: tres #284, #413, #415.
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

  // Upstream: tres #107.
  test("a scene piece mounted with no parent object throws", () => {
    expect.hasAssertions();

    const Piece = createScenePiece(() => {
      useSceneObject(new Mesh());
    });

    expect(() => mount(Piece)).toThrowErrorMatchingInlineSnapshot(
      `[SceneParentMissingError: A scene piece has no canvas or group above it]`,
    );
  });

  // Upstream: tres #682, #1065.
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
                const { own } = useSceneOwned();
                own(geometry);
                own(material);
                useSceneObject(new Mesh(geometry, material));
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
                const { own } = useSceneOwned();
                own(material);
                useSceneObject(new Mesh(geometry, material));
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

  test("a replaced object is detached and disposed, and the new one attached", async () => {
    expect.hasAssertions();

    // Upstream: tres #23, #154, #271, #366, #503, #600, #746, #1142.
    const first = new Mesh(new BoxGeometry());
    const second = new Mesh(new BoxGeometry());
    const disposeFirst = vi.spyOn(first.geometry, "dispose");
    const ObjectPiece = defineComponent({
      props: { object: { required: true, type: Object as PropType<Mesh> } },
      render: () => null,
      setup(props) {
        const { own } = useSceneOwned();
        own(props.object.geometry);
        useSceneObject(props.object);
      },
    });
    const entries = shallowRef([{ key: "a", object: first }]);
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
    assert.exists(context);

    entries.value = [{ key: "b", object: second }];
    await nextTick();

    expect(first.parent).toBeNull();
    expect(second.parent).toBe(context.scene);
    expect(disposeFirst).toHaveBeenCalledExactlyOnceWith();
  });

  test("a keyed list of 2 scene pieces keeps every object across a reorder", async () => {
    expect.hasAssertions();

    // Upstream: tres #556.
    const meshes = Array.from({ length: 2 }, () => new Mesh());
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

  test("a scene piece applies its transform props to its object", async () => {
    expect.hasAssertions();

    const mesh = new Mesh();
    const position = shallowRef<readonly [number, number, number]>([0, 0, 0.1]);
    mountSceneHost(
      createFakeRenderer(),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () =>
        h(
          createScenePiece(() => {
            useSceneObject(mesh, () => ({ position: position.value }));
          }),
        ),
    );
    await flushPromises();

    expect(mesh.position.toArray()).toStrictEqual([0, 0, 0.1]);

    position.value = [0, 0, 0.2];
    await nextTick();

    expect(mesh.position.toArray()).toStrictEqual([0, 0, 0.2]);
  });

  test("a late-loaded object attaches when it arrives", async () => {
    expect.hasAssertions();

    const mesh = new Mesh();
    const loaded = shallowRef<Mesh | undefined>();
    let context: SceneContext | undefined;
    mountSceneHost(
      createFakeRenderer(),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () =>
        h(
          createScenePiece(() => {
            useSceneObject(loaded);
          }),
        ),
      (sceneContext) => {
        context = sceneContext;
      },
    );
    await flushPromises();
    assert.exists(context);

    expect(context.scene.children).toStrictEqual([]);

    loaded.value = mesh;
    await nextTick();

    expect(context.scene.children).toStrictEqual([mesh]);
  });

  test("a load that arrives after teardown is released at once", async () => {
    expect.hasAssertions();

    const visible = shallowRef(true);
    const loaded = shallowRef<Mesh | undefined>();
    let ownLate: ReturnType<typeof useSceneOwned>["own"] | undefined;
    let context: SceneContext | undefined;
    mountSceneHost(
      createFakeRenderer(),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () =>
        visible.value
          ? h(
              createScenePiece(() => {
                const { own } = useSceneOwned();
                ownLate = own;
                useSceneObject(loaded);
              }),
            )
          : null,
      (sceneContext) => {
        context = sceneContext;
      },
    );
    await flushPromises();
    assert.exists(context);
    assert.exists(ownLate);

    visible.value = false;
    await nextTick();

    // The load the piece started finishes after its scope has ended, so its geometry is released at once and the mesh
    // Is never attached
    const geometry = new BoxGeometry();
    const disposeGeometry = vi.spyOn(geometry, "dispose");
    ownLate(geometry);
    loaded.value = new Mesh(geometry);
    await nextTick();

    expect(disposeGeometry).toHaveBeenCalledExactlyOnceWith();
    expect(context.scene.children).toStrictEqual([]);
  });

  test("a per-frame visibility flip updates no template", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const mesh = new Mesh();
    const renderTemplate = vi.fn<() => VNode>(() =>
      h(
        createScenePiece(() => {
          useSceneObject(mesh);
          useSceneFrame(() => {
            mesh.visible = !mesh.visible;
          });
        }),
      ),
    );
    mountSceneHost(
      renderer,
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always },
      renderTemplate,
    );
    await flushPromises();
    const renders = renderTemplate.mock.calls.length;

    renderer.tick();

    expect(mesh.visible).toBe(false);

    renderer.tick();

    expect(mesh.visible).toBe(true);
    expect(renderTemplate).toHaveBeenCalledTimes(renders);
  });
});
