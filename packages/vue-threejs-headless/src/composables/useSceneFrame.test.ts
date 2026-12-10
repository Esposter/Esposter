// @vitest-environment happy-dom
import type { SceneClock } from "#src/models/SceneClock";
import type { SceneContext } from "#src/models/SceneContext";

import { useSceneCamera } from "#src/composables/useSceneCamera";
import { useSceneFrame } from "#src/composables/useSceneFrame";
import { SceneCameraMissingError } from "#src/models/SceneCameraMissingError";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { createScenePiece } from "#src/services/createScenePiece.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { flushPromises } from "@vue/test-utils";
import { PerspectiveCamera } from "three/webgpu";
import { afterEach, assert, beforeEach, describe, expect, test, vi } from "vitest";
import { h, nextTick, shallowRef } from "vue";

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
    const clocks: SceneClock[][] = [[], []];
    const first = vi.fn<(clock: SceneClock) => void>((clock) => {
      calls.push("first");
      clocks[0]?.push(clock);
    });
    const second = vi.fn<(clock: SceneClock) => void>((clock) => {
      calls.push("second");
      clocks[1]?.push(clock);
    });
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always }, () =>
      h("div", [
        h(
          createScenePiece(() => {
            useSceneCamera(new PerspectiveCamera());
          }),
        ),
        h(
          createScenePiece(() => {
            useSceneFrame(first);
          }),
        ),
        h(
          createScenePiece(() => {
            useSceneFrame(second);
          }),
        ),
      ]),
    );
    await flushPromises();
    calls.length = 0;

    renderer.tick();
    vi.advanceTimersByTime(1);
    renderer.tick();

    expect(calls).toStrictEqual(["first", "second", "draw", "first", "second", "draw"]);
    expect(clocks).toStrictEqual([
      [
        { camera: expect.any(PerspectiveCamera), delta: 0, elapsed: 0 },
        { camera: expect.any(PerspectiveCamera), delta: 0.001, elapsed: 0.001 },
      ],
      [
        { camera: expect.any(PerspectiveCamera), delta: 0, elapsed: 0 },
        { camera: expect.any(PerspectiveCamera), delta: 0.001, elapsed: 0.001 },
      ],
    ]);
  });

  // Upstream: tres #607, #633.
  test("a frame callback reads the active camera of its own canvas", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const camera = new PerspectiveCamera();
    const clocks: SceneClock[] = [];
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always }, () =>
      h("div", [
        h(
          createScenePiece(() => {
            useSceneCamera(camera);
          }),
        ),
        h(
          createScenePiece(() => {
            useSceneFrame((clock) => {
              clocks.push(clock);
            });
          }),
        ),
      ]),
    );
    await flushPromises();

    renderer.tick();

    expect(clocks).toStrictEqual([{ camera, delta: 0, elapsed: 0 }]);
  });

  test("a frame callback reads no camera when none is mounted", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const onError = vi.fn<(error: unknown) => void>();
    const clocks: SceneClock[] = [];
    mountSceneHost(renderer, { onError, renderMode: SceneRenderMode.Always }, () =>
      h(
        createScenePiece(() => {
          useSceneFrame((clock) => {
            clocks.push(clock);
          });
        }),
      ),
    );
    await flushPromises();

    renderer.tick();

    expect(clocks).toStrictEqual([{ camera: undefined, delta: 0, elapsed: 0 }]);
    expect(onError).toHaveBeenCalledExactlyOnceWith(expect.any(SceneCameraMissingError));
  });

  // Upstream: tres #202.
  test("a frame callback is removed when its scope ends", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const visible = shallowRef(true);
    const frame = vi.fn<(clock: SceneClock) => void>();
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always }, () =>
      h("div", [
        h(
          createScenePiece(() => {
            useSceneCamera(new PerspectiveCamera());
          }),
        ),
        visible.value
          ? h(
              createScenePiece(() => {
                useSceneFrame(frame);
              }),
            )
          : null,
      ]),
    );
    await flushPromises();
    visible.value = false;
    await nextTick();

    renderer.tick();

    expect(frame).not.toHaveBeenCalled();
  });

  test("one function registered by two pieces keeps running while the other piece is mounted", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const visible = shallowRef(true);
    const frame = vi.fn<(clock: SceneClock) => void>();
    // Each piece is defined once, so toggling one piece does not remount the others
    const cameraPiece = createScenePiece(() => {
      useSceneCamera(new PerspectiveCamera());
    });
    const framePiece = createScenePiece(() => {
      useSceneFrame(frame);
    });
    mountSceneHost(renderer, { onError: vi.fn<(error: unknown) => void>(), renderMode: SceneRenderMode.Always }, () =>
      h("div", [h(cameraPiece), h(framePiece), visible.value ? h(framePiece) : null]),
    );
    await flushPromises();
    visible.value = false;
    await nextTick();

    renderer.tick();

    expect(frame).toHaveBeenCalledExactlyOnceWith(expect.anything());
  });

  test("the first frame after a manual pause carries no delta for the time the pause ran through", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const renderMode = shallowRef<SceneRenderMode>(SceneRenderMode.Always);
    const clocks: SceneClock[] = [];
    let context: SceneContext | undefined;
    mountSceneHost(
      renderer,
      { onError: vi.fn<(error: unknown) => void>(), renderMode },
      () =>
        h("div", [
          h(
            createScenePiece(() => {
              useSceneCamera(new PerspectiveCamera());
            }),
          ),
          h(
            createScenePiece(() => {
              useSceneFrame((clock) => {
                clocks.push(clock);
              });
            }),
          ),
        ]),
      (sceneContext) => {
        context = sceneContext;
      },
    );
    await flushPromises();
    assert.exists(context);

    renderer.tick();
    renderMode.value = SceneRenderMode.Manual;
    await nextTick();
    vi.advanceTimersByTime(1);
    context.advance();

    expect(clocks).toStrictEqual([
      { camera: expect.any(PerspectiveCamera), delta: 0, elapsed: 0 },
      { camera: expect.any(PerspectiveCamera), delta: 0, elapsed: 0.001 },
    ]);
  });
});
