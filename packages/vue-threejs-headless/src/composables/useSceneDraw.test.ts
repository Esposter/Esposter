// @vitest-environment happy-dom
import type { SceneContext } from "#src/models/SceneContext";

import { useSceneCamera } from "#src/composables/useSceneCamera";
import { useSceneDraw } from "#src/composables/useSceneDraw";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { createScenePiece } from "#src/services/createScenePiece.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { flushPromises } from "@vue/test-utils";
import { PerspectiveCamera } from "three/webgpu";
import { assert, describe, expect, test, vi } from "vitest";
import { h, nextTick, shallowRef } from "vue";

describe(useSceneDraw, () => {
  test("a replaced draw stands in for the default while its scope lives", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const visible = shallowRef(true);
    const custom = vi.fn<() => boolean>(() => true);
    let context: SceneContext | undefined;
    mountSceneHost(
      renderer,
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () =>
        h("div", [
          h(
            createScenePiece(() => {
              useSceneCamera(new PerspectiveCamera());
            }),
          ),
          visible.value
            ? h(
                createScenePiece(() => {
                  useSceneDraw(custom);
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
    context.advance();

    expect(custom).toHaveBeenCalledTimes(2);
    expect(renderer.render).not.toHaveBeenCalled();

    visible.value = false;
    await nextTick();
    context.advance();

    expect(renderer.render).toHaveBeenCalledExactlyOnceWith(expect.anything(), expect.anything());
  });

  test("a replaced draw torn down out of mount order leaves no unmounted draw running", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const firstVisible = shallowRef(true);
    const secondVisible = shallowRef(true);
    const first = vi.fn<() => boolean>(() => true);
    const second = vi.fn<() => boolean>(() => true);
    let context: SceneContext | undefined;
    mountSceneHost(
      renderer,
      { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Manual },
      () =>
        h("div", [
          h(
            createScenePiece(() => {
              useSceneCamera(new PerspectiveCamera());
            }),
          ),
          firstVisible.value
            ? h(
                createScenePiece(() => {
                  useSceneDraw(first);
                }),
              )
            : null,
          secondVisible.value
            ? h(
                createScenePiece(() => {
                  useSceneDraw(second);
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

    firstVisible.value = false;
    await nextTick();
    secondVisible.value = false;
    await nextTick();
    first.mockClear();
    second.mockClear();
    renderer.render.mockClear();
    context.advance();

    expect(first).not.toHaveBeenCalled();
    expect(second).not.toHaveBeenCalled();
    expect(renderer.render).toHaveBeenCalledExactlyOnceWith(expect.anything(), expect.anything());
  });

  test("a replaced draw that draws nothing leaves the frame owed", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const onReady = vi.fn<() => void>();
    let willDraw = false;
    let context: SceneContext | undefined;
    mountSceneHost(
      renderer,
      { onError: vi.fn<(error: unknown) => void>(), onReady, renderMode: SceneRenderMode.Manual },
      () =>
        h("div", [
          h(
            createScenePiece(() => {
              useSceneCamera(new PerspectiveCamera());
            }),
          ),
          h(
            createScenePiece(() => {
              useSceneDraw(() => willDraw);
            }),
          ),
        ]),
      (sceneContext) => {
        context = sceneContext;
      },
    );
    await flushPromises();
    assert.exists(context);

    expect(onReady).not.toHaveBeenCalled();

    willDraw = true;
    context.advance();

    expect(onReady).toHaveBeenCalledExactlyOnceWith();
  });
});
