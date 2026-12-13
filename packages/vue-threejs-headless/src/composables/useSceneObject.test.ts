// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { ScenePieceEntry } from "#src/composables/ScenePieceEntry.test";
import type { SceneContext } from "#src/models/SceneContext";
import type { WebGPURenderer } from "three/webgpu";

import SceneCanvasComposableHost from "#src/components/SceneCanvasComposableHost.test.vue";
import SceneGroupPiece from "#src/components/SceneGroupPiece.test.vue";
import ScenePiece from "#src/components/ScenePiece.test.vue";
import { useSceneFrame } from "#src/composables/useSceneFrame";
import { useSceneObject } from "#src/composables/useSceneObject";
import { useSceneOwned } from "#src/composables/useSceneOwned";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from "three/webgpu";
import { assert, describe, expect, onTestFinished, test, vi } from "vitest";
import { nextTick, onUpdated, shallowRef } from "vue";

describe(useSceneObject, () => {
  // Upstream: tres #160, #706.
  test("a scene piece attaches its object to the parent it is nested in", async () => {
    expect.hasAssertions();

    const group = new Group();
    const mesh = new Mesh();
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: SceneGroupPiece,
            key: "",
            props: {
              group,
              pieces: [
                {
                  component: ScenePiece,
                  key: " ",
                  props: {
                    run: () => {
                      useSceneObject(mesh);
                    },
                  },
                },
              ],
            },
          },
        ],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();

    expect(mesh.parent).toBe(group);

    assert.instanceOf(wrapper.element, HTMLDivElement);

    expect(wrapper.element.children).toHaveLength(1);
  });

  // Upstream: tres #188, #303.
  test("a scene piece detaches its object when its v-if turns false", async () => {
    expect.hasAssertions();

    const mesh = new Mesh();
    const meshPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: " ",
      props: {
        run: () => {
          useSceneObject(mesh);
        },
      },
    };
    let context: SceneContext | undefined;
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
        onContext: (sceneContext) => {
          context = sceneContext;
        },
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [meshPiece],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    assert.exists(context);

    expect(mesh.parent).toBe(context.scene);

    await wrapper.setProps({ pieces: [] });

    expect(mesh.parent).toBeNull();
  });

  // Upstream: tres #284, #413, #415.
  test("a keyed reorder keeps every scene piece's object", async () => {
    expect.hasAssertions();

    const meshes = [new Mesh(), new Mesh(), new Mesh()];
    const entries: ScenePieceEntry[] = meshes.map((mesh, index) => ({
      component: ScenePiece,
      key: `${index}`,
      props: {
        run: () => {
          useSceneObject(mesh);
        },
      },
    }));
    let context: SceneContext | undefined;
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
        onContext: (sceneContext) => {
          context = sceneContext;
        },
        onError: vi.fn<(error: unknown) => void>(),
        pieces: entries,
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    await wrapper.setProps({ pieces: entries.toReversed() });
    assert.exists(context);

    expect(context.scene.children).toStrictEqual(meshes);
  });

  // Upstream: tres #107.
  test("a scene piece mounted with no parent object throws", () => {
    expect.hasAssertions();

    expect(() =>
      mount(ScenePiece, {
        experimentalVapor: true,
        props: {
          run: () => {
            useSceneObject(new Mesh());
          },
        },
      }),
    ).toThrowErrorMatchingInlineSnapshot(`[SceneParentMissingError: A scene piece has no canvas or group above it]`);
  });

  // Upstream: tres #682, #1065.
  test("a scene piece disposes the resources it created when it unmounts", async () => {
    expect.hasAssertions();

    const disposeGeometry = vi.spyOn(BoxGeometry.prototype, "dispose");
    const disposeMaterial = vi.spyOn(MeshBasicMaterial.prototype, "dispose");
    onTestFinished(() => {
      vi.restoreAllMocks();
    });
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: " ",
            props: {
              run: () => {
                const geometry = new BoxGeometry();
                const material = new MeshBasicMaterial();
                const { own } = useSceneOwned();
                own(geometry);
                own(material);
                useSceneObject(new Mesh(geometry, material));
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();

    await wrapper.setProps({ pieces: [] });

    expect(disposeGeometry).toHaveBeenCalledExactlyOnceWith();
    expect(disposeMaterial).toHaveBeenCalledExactlyOnceWith();
  });

  test("a scene piece never disposes a resource handed to it", async () => {
    expect.hasAssertions();

    const geometry = new BoxGeometry();
    const disposeGeometry = vi.spyOn(geometry, "dispose");
    const material = new MeshBasicMaterial();
    const disposeMaterial = vi.spyOn(material, "dispose");
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: " ",
            props: {
              run: () => {
                const { own } = useSceneOwned();
                own(material);
                useSceneObject(new Mesh(geometry, material));
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();

    await wrapper.setProps({ pieces: [] });

    expect(disposeGeometry).not.toHaveBeenCalled();
    expect(disposeMaterial).toHaveBeenCalledExactlyOnceWith();
  });

  test("a replaced object is detached and disposed, and the new one attached", async () => {
    expect.hasAssertions();

    // Upstream: tres #23, #154, #271, #366, #503, #600, #746, #1142.
    const first = new Mesh(new BoxGeometry());
    const second = new Mesh(new BoxGeometry());
    const disposeFirst = vi.spyOn(first.geometry, "dispose");
    let context: SceneContext | undefined;
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
        onContext: (sceneContext) => {
          context = sceneContext;
        },
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: "a",
            props: {
              run: () => {
                const { own } = useSceneOwned();
                own(first.geometry);
                useSceneObject(first);
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    assert.exists(context);

    await wrapper.setProps({
      pieces: [
        {
          component: ScenePiece,
          key: "b",
          props: {
            run: () => {
              const { own } = useSceneOwned();
              own(second.geometry);
              useSceneObject(second);
            },
          },
        },
      ],
    });

    expect(first.parent).toBeNull();
    expect(second.parent).toBe(context.scene);
    expect(disposeFirst).toHaveBeenCalledExactlyOnceWith();
  });

  test("a keyed list of 2 scene pieces keeps every object across a reorder", async () => {
    expect.hasAssertions();

    // Upstream: tres #556.
    const meshes = Array.from({ length: 2 }, () => new Mesh());
    const entries: ScenePieceEntry[] = meshes.map((mesh, index) => ({
      component: ScenePiece,
      key: `${index}`,
      props: {
        run: () => {
          useSceneObject(mesh);
        },
      },
    }));
    let context: SceneContext | undefined;
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
        onContext: (sceneContext) => {
          context = sceneContext;
        },
        onError: vi.fn<(error: unknown) => void>(),
        pieces: entries,
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    await wrapper.setProps({ pieces: entries.toReversed() });
    assert.exists(context);

    expect(context.scene.children).toStrictEqual(meshes);
  });

  test("a scene piece applies its transform props to its object", async () => {
    expect.hasAssertions();

    const mesh = new Mesh();
    const position = shallowRef<readonly [number, number, number]>([0, 0, 0.1]);
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: " ",
            props: {
              run: () => {
                useSceneObject(mesh, () => ({ position: position.value }));
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Manual,
      },
    });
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
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
        onContext: (sceneContext) => {
          context = sceneContext;
        },
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: "c",
            props: {
              run: () => {
                useSceneObject(loaded);
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    assert.exists(context);

    expect(context.scene.children).toStrictEqual([]);

    loaded.value = mesh;
    await nextTick();

    expect(context.scene.children).toStrictEqual([mesh]);
  });

  test("a load that arrives after teardown is released at once", async () => {
    expect.hasAssertions();

    const loaded = shallowRef<Mesh | undefined>();
    let ownLate: ReturnType<typeof useSceneOwned>["own"] | undefined;
    let context: SceneContext | undefined;
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
        onContext: (sceneContext) => {
          context = sceneContext;
        },
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: "c",
            props: {
              run: () => {
                const { own } = useSceneOwned();
                ownLate = own;
                useSceneObject(loaded);
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    assert.exists(context);
    assert.exists(ownLate);

    await wrapper.setProps({ pieces: [] });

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
    let updates = 0;
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: " ",
            props: {
              run: () => {
                useSceneObject(mesh);
                useSceneFrame(() => {
                  mesh.visible = !mesh.visible;
                });
                onUpdated(() => {
                  updates += 1;
                });
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    renderer.tick();

    expect(mesh.visible).toBe(false);

    renderer.tick();

    expect(mesh.visible).toBe(true);
    expect(updates).toBe(0);
  });
});
