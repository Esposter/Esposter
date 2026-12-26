// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { SceneClock } from "#src/models/SceneClock";
import type { SceneContext } from "#src/models/SceneContext";
import type { SceneFrameCallback } from "#src/models/SceneFrameCallback";
import type { WebGPURenderer } from "three/webgpu";

import SceneCanvasComposableHost from "#src/components/SceneCanvasComposableHost.test.vue";
import ScenePiece from "#src/components/ScenePiece.test.vue";
import { useSceneCamera } from "#src/composables/useSceneCamera";
import { useSceneCanvas } from "#src/composables/useSceneCanvas";
import { useSceneContext } from "#src/composables/useSceneContext";
import { useSceneFrame } from "#src/composables/useSceneFrame";
import { useSceneObject } from "#src/composables/useSceneObject";
import { useSceneOwned } from "#src/composables/useSceneOwned";
import { SceneCameraMissingError } from "#src/models/SceneCameraMissingError";
import { SceneNoAreaError } from "#src/models/SceneNoAreaError";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createCameraPiece } from "#src/services/createCameraPiece.test";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { createResizeObserverStub } from "#src/services/createResizeObserverStub.test";
import { getSynchronizedFunction } from "@esposter/shared";
import { flushPromises, mount } from "@vue/test-utils";
import { BoxGeometry, Mesh, PerspectiveCamera } from "three/webgpu";
import { assert, describe, expect, onTestFinished, test, vi } from "vitest";
import { effectScope, nextTick, onUpdated } from "vue";

describe(useSceneCanvas, () => {
  // Upstream: tres #572, #573.
  test("every piece sets up with the renderer, because no piece mounts before the canvas is ready", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const seenRenderers: unknown[] = [];
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: "",
            props: {
              run: () => {
                seenRenderers.push(useSceneContext().renderer);
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();

    expect(seenRenderers).toStrictEqual([renderer]);
  });

  test("reading the renderer before the canvas is ready throws SceneNotReadyError", () => {
    expect.hasAssertions();

    const { promise } = Promise.withResolvers<void>();
    let context: SceneContext | undefined;
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer(promise) as unknown as WebGPURenderer,
        onContext: (sceneContext) => {
          context = sceneContext;
        },
        onError: vi.fn<(error: unknown) => void>(),
        renderMode: SceneRenderMode.Manual,
      },
    });
    assert.exists(context);

    const sceneContext = context;

    expect(() => sceneContext.renderer).toThrowErrorMatchingInlineSnapshot(
      `[SceneNotReadyError: A scene's renderer is not ready: its canvas is not mounted, or the scene is torn down]`,
    );
  });

  // Upstream: tres #272, #883, #1216.
  test("awaits the WebGPU init before the first frame", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<void>();
    const renderer = createFakeRenderer(promise);
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    expect(renderer.setAnimationLoop).not.toHaveBeenCalled();

    resolve();
    await flushPromises();

    expect(renderer.setAnimationLoop).toHaveBeenCalledExactlyOnceWith(expect.anything());
  });

  test("a failed init goes to onError, and no piece mounts", async () => {
    expect.hasAssertions();

    const error = new Error(" ");
    const { promise, reject } = Promise.withResolvers<void>();
    const onError = vi.fn<(error: unknown) => void>();
    const pieceSetup = vi.fn<() => void>();
    const renderer = createFakeRenderer(promise);
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError,
        pieces: [{ component: ScenePiece, key: "", props: { run: pieceSetup } }],
        renderMode: SceneRenderMode.Always,
      },
    });
    reject(error);
    await flushPromises();
    wrapper.unmount();

    expect(onError).toHaveBeenCalledExactlyOnceWith(error);
    expect(pieceSetup).not.toHaveBeenCalled();
    expect(renderer.dispose).toHaveBeenCalledExactlyOnceWith();
  });

  test("a createRenderer that throws goes to onError, and no piece mounts", () => {
    expect.hasAssertions();

    const error = new Error(" ");
    const onError = vi.fn<(error: unknown) => void>();
    const pieceSetup = vi.fn<() => void>();
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => {
          throw error;
        },
        onError,
        pieces: [{ component: ScenePiece, key: "", props: { run: pieceSetup } }],
        renderMode: SceneRenderMode.Always,
      },
    });

    expect(onError).toHaveBeenCalledExactlyOnceWith(error);
    expect(pieceSetup).not.toHaveBeenCalled();
  });

  test("unmounting before init resolves disposes the renderer and mounts no piece", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<void>();
    const renderer = createFakeRenderer(promise);
    const onError = vi.fn<(error: unknown) => void>();
    const pieceSetup = vi.fn<() => void>();
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError,
        pieces: [{ component: ScenePiece, key: "", props: { run: pieceSetup } }],
        renderMode: SceneRenderMode.Always,
      },
    });
    wrapper.unmount();
    resolve();
    await flushPromises();

    expect(renderer.dispose).toHaveBeenCalledExactlyOnceWith();
    expect(pieceSetup).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });

  test("two canvases do not share state", async () => {
    expect.hasAssertions();

    const first = createFakeRenderer();
    const second = createFakeRenderer();
    const firstCamera = new PerspectiveCamera();
    const secondCamera = new PerspectiveCamera();
    let firstContext: SceneContext | undefined;
    let secondContext: SceneContext | undefined;
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => first as unknown as WebGPURenderer,
        onContext: (context) => {
          firstContext = context;
        },
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [createCameraPiece(firstCamera)],
        renderMode: SceneRenderMode.Manual,
      },
    });
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => second as unknown as WebGPURenderer,
        onContext: (context) => {
          secondContext = context;
        },
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [createCameraPiece(secondCamera)],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    assert.exists(firstContext);
    assert.exists(secondContext);

    firstContext.advance();

    expect(first.render).toHaveBeenCalledTimes(2);
    expect(second.render).toHaveBeenCalledExactlyOnceWith(expect.anything(), secondCamera);
    expect(firstContext.scene).not.toBe(secondContext.scene);
  });

  // Upstream: tres #697, #1065.
  test("teardown in parent-first order releases the loop, the renderer and each owned resource once", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const geometry = new BoxGeometry();
    const disposeGeometry = vi.spyOn(geometry, "dispose");
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: "",
            props: {
              run: () => {
                const { own } = useSceneOwned();
                own(geometry);
                useSceneObject(new Mesh(geometry));
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    wrapper.unmount();

    expect(renderer.setAnimationLoop).toHaveBeenLastCalledWith(null);
    expect(renderer.dispose).toHaveBeenCalledExactlyOnceWith();
    expect(disposeGeometry).toHaveBeenCalledExactlyOnceWith();
  });

  // Upstream: tres #697, #1065.
  test("teardown in child-first order releases the loop, the renderer and each owned resource once", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const geometry = new BoxGeometry();
    const disposeGeometry = vi.spyOn(geometry, "dispose");
    const pieceScope = effectScope();
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: "",
            props: {
              run: () => {
                pieceScope.run(() => {
                  const { own } = useSceneOwned();
                  own(geometry);
                  useSceneObject(new Mesh(geometry));
                });
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    pieceScope.stop();
    wrapper.unmount();

    expect(renderer.setAnimationLoop).toHaveBeenLastCalledWith(null);
    expect(renderer.dispose).toHaveBeenCalledExactlyOnceWith();
    expect(disposeGeometry).toHaveBeenCalledExactlyOnceWith();
  });

  test("a host that calls a piece composable in its own setup throws SceneParentMissingError", () => {
    expect.hasAssertions();

    expect(() =>
      mount(SceneCanvasComposableHost, {
        experimentalVapor: true,
        props: {
          createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
          hostRun: () => {
            useSceneFrame(vi.fn<SceneFrameCallback>());
          },
          onError: vi.fn<(error: unknown) => void>(),
          renderMode: SceneRenderMode.Manual,
        },
      }),
    ).toThrowErrorMatchingInlineSnapshot(`[SceneParentMissingError: A scene piece has no canvas or group above it]`);
  });

  // Upstream: tres #493, #595, #1075.
  test("the first size is the content box of the canvas's parent, as a later resize reports it", async () => {
    expect.hasAssertions();

    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(3);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(4);
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      paddingBottom: "1px",
      paddingLeft: "1px",
      paddingRight: "1px",
      paddingTop: "1px",
    } as CSSStyleDeclaration);
    onTestFinished(() => {
      vi.restoreAllMocks();
    });
    const renderer = createFakeRenderer();
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [createCameraPiece(new PerspectiveCamera())],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();

    expect(renderer.setSize).toHaveBeenCalledExactlyOnceWith(2, 1, false);
  });

  // Upstream: tres #923.
  test("a frame that throws goes to onError, and the loop keeps running", async () => {
    expect.hasAssertions();

    const error = new Error(" ");
    const renderer = createFakeRenderer();
    const onError = vi.fn<(error: unknown) => void>();
    const frame = vi.fn<(clock: { delta: number; elapsed: number }) => void>().mockImplementationOnce(() => {
      throw error;
    });
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError,
        pieces: [
          createCameraPiece(new PerspectiveCamera()),
          {
            component: ScenePiece,
            key: " ",
            props: {
              run: () => {
                useSceneFrame(frame);
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    renderer.tick();
    renderer.tick();

    expect(onError).toHaveBeenCalledExactlyOnceWith(error);
    expect(frame).toHaveBeenCalledTimes(2);
    expect(renderer.render).toHaveBeenCalledTimes(2);
  });

  test("a throwing frame callback leaves the callbacks after it, and the draw, running on every frame", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const later = vi.fn<(clock: SceneClock) => void>();
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          createCameraPiece(new PerspectiveCamera()),
          {
            component: ScenePiece,
            key: "a",
            props: {
              run: () => {
                useSceneFrame(() => {
                  throw new Error(" ");
                });
              },
            },
          },
          {
            component: ScenePiece,
            key: "b",
            props: {
              run: () => {
                useSceneFrame(later);
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    renderer.tick();
    renderer.tick();

    expect(later).toHaveBeenCalledTimes(2);
    expect(renderer.render).toHaveBeenCalledTimes(2);
  });

  test("an error that a frame throws again is reported once, and a distinct one is reported too", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const onError = vi.fn<(error: unknown) => void>();
    const frame = vi
      .fn<(clock: SceneClock) => void>()
      .mockImplementationOnce(() => {
        throw new Error("a");
      })
      .mockImplementationOnce(() => {
        throw new Error("a");
      })
      .mockImplementationOnce(() => {
        throw new Error("b");
      });
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError,
        pieces: [
          createCameraPiece(new PerspectiveCamera()),
          {
            component: ScenePiece,
            key: " ",
            props: {
              run: () => {
                useSceneFrame(frame);
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    renderer.tick();
    renderer.tick();
    renderer.tick();

    expect(onError.mock.calls).toStrictEqual([[new Error("a")], [new Error("b")]]);
  });

  // Upstream: tres #190, #815, #872.
  test("a frame with no active camera draws nothing and reports SceneCameraMissingError once", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const onError = vi.fn<(error: unknown) => void>();
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError,
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    renderer.tick();
    renderer.tick();

    expect(renderer.render).not.toHaveBeenCalled();
    expect(onError.mock.calls).toStrictEqual([[new SceneCameraMissingError()]]);
  });

  // Upstream: tres #408, #980, #1109, #1285, #1286.
  test("onReady is called once, after the first drawn frame", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const calls: string[] = [];
    renderer.render.mockImplementation(() => {
      calls.push("draw");
    });
    const onReady = vi.fn<() => void>(() => {
      calls.push("ready");
    });
    let context: SceneContext | undefined;
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onContext: (sceneContext) => {
          context = sceneContext;
        },
        onError: vi.fn<(error: unknown) => void>(),
        onReady,
        pieces: [createCameraPiece(new PerspectiveCamera())],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    assert.exists(context);

    context.advance();

    expect(calls).toStrictEqual(["draw", "ready", "draw"]);
  });

  // Upstream: tres #140, #624, #639, #1078, #1139, #1331, #909; cientos #423.
  test("a manual canvas draws its owed frame on ready, and then only on advance", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    let context: SceneContext | undefined;
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onContext: (sceneContext) => {
          context = sceneContext;
        },
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [createCameraPiece(new PerspectiveCamera())],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();

    expect(renderer.render).toHaveBeenCalledTimes(1);
    expect(renderer.setAnimationLoop).not.toHaveBeenCalled();

    assert.exists(context);
    context.advance();

    expect(renderer.render).toHaveBeenCalledTimes(2);
  });

  // Upstream: tres #720, #1487.
  test("switching from manual to always owes a frame, which the loop draws", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [createCameraPiece(new PerspectiveCamera())],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();

    await wrapper.setProps({ renderMode: SceneRenderMode.Always });
    renderer.tick();

    expect(renderer.setAnimationLoop).toHaveBeenLastCalledWith(expect.anything());
    expect(renderer.render).toHaveBeenCalledTimes(2);
  });

  // Upstream: tres #33, #430, #1033.
  test("a frame re-renders no piece", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    let mounts = 0;
    let updates = 0;
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: "",
            props: {
              run: () => {
                mounts += 1;
                useSceneCamera(new PerspectiveCamera());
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
    renderer.tick();

    expect(mounts).toBe(1);
    expect(updates).toBe(0);
  });

  // Upstream: tres #765.
  test("a device pixel ratio that changes is followed on the next frame", async () => {
    expect.hasAssertions();

    const resizeObserver = createResizeObserverStub();
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const renderer = createFakeRenderer();
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [createCameraPiece(new PerspectiveCamera())],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();
    resizeObserver.report([{ contentRect: { height: 1, width: 2 } } as ResizeObserverEntry]);
    vi.stubGlobal("devicePixelRatio", 0.1);

    renderer.tick();

    expect(renderer.setPixelRatio).toHaveBeenLastCalledWith(0.1);
    expect(renderer.setSize).toHaveBeenLastCalledWith(2, 1, false);
  });

  test("a box with no area is reported once after layout, and not at mount", async () => {
    expect.hasAssertions();

    const resizeObserver = createResizeObserverStub();
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const onError = vi.fn<(error: unknown) => void>();
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
        onError,
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    expect(onError).not.toHaveBeenCalled();

    const empty = { contentRect: { height: 0, width: 0 } } as ResizeObserverEntry;
    resizeObserver.report([empty]);
    resizeObserver.report([empty]);

    expect(onError).toHaveBeenCalledTimes(1);

    assert.instanceOf(onError.mock.calls[0]?.[0], SceneNoAreaError);
  });

  // Teardown disconnects the observer the canvas is sized by, so no later resize reaches a disposed canvas
  test("teardown disconnects the resize observer", async () => {
    expect.hasAssertions();

    const resizeObserver = createResizeObserverStub();
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const renderer = createFakeRenderer();
    const onError = vi.fn<(error: unknown) => void>();
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError,
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    wrapper.unmount();

    renderer.setSize.mockClear();
    resizeObserver.report([{ contentRect: { height: 20, width: 30 } } as ResizeObserverEntry]);

    expect(resizeObserver.disconnect).toHaveBeenCalledExactlyOnceWith();
    expect(renderer.setSize).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });

  test("a remounted canvas builds a renderer of its own, and releases the first one", async () => {
    expect.hasAssertions();

    // Upstream: tres #302, #851, #1065; cientos #507.
    const first = createFakeRenderer();
    const second = createFakeRenderer();
    const onError = vi.fn<(error: unknown) => void>();
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => first as unknown as WebGPURenderer,
        onError,
        pieces: [createCameraPiece(new PerspectiveCamera())],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    wrapper.unmount();
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => second as unknown as WebGPURenderer,
        onError,
        pieces: [createCameraPiece(new PerspectiveCamera())],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    expect(first.dispose).toHaveBeenCalledExactlyOnceWith();
    expect(second.dispose).not.toHaveBeenCalled();
    expect(second.setAnimationLoop).toHaveBeenLastCalledWith(expect.anything());
  });

  test("a frame after the host is torn down draws nothing and reports nothing", async () => {
    expect.hasAssertions();

    // Upstream: tres #1002.
    const renderer = createFakeRenderer();
    const onError = vi.fn<(error: unknown) => void>();
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError,
        pieces: [
          createCameraPiece(new PerspectiveCamera()),
          {
            component: ScenePiece,
            key: " ",
            props: {
              run: () => {
                useSceneFrame(() => {
                  wrapper.unmount();
                });
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    // A tick already queued before teardown still has the callback even after setAnimationLoop(null)
    const tick = renderer.setAnimationLoop.mock.calls[0]?.[0];
    assert.exists(tick);
    renderer.tick();

    expect(renderer.dispose).toHaveBeenCalledExactlyOnceWith();

    // A changed pixel ratio would normally resize the renderer before drawing
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    vi.stubGlobal("devicePixelRatio", 0.1);
    renderer.setSize.mockClear();
    tick(performance.now());

    expect(renderer.setSize).not.toHaveBeenCalled();
    expect(renderer.render).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });

  test("mounting and unmounting a host and its pieces raises no Vue warning", async () => {
    expect.hasAssertions();

    // Upstream: tres #784, #886, #905, #1180, #1228.
    const warn = vi.spyOn(console, "warn");
    onTestFinished(() => {
      vi.restoreAllMocks();
    });
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [createCameraPiece(new PerspectiveCamera())],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    wrapper.unmount();

    expect(warn).not.toHaveBeenCalled();
  });

  test("the active camera is held without deep reactivity, so the camera stays the object it was given", async () => {
    expect.hasAssertions();

    // Upstream: tres #33, #694, #778.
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
        pieces: [createCameraPiece(camera)],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    assert.exists(context);

    expect(context.camera.value).toBe(camera);
  });

  test("a pause taken in a frame callback stops the loop before its next tick", async () => {
    expect.hasAssertions();

    // Upstream: tres #251.
    const renderer = createFakeRenderer();
    const frame = vi.fn<SceneFrameCallback>(() => {
      getSynchronizedFunction(() => wrapper.setProps({ renderMode: SceneRenderMode.Manual }))();
    });
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          createCameraPiece(new PerspectiveCamera()),
          {
            component: ScenePiece,
            key: " ",
            props: {
              run: () => {
                useSceneFrame(frame);
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();

    renderer.tick();
    await nextTick();
    renderer.tick();

    expect(frame).toHaveBeenCalledExactlyOnceWith(expect.anything());
  });
});
