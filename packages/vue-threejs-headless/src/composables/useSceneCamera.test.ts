// @vitest-environment happy-dom
import type { SceneContext } from "#src/models/SceneContext";

import { useSceneCamera } from "#src/composables/useSceneCamera";
import { useSceneGroup } from "#src/composables/useSceneGroup";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { createResizeObserverStub } from "#src/services/createResizeObserverStub.test";
import { createScenePiece } from "#src/services/createScenePiece.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { flushPromises } from "@vue/test-utils";
import { Group, PerspectiveCamera } from "three/webgpu";
import { assert, describe, expect, onTestFinished, test, vi } from "vitest";
import { defineComponent, h, shallowRef } from "vue";

describe(useSceneCamera, () => {
  // Upstream: tres #383.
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

  test("a camera attached after the last resize takes the canvas's aspect at attach", async () => {
    expect.hasAssertions();

    const resizeObserver = createResizeObserverStub();
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const camera = new PerspectiveCamera();
    const cameraVisible = shallowRef(false);
    mountSceneHost(
      createFakeRenderer(),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () =>
        h("div", [
          cameraVisible.value
            ? h(
                createScenePiece(() => {
                  useSceneCamera(camera);
                }),
              )
            : null,
        ]),
    );
    await flushPromises();
    resizeObserver.report([{ contentRect: { height: 480, width: 640 } } as ResizeObserverEntry]);

    cameraVisible.value = true;
    await flushPromises();

    expect(camera.aspect).toBe(640 / 480);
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
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual }, () =>
      h(
        createScenePiece(() => {
          useSceneCamera(camera);
        }),
      ),
    );
    await flushPromises();
    const drawsBeforeResize = renderer.render.mock.calls.length;

    resizeObserver.report([{ contentRect: { height: 480, width: 640 } } as ResizeObserverEntry]);

    expect(renderer.setSize).toHaveBeenLastCalledWith(640, 480, false);
    expect(camera.aspect).toBe(640 / 480);
    expect(renderer.render).toHaveBeenCalledTimes(drawsBeforeResize + 1);
  });

  // Upstream: tres #263, #1047.
  test("a resize to a box with no area keeps the last size and every camera's aspect", async () => {
    expect.hasAssertions();

    const resizeObserver = createResizeObserverStub();
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const renderer = createFakeRenderer();
    const camera = new PerspectiveCamera();
    const initialAspect = camera.aspect;
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual }, () =>
      h(
        createScenePiece(() => {
          useSceneCamera(camera);
        }),
      ),
    );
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
    const GroupPiece = defineComponent({
      render: () => null,
      setup(_props, { slots }) {
        useSceneGroup(group);
        return () => slots.default?.();
      },
    });
    mountSceneHost(
      createFakeRenderer(),
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () =>
        h(GroupPiece, null, {
          default: () =>
            h(
              createScenePiece(() => {
                useSceneCamera(camera);
              }),
            ),
        }),
      (sceneContext) => {
        context = sceneContext;
      },
    );
    await flushPromises();
    assert.exists(context);

    expect(camera.parent).toBe(group);
    expect(context.camera.value).toBe(camera);
  });
});
