// @vitest-environment happy-dom
import type { SceneClock } from "#src/models/SceneClock";
import type { SceneContext } from "#src/models/SceneContext";
import type { SceneFrameCallback } from "#src/models/SceneFrameCallback";
import type { WebGPURenderer } from "three/webgpu";

import { useSceneCamera } from "#src/composables/useSceneCamera";
import { useSceneCanvas } from "#src/composables/useSceneCanvas";
import { useSceneContext } from "#src/composables/useSceneContext";
import { useSceneFrame } from "#src/composables/useSceneFrame";
import { useSceneObject } from "#src/composables/useSceneObject";
import { useSceneOwned } from "#src/composables/useSceneOwned";
import { SceneCameraMissingError } from "#src/models/SceneCameraMissingError";
import { SceneNoAreaError } from "#src/models/SceneNoAreaError";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { createResizeObserverStub } from "#src/services/createResizeObserverStub.test";
import { createScenePiece } from "#src/services/createScenePiece.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { flushPromises, mount } from "@vue/test-utils";
import { BoxGeometry, Mesh, PerspectiveCamera } from "three/webgpu";
import { assert, describe, expect, onTestFinished, test, vi } from "vitest";
import { defineComponent, effectScope, h, nextTick, shallowRef, useTemplateRef } from "vue";

const cameraPiece = (camera: PerspectiveCamera) =>
  createScenePiece(() => {
    useSceneCamera(camera);
  });

describe(useSceneCanvas, () => {
  // Upstream: tres #572, #573.
  test("every piece sets up with the renderer, because no piece mounts before the canvas is ready", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const seenRenderers: unknown[] = [];
    const Piece = createScenePiece(() => {
      seenRenderers.push(useSceneContext().renderer);
    });
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual }, () =>
      h(Piece),
    );
    await flushPromises();

    expect(seenRenderers).toStrictEqual([renderer]);
  });

  test("reading the renderer before the canvas is ready throws SceneNotReadyError", () => {
    expect.hasAssertions();

    const { promise } = Promise.withResolvers<void>();
    let context: SceneContext | undefined;
    mountSceneHost(
      createFakeRenderer(promise),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      undefined,
      (sceneContext) => {
        context = sceneContext;
      },
    );
    assert.exists(context);

    const sceneContext = context;
    assert.exists(sceneContext);

    expect(() => sceneContext.renderer).toThrowErrorMatchingInlineSnapshot(
      `[SceneNotReadyError: A scene's renderer is not ready: its canvas is not mounted, or the scene is torn down]`,
    );
  });

  // Upstream: tres #272, #883, #1216.
  test("awaits the WebGPU init before the first frame", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<void>();
    const renderer = createFakeRenderer(promise);
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always });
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
    const wrapper = mountSceneHost(renderer, { onError, renderMode: SceneRenderMode.Always }, () =>
      h(createScenePiece(pieceSetup)),
    );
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
    const Host = defineComponent({
      setup() {
        const context = useSceneCanvas(useTemplateRef<HTMLCanvasElement>("canvas"), {
          createRenderer: () => {
            throw error;
          },
          onError,
          renderMode: SceneRenderMode.Always,
        });
        return () =>
          h("div", [h("canvas", { ref: "canvas" }), context.isReady.value ? h(createScenePiece(pieceSetup)) : null]);
      },
    });
    mount(Host);

    expect(onError).toHaveBeenCalledExactlyOnceWith(error);
    expect(pieceSetup).not.toHaveBeenCalled();
  });

  test("unmounting before init resolves disposes the renderer and mounts no piece", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<void>();
    const renderer = createFakeRenderer(promise);
    const onError = vi.fn<(error: unknown) => void>();
    const pieceSetup = vi.fn<() => void>();
    const wrapper = mountSceneHost(renderer, { onError, renderMode: SceneRenderMode.Always }, () =>
      h(createScenePiece(pieceSetup)),
    );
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
    const options = { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual };
    let firstContext: SceneContext | undefined;
    let secondContext: SceneContext | undefined;
    mountSceneHost(
      first,
      options,
      () => h(cameraPiece(firstCamera)),
      (context) => {
        firstContext = context;
      },
    );
    mountSceneHost(
      second,
      options,
      () => h(cameraPiece(secondCamera)),
      (context) => {
        secondContext = context;
      },
    );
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
    const wrapper = mountSceneHost(
      renderer,
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always },
      () =>
        h(
          createScenePiece(() => {
            const { own } = useSceneOwned();
            own(geometry);
            useSceneObject(new Mesh(geometry));
          }),
        ),
    );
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
    const Piece = createScenePiece(() => {
      pieceScope.run(() => {
        const { own } = useSceneOwned();
        own(geometry);
        useSceneObject(new Mesh(geometry));
      });
    });
    const wrapper = mountSceneHost(
      renderer,
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always },
      () => h(Piece),
    );
    await flushPromises();

    pieceScope.stop();
    wrapper.unmount();

    expect(renderer.setAnimationLoop).toHaveBeenLastCalledWith(null);
    expect(renderer.dispose).toHaveBeenCalledExactlyOnceWith();
    expect(disposeGeometry).toHaveBeenCalledExactlyOnceWith();
  });

  test("a host that calls a piece composable in its own setup throws SceneParentMissingError", () => {
    expect.hasAssertions();

    const Host = defineComponent({
      setup() {
        useSceneCanvas(useTemplateRef<HTMLCanvasElement>("canvas"), {
          createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer,
          onError: vi.fn<(error: unknown) => void>(),
          renderMode: SceneRenderMode.Manual,
        });
        useSceneFrame(vi.fn<SceneFrameCallback>());
        return () => h("canvas", { ref: "canvas" });
      },
    });

    expect(() => mount(Host)).toThrowErrorMatchingInlineSnapshot(
      `[SceneParentMissingError: A scene piece has no canvas or group above it]`,
    );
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
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual }, () =>
      h(
        createScenePiece(() => {
          useSceneCamera(new PerspectiveCamera());
        }),
      ),
    );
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
    mountSceneHost(renderer, { onError, renderMode: SceneRenderMode.Always }, () =>
      h("div", [
        h(
          createScenePiece(() => {
            useSceneCamera(new PerspectiveCamera());
          }),
        ),
        h(
          createScenePiece(() => {
            useSceneFrame(frame);
          }),
        ),
      ]),
    );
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
    const onError = vi.fn<(error: unknown) => void>();
    const later = vi.fn<(clock: SceneClock) => void>();
    mountSceneHost(renderer, { onError, renderMode: SceneRenderMode.Always }, () =>
      h("div", [
        h(
          createScenePiece(() => {
            useSceneCamera(new PerspectiveCamera());
          }),
        ),
        h(
          createScenePiece(() => {
            useSceneFrame(() => {
              throw new Error(" ");
            });
          }),
        ),
        h(
          createScenePiece(() => {
            useSceneFrame(later);
          }),
        ),
      ]),
    );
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
    mountSceneHost(renderer, { onError, renderMode: SceneRenderMode.Always }, () =>
      h("div", [
        h(
          createScenePiece(() => {
            useSceneCamera(new PerspectiveCamera());
          }),
        ),
        h(
          createScenePiece(() => {
            useSceneFrame(frame);
          }),
        ),
      ]),
    );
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
    mountSceneHost(renderer, { onError, renderMode: SceneRenderMode.Always });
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
    mountSceneHost(
      renderer,
      { onError: vi.fn<(error: unknown) => void>(), onReady, renderMode: SceneRenderMode.Manual },
      () =>
        h(
          createScenePiece(() => {
            useSceneCamera(new PerspectiveCamera());
          }),
        ),
      (sceneContext) => {
        context = sceneContext;
      },
    );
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
    mountSceneHost(
      renderer,
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () =>
        h(
          createScenePiece(() => {
            useSceneCamera(new PerspectiveCamera());
          }),
        ),
      (sceneContext) => {
        context = sceneContext;
      },
    );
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
    const renderMode = shallowRef<SceneRenderMode>(SceneRenderMode.Manual);
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode }, () =>
      h(
        createScenePiece(() => {
          useSceneCamera(new PerspectiveCamera());
        }),
      ),
    );
    await flushPromises();

    renderMode.value = SceneRenderMode.Always;
    await nextTick();
    renderer.tick();

    expect(renderer.setAnimationLoop).toHaveBeenLastCalledWith(expect.anything());
    expect(renderer.render).toHaveBeenCalledTimes(2);
  });

  // Upstream: tres #33, #430, #1033.
  test("a frame re-renders no piece", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    let pieceRenders = 0;
    const Piece = defineComponent({
      render: () => {
        pieceRenders += 1;
        return null;
      },
      setup() {
        useSceneCamera(new PerspectiveCamera());
      },
    });
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always }, () =>
      h(Piece),
    );
    await flushPromises();
    const rendersBeforeFrames = pieceRenders;

    renderer.tick();
    renderer.tick();

    expect(rendersBeforeFrames).toBe(1);
    expect(pieceRenders).toBe(rendersBeforeFrames);
  });

  // Upstream: tres #765.
  test("a device pixel ratio that changes is followed on the next frame", async () => {
    expect.hasAssertions();

    const resizeObserver = createResizeObserverStub();
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const renderer = createFakeRenderer();
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always }, () =>
      h(
        createScenePiece(() => {
          useSceneCamera(new PerspectiveCamera());
        }),
      ),
    );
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
    mountSceneHost(createFakeRenderer(), { onError, renderMode: SceneRenderMode.Always });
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
    const wrapper = mountSceneHost(createFakeRenderer(), {
      onError: vi.fn<(error: unknown) => void>(),
      renderMode: SceneRenderMode.Always,
    });
    await flushPromises();

    wrapper.unmount();

    expect(resizeObserver.disconnect).toHaveBeenCalledExactlyOnceWith();
  });

  test("a remounted canvas builds a renderer of its own, and releases the first one", async () => {
    expect.hasAssertions();

    // Upstream: tres #302, #851, #1065; cientos #507.
    const first = createFakeRenderer();
    const second = createFakeRenderer();
    const options = { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always };
    const wrapper = mountSceneHost(first, options, () => h(cameraPiece(new PerspectiveCamera())));
    await flushPromises();

    wrapper.unmount();
    mountSceneHost(second, options, () => h(cameraPiece(new PerspectiveCamera())));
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
    const wrapper = mountSceneHost(renderer, { onError, renderMode: SceneRenderMode.Always }, () =>
      h(cameraPiece(new PerspectiveCamera())),
    );
    await flushPromises();

    wrapper.unmount();
    renderer.tick();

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
    const wrapper = mountSceneHost(
      createFakeRenderer(),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always },
      () => h(cameraPiece(new PerspectiveCamera())),
    );
    await flushPromises();

    wrapper.unmount();

    expect(warn).not.toHaveBeenCalled();
  });

  test("the active camera is held without deep reactivity, so the camera stays the object it was given", async () => {
    expect.hasAssertions();

    // Upstream: tres #33, #694, #778.
    const camera = new PerspectiveCamera();
    let context: SceneContext | undefined;
    mountSceneHost(
      createFakeRenderer(),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () => h(cameraPiece(camera)),
      (sceneContext) => {
        context = sceneContext;
      },
    );
    await flushPromises();
    assert.exists(context);

    expect(context.camera.value).toBe(camera);
  });

  test("a pause taken in a frame callback stops the loop before its next tick", async () => {
    expect.hasAssertions();

    // Upstream: tres #251.
    const renderer = createFakeRenderer();
    const renderMode = shallowRef<SceneRenderMode>(SceneRenderMode.Always);
    const frame = vi.fn<SceneFrameCallback>(() => {
      renderMode.value = SceneRenderMode.Manual;
    });
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode }, () =>
      h("div", [
        h(cameraPiece(new PerspectiveCamera())),
        h(
          createScenePiece(() => {
            useSceneFrame(frame);
          }),
        ),
      ]),
    );
    await flushPromises();

    renderer.tick();
    await nextTick();
    renderer.tick();

    expect(frame).toHaveBeenCalledExactlyOnceWith(expect.anything());
  });
});
