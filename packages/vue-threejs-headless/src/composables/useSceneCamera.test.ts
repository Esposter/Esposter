// @vitest-environment happy-dom
import type { SceneContext } from "#src/models/SceneContext";

import { useSceneCamera } from "#src/composables/useSceneCamera";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { createScenePiece } from "#src/services/createScenePiece.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { flushPromises } from "@vue/test-utils";
import { PerspectiveCamera } from "three/webgpu";
import { assert, describe, expect, onTestFinished, test, vi } from "vitest";
import { h, shallowRef } from "vue";

describe(useSceneCamera, () => {
  test("a camera piece is the active camera while mounted, and the previous one is restored after", async () => {
    expect.hasAssertions();

    const first = new PerspectiveCamera();
    const second = new PerspectiveCamera();
    const secondVisible = shallowRef(true);
    let context: SceneContext | undefined;
    mountSceneHost(
      createFakeRenderer(),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () =>
        h("div", [
          h(
            createScenePiece(() => {
              useSceneCamera(first);
            }),
          ),
          secondVisible.value
            ? h(
                createScenePiece(() => {
                  useSceneCamera(second);
                }),
              )
            : null,
        ]),
      (sceneContext) => {
        context = sceneContext;
      },
    );
    await flushPromises();
    assert.exists(context);

    expect(context.camera.value).toBe(second);

    secondVisible.value = false;
    await flushPromises();

    expect(context.camera.value).toBe(first);
  });

  test("a resize sets the size, every camera's aspect, and draws in the same tick", async () => {
    expect.hasAssertions();

    let reportResize: ((entries: ResizeObserverEntry[]) => void) | undefined;
    class ResizeObserverStub {
      constructor(callback: (entries: ResizeObserverEntry[]) => void) {
        reportResize = callback;
      }
      disconnect() {}
      observe() {}
    }
    vi.stubGlobal("ResizeObserver", ResizeObserverStub);
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const renderer = createFakeRenderer();
    const camera = new PerspectiveCamera();
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual }, () =>
      h(
        createScenePiece(() => {
          useSceneCamera(camera);
        }),
      ),
    );
    await flushPromises();
    const drawsBeforeResize = renderer.render.mock.calls.length;

    reportResize?.([{ contentRect: { height: 480, width: 640 } } as ResizeObserverEntry]);

    expect(renderer.setSize).toHaveBeenLastCalledWith(640, 480, false);
    expect(camera.aspect).toBe(640 / 480);
    expect(renderer.render).toHaveBeenCalledTimes(drawsBeforeResize + 1);

    reportResize?.([{ contentRect: { height: 0, width: 640 } } as ResizeObserverEntry]);

    expect(camera.aspect).toBe(640 / 480);
  });
});
