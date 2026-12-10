// @vitest-environment happy-dom
import type { ScenePieceEntry } from "#src/composables/ScenePieceEntry.test";
import type { SceneContext } from "#src/models/SceneContext";
import type { WebGPURenderer } from "three/webgpu";

import SceneCanvasComposableHost from "#src/composables/SceneCanvasComposableHostFixture.vue";
import ScenePiece from "#src/composables/ScenePieceFixture.vue";
import { useSceneCamera } from "#src/composables/useSceneCamera";
import { useSceneDraw } from "#src/composables/useSceneDraw";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { PerspectiveCamera } from "three/webgpu";
import { assert, describe, expect, test, vi } from "vitest";

describe(useSceneDraw, () => {
  test("a replaced draw stands in for the default while its scope lives", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const custom = vi.fn<() => boolean>(() => true);
    const cameraPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "camera",
      props: {
        run: () => {
          useSceneCamera(new PerspectiveCamera());
        },
      },
    };
    const drawPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "draw",
      props: {
        run: () => {
          useSceneDraw(custom);
        },
      },
    };
    let context: SceneContext | undefined;
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onContext: (sceneContext) => {
          context = sceneContext;
        },
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [cameraPiece, drawPiece],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    assert.exists(context);
    context.advance();

    expect(custom).toHaveBeenCalledTimes(2);
    expect(renderer.render).not.toHaveBeenCalled();

    await wrapper.setProps({ pieces: [cameraPiece] });
    context.advance();

    expect(renderer.render).toHaveBeenCalledExactlyOnceWith(expect.anything(), expect.anything());
  });

  test("a draw registered twice is removed by the piece that unmounts, so the one below it stands in", async () => {
    expect.hasAssertions();

    const shared = vi.fn<() => boolean>(() => true);
    const other = vi.fn<() => boolean>(() => true);
    // Each entry is defined once, so a change of the list keeps every piece mounted rather than remounting it
    const cameraPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "camera",
      props: {
        run: () => {
          useSceneCamera(new PerspectiveCamera());
        },
      },
    };
    const firstShared: ScenePieceEntry = {
      component: ScenePiece,
      key: "firstShared",
      props: {
        run: () => {
          useSceneDraw(shared);
        },
      },
    };
    const otherPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "other",
      props: {
        run: () => {
          useSceneDraw(other);
        },
      },
    };
    const secondShared: ScenePieceEntry = {
      component: ScenePiece,
      key: "secondShared",
      props: {
        run: () => {
          useSceneDraw(shared);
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
        pieces: [cameraPiece, firstShared, otherPiece, secondShared],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    assert.exists(context);

    await wrapper.setProps({ pieces: [cameraPiece, firstShared, otherPiece] });
    shared.mockClear();
    other.mockClear();
    context.advance();

    expect(other).toHaveBeenCalledWith();
    expect(shared).not.toHaveBeenCalled();
  });

  test("a replaced draw torn down out of mount order leaves no unmounted draw running", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const first = vi.fn<() => boolean>(() => true);
    const second = vi.fn<() => boolean>(() => true);
    const cameraPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "camera",
      props: {
        run: () => {
          useSceneCamera(new PerspectiveCamera());
        },
      },
    };
    const firstPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "first",
      props: {
        run: () => {
          useSceneDraw(first);
        },
      },
    };
    const secondPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "second",
      props: {
        run: () => {
          useSceneDraw(second);
        },
      },
    };
    let context: SceneContext | undefined;
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onContext: (sceneContext) => {
          context = sceneContext;
        },
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [cameraPiece, firstPiece, secondPiece],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    assert.exists(context);

    await wrapper.setProps({ pieces: [cameraPiece, secondPiece] });
    await wrapper.setProps({ pieces: [cameraPiece] });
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
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onContext: (sceneContext) => {
          context = sceneContext;
        },
        onError: vi.fn<(error: unknown) => void>(),
        onReady,
        pieces: [
          {
            component: ScenePiece,
            key: "camera",
            props: {
              run: () => {
                useSceneCamera(new PerspectiveCamera());
              },
            },
          },
          {
            component: ScenePiece,
            key: "draw",
            props: {
              run: () => {
                useSceneDraw(() => willDraw);
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    assert.exists(context);

    expect(onReady).not.toHaveBeenCalled();

    willDraw = true;
    context.advance();

    expect(onReady).toHaveBeenCalledExactlyOnceWith();
  });

  test("when replacers unmount out of order, the newest one still mounted stands in, never one that is gone", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const first = vi.fn<() => boolean>(() => true);
    const second = vi.fn<() => boolean>(() => true);
    // Each entry is defined once, so a change of the list keeps every piece mounted rather than remounting it
    const cameraPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "camera",
      props: {
        run: () => {
          useSceneCamera(new PerspectiveCamera());
        },
      },
    };
    const firstPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "first",
      props: {
        run: () => {
          useSceneDraw(first);
        },
      },
    };
    const secondPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "second",
      props: {
        run: () => {
          useSceneDraw(second);
        },
      },
    };
    let context: SceneContext | undefined;
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onContext: (sceneContext) => {
          context = sceneContext;
        },
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [cameraPiece, firstPiece, secondPiece],
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();
    assert.exists(context);

    await wrapper.setProps({ pieces: [cameraPiece, secondPiece] });
    await wrapper.setProps({ pieces: [cameraPiece] });
    context.advance();

    // The one call of the newest replacer is the initial frame's, before either piece unmounted
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledExactlyOnceWith();
    expect(renderer.render).toHaveBeenCalledExactlyOnceWith(expect.anything(), expect.anything());
  });
});
