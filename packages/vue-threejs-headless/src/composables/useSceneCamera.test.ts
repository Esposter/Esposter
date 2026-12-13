// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { ScenePieceEntry } from "#src/composables/ScenePieceEntry.test";
import type { SceneContext } from "#src/models/SceneContext";
import type { WebGPURenderer } from "three/webgpu";

import SceneCanvasComposableHost from "#src/components/SceneCanvasComposableHost.test.vue";
import SceneGroupPiece from "#src/components/SceneGroupPiece.test.vue";
import ScenePiece from "#src/components/ScenePiece.test.vue";
import { useSceneCamera } from "#src/composables/useSceneCamera";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { createResizeObserverStub } from "#src/services/createResizeObserverStub.test";
import { flushPromises, mount } from "@vue/test-utils";
import { Group, PerspectiveCamera } from "three/webgpu";
import { assert, describe, expect, onTestFinished, test, vi } from "vitest";

describe(useSceneCamera, () => {
  // Upstream: tres #383.
  test("a camera piece is the active camera while mounted, and the previous one is restored after", async () => {
    expect.hasAssertions();

    const first = new PerspectiveCamera();
    const second = new PerspectiveCamera();
    const firstPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "",
      props: {
        run: () => {
          useSceneCamera(first);
        },
      },
    };
    const secondPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: " ",
      props: {
        run: () => {
          useSceneCamera(second);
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
        pieces: [firstPiece, secondPiece],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    assert.exists(context);

    expect(context.camera.value).toBe(second);

    await wrapper.setProps({ pieces: [firstPiece] });

    expect(context.camera.value).toBe(first);
  });

  test("a camera attached after the last resize takes the canvas's aspect at attach", async () => {
    expect.hasAssertions();

    const resizeObserver = createResizeObserverStub();
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const camera = new PerspectiveCamera();
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    resizeObserver.report([{ contentRect: { height: 1, width: 2 } } as ResizeObserverEntry]);

    await wrapper.setProps({
      pieces: [
        {
          component: ScenePiece,
          key: "a",
          props: {
            run: () => {
              useSceneCamera(camera);
            },
          },
        },
      ],
    });

    expect(camera.aspect).toBe(2);
  });

  // Upstream: tres #127, #511, #848.
  test("a resize sets the size, every camera's aspect, and draws in the same tick", async () => {
    expect.hasAssertions();

    const resizeObserver = createResizeObserverStub();
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const renderer = createFakeRenderer();
    const camera = new PerspectiveCamera();
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: "a",
            props: {
              run: () => {
                useSceneCamera(camera);
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    const drawsBeforeResize = renderer.render.mock.calls.length;

    resizeObserver.report([{ contentRect: { height: 1, width: 2 } } as ResizeObserverEntry]);

    expect(renderer.setSize).toHaveBeenLastCalledWith(2, 1, false);
    expect(camera.aspect).toBe(2);
    expect(renderer.render).toHaveBeenCalledTimes(drawsBeforeResize + 1);
  });

  // Upstream: tres #263, #1047.
  test("a resize to a box with no area keeps the last size and every camera's aspect", async () => {
    expect.hasAssertions();

    // The mount box has no area too, so the renderer is never sized before the resize under test
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(0);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(0);
    onTestFinished(() => {
      vi.restoreAllMocks();
    });

    const resizeObserver = createResizeObserverStub();
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const renderer = createFakeRenderer();
    const camera = new PerspectiveCamera();
    const initialAspect = camera.aspect;
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: "a",
            props: {
              run: () => {
                useSceneCamera(camera);
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();

    resizeObserver.report([{ contentRect: { height: 0, width: 0 } } as ResizeObserverEntry]);

    expect(renderer.setSize).not.toHaveBeenCalled();
    expect(camera.aspect).toBe(initialAspect);
  });

  // Upstream: tres #727.
  test("a camera piece under a group attaches under it and is the active camera", async () => {
    expect.hasAssertions();

    const group = new Group();
    const camera = new PerspectiveCamera();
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
            component: SceneGroupPiece,
            key: "b",
            props: {
              group,
              pieces: [
                {
                  component: ScenePiece,
                  key: "a",
                  props: {
                    run: () => {
                      useSceneCamera(camera);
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
    assert.exists(context);

    expect(camera.parent).toBe(group);
    expect(context.camera.value).toBe(camera);
  });
});
