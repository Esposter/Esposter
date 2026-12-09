// @vitest-environment happy-dom
import type { SceneContext } from "#src/models/SceneContext";
import type { SceneFrameCallback } from "#src/models/SceneFrameCallback";
import type { WebGPURenderer } from "three/webgpu";

import { useSceneCamera } from "#src/composables/useSceneCamera";
import { useSceneCanvas } from "#src/composables/useSceneCanvas";
import { useSceneContext } from "#src/composables/useSceneContext";
import { useSceneFrame } from "#src/composables/useSceneFrame";
import { useSceneObject } from "#src/composables/useSceneObject";
import { SceneCameraMissingError } from "#src/models/SceneCameraMissingError";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { createScenePiece } from "#src/services/createScenePiece.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { flushPromises, mount } from "@vue/test-utils";
import { BoxGeometry, Mesh, PerspectiveCamera } from "three/webgpu";
import { assert, describe, expect, test, vi } from "vitest";
import { defineComponent, effectScope, h, nextTick, shallowRef, useTemplateRef } from "vue";

const cameraPiece = (camera: PerspectiveCamera) =>
  createScenePiece(() => {
    useSceneCamera(camera);
  });

describe(useSceneCanvas, () => {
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
    mountSceneHost(createFakeRenderer(promise), { onError, renderMode: SceneRenderMode.Always }, () =>
      h(createScenePiece(pieceSetup)),
    );
    reject(error);
    await flushPromises();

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
            useSceneObject(new Mesh(geometry), { owned: [geometry] });
          }),
        ),
    );
    await flushPromises();

    wrapper.unmount();

    expect(renderer.setAnimationLoop).toHaveBeenLastCalledWith(null);
    expect(renderer.dispose).toHaveBeenCalledExactlyOnceWith();
    expect(disposeGeometry).toHaveBeenCalledExactlyOnceWith();
  });

  test("teardown in child-first order releases the loop, the renderer and each owned resource once", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const geometry = new BoxGeometry();
    const disposeGeometry = vi.spyOn(geometry, "dispose");
    const pieceScope = effectScope();
    const Piece = createScenePiece(() => {
      pieceScope.run(() => {
        useSceneObject(new Mesh(geometry), { owned: [geometry] });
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

    renderer.tick(0);
    renderer.tick(500);

    expect(onError).toHaveBeenCalledExactlyOnceWith(error);
    expect(frame).toHaveBeenCalledTimes(2);
  });

  test("a frame with no active camera draws nothing and reports SceneCameraMissingError once", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const onError = vi.fn<(error: unknown) => void>();
    mountSceneHost(renderer, { onError, renderMode: SceneRenderMode.Always });
    await flushPromises();

    renderer.tick(0);
    renderer.tick(500);

    expect(renderer.render).not.toHaveBeenCalled();
    expect(onError.mock.calls).toStrictEqual([[new SceneCameraMissingError()]]);
  });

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
    renderer.tick(0);

    expect(renderer.setAnimationLoop).toHaveBeenLastCalledWith(expect.anything());
    expect(renderer.render).toHaveBeenCalledTimes(2);
  });

  test("a frame re-renders no component", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    let hostRenders = 0;
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always }, () => {
      hostRenders += 1;
      return h(
        createScenePiece(() => {
          useSceneCamera(new PerspectiveCamera());
        }),
      );
    });
    await flushPromises();
    const rendersBeforeFrames = hostRenders;

    renderer.tick(0);
    renderer.tick(500);

    expect(hostRenders).toBe(rendersBeforeFrames);
  });
});
