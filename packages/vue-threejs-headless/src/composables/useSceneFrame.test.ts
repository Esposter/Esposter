// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { ScenePieceEntry } from "#src/composables/ScenePieceEntry.test";
import type { SceneClock } from "#src/models/SceneClock";
import type { SceneContext } from "#src/models/SceneContext";
import type { WebGPURenderer } from "three/webgpu";

import SceneCanvasComposableHost from "#src/components/SceneCanvasComposableHost.test.vue";
import ScenePiece from "#src/components/ScenePiece.test.vue";
import { useSceneCamera } from "#src/composables/useSceneCamera";
import { useSceneFrame } from "#src/composables/useSceneFrame";
import { SceneCameraMissingError } from "#src/models/SceneCameraMissingError";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { takeOne } from "@esposter/shared";
import { flushPromises, mount } from "@vue/test-utils";
import { PerspectiveCamera } from "three/webgpu";
import { afterEach, assert, beforeEach, describe, expect, test, vi } from "vitest";

describe(useSceneFrame, () => {
  // The clock reads the timer, so each test controls it: a tick takes the timer's time, and advancing moves it
  beforeEach(() => {
    vi.useFakeTimers({ now: 0, toFake: ["performance"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // Upstream: tres #607, #1305, #633.
  test("frame callbacks run in registration order before the draw, with one clock per frame", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const calls: string[] = [];
    renderer.render.mockImplementation(() => {
      calls.push("draw");
    });
    const camera = new PerspectiveCamera();
    const clocks: SceneClock[][] = [[], []];
    const first = vi.fn<(clock: SceneClock) => void>((clock) => {
      calls.push("first");
      clocks[0]?.push(clock);
    });
    const second = vi.fn<(clock: SceneClock) => void>((clock) => {
      calls.push("second");
      clocks[1]?.push(clock);
    });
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
                useSceneCamera(camera);
              },
            },
          },
          {
            component: ScenePiece,
            key: " ",
            props: {
              run: () => {
                useSceneFrame(first);
              },
            },
          },
          {
            component: ScenePiece,
            key: "a",
            props: {
              run: () => {
                useSceneFrame(second);
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();
    calls.length = 0;

    renderer.tick();
    vi.advanceTimersByTime(1);
    renderer.tick();

    expect(calls).toStrictEqual(["first", "second", "draw", "first", "second", "draw"]);
    expect(clocks).toStrictEqual([
      [
        { camera, delta: 0, elapsed: 0 },
        { camera, delta: 0.001, elapsed: 0.001 },
      ],
      [
        { camera, delta: 0, elapsed: 0 },
        { camera, delta: 0.001, elapsed: 0.001 },
      ],
    ]);
  });

  test("a frame callback at a lower priority runs first, whichever piece mounted first", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const calls: string[] = [];
    renderer.render.mockImplementation(() => {
      calls.push("draw");
    });
    const camera = new PerspectiveCamera();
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
                useSceneCamera(camera);
              },
            },
          },
          {
            component: ScenePiece,
            key: "b",
            props: {
              run: () => {
                useSceneFrame(() => {
                  calls.push("default");
                });
              },
            },
          },
          {
            component: ScenePiece,
            key: " ",
            props: {
              run: () => {
                useSceneFrame(() => {
                  calls.push("first");
                }, -1);
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();
    calls.length = 0;

    renderer.tick();

    expect(calls).toStrictEqual(["first", "default", "draw"]);
  });

  // Upstream: tres #607, #633.
  test("a frame callback reads the active camera of its own canvas", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const camera = new PerspectiveCamera();
    const clocks: SceneClock[] = [];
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
                useSceneCamera(camera);
              },
            },
          },
          {
            component: ScenePiece,
            key: "c",
            props: {
              run: () => {
                useSceneFrame((clock) => {
                  clocks.push(clock);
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

    expect(clocks).toStrictEqual([{ camera, delta: 0, elapsed: 0 }]);
  });

  test("a frame callback reads no camera when none is mounted", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const onError = vi.fn<(error: unknown) => void>();
    const clocks: SceneClock[] = [];
    mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError,
        pieces: [
          {
            component: ScenePiece,
            key: "c",
            props: {
              run: () => {
                useSceneFrame((clock) => {
                  clocks.push(clock);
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

    expect(clocks).toStrictEqual([{ camera: undefined, delta: 0, elapsed: 0 }]);

    const [error] = takeOne(onError.mock.calls);

    expect(onError).toHaveBeenCalledExactlyOnceWith(error);

    assert.instanceOf(error, SceneCameraMissingError);
  });

  // Upstream: tres #202.
  test("a frame callback is removed when its scope ends", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const frame = vi.fn<(clock: SceneClock) => void>();
    const cameraPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "",
      props: {
        run: () => {
          useSceneCamera(new PerspectiveCamera());
        },
      },
    };
    const framePiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "c",
      props: {
        run: () => {
          useSceneFrame(frame);
        },
      },
    };
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [cameraPiece, framePiece],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();
    await wrapper.setProps({ pieces: [cameraPiece] });

    renderer.tick();

    expect(frame).not.toHaveBeenCalled();
  });

  test("one function registered by two pieces keeps running while the other piece is mounted", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const frame = vi.fn<(clock: SceneClock) => void>();
    // Each entry is defined once, so a change of the list keeps every piece mounted rather than remounting it
    const cameraPiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "",
      props: {
        run: () => {
          useSceneCamera(new PerspectiveCamera());
        },
      },
    };
    const firstFramePiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "d",
      props: {
        run: () => {
          useSceneFrame(frame);
        },
      },
    };
    const secondFramePiece: ScenePieceEntry = {
      component: ScenePiece,
      key: "e",
      props: {
        run: () => {
          useSceneFrame(frame);
        },
      },
    };
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [cameraPiece, firstFramePiece, secondFramePiece],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();
    await wrapper.setProps({ pieces: [cameraPiece, firstFramePiece] });

    renderer.tick();

    expect(frame).toHaveBeenCalledExactlyOnceWith(expect.anything());
  });

  test("the first frame after a manual pause carries no delta for the time the pause ran through", async () => {
    expect.hasAssertions();

    const camera = new PerspectiveCamera();

    const renderer = createFakeRenderer();
    const clocks: SceneClock[] = [];
    let context: SceneContext | undefined;
    const wrapper = mount(SceneCanvasComposableHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        onContext: (sceneContext) => {
          context = sceneContext;
        },
        onError: vi.fn<(error: unknown) => void>(),
        pieces: [
          {
            component: ScenePiece,
            key: "",
            props: {
              run: () => {
                useSceneCamera(camera);
              },
            },
          },
          {
            component: ScenePiece,
            key: "c",
            props: {
              run: () => {
                useSceneFrame((clock) => {
                  clocks.push(clock);
                });
              },
            },
          },
        ],
        renderMode: SceneRenderMode.Always,
      },
    });
    await flushPromises();
    assert.exists(context);

    renderer.tick();
    await wrapper.setProps({ renderMode: SceneRenderMode.Manual });
    vi.advanceTimersByTime(1);
    context.advance();

    expect(clocks).toStrictEqual([
      { camera, delta: 0, elapsed: 0 },
      { camera, delta: 0, elapsed: 0.001 },
    ]);
  });
});
