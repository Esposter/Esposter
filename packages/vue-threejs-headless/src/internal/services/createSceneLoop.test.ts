// @vitest-environment happy-dom
import type { SceneRegistry } from "#src/internal/models/SceneRegistry";
import type { SceneSize } from "#src/models/SceneSize";
import type { WebGPURenderer } from "three/webgpu";

import { createSceneLoop } from "#src/internal/services/createSceneLoop";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { PerspectiveCamera, Scene } from "three/webgpu";
import { describe, expect, test, vi } from "vitest";
import { shallowRef } from "vue";

const createRegistry = (camera: PerspectiveCamera): SceneRegistry => ({
  camera: shallowRef(camera),
  cameras: new Set(),
  draws: [],
  frames: [],
  framesDrawn: new Set(),
});

describe(createSceneLoop, () => {
  // Upstream: tres #607. A callback that unmounts a later piece must not leave that piece's callback to run this frame
  test("a frame callback an earlier callback removed this frame does not run", () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const registry = createRegistry(new PerspectiveCamera());
    const later = vi.fn<() => void>();
    const laterEntry = { callback: later, priority: 1 };
    registry.frames = [
      {
        callback: () => {
          registry.frames = registry.frames.filter((entry) => entry !== laterEntry);
        },
        priority: 0,
      },
      laterEntry,
    ];
    const size: SceneSize = { height: 0, pixelRatio: 1, width: 0 };
    const loop = createSceneLoop(
      renderer as unknown as WebGPURenderer,
      new Scene(),
      registry,
      size,
      { onError: vi.fn<(error: unknown) => void>() },
      SceneRenderMode.Manual,
    );

    loop.resize({ height: 1, width: 1 });
    loop.advance();

    expect(later).not.toHaveBeenCalled();
  });

  // A paused canvas mounts with no area and gets it from a resize, with no frame after it.
  // The resize's own draw owes the ready signal
  test("a manual canvas that gains area by a resize signals ready with no frame after it", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const registry = createRegistry(new PerspectiveCamera());
    const onReady = vi.fn<() => void>();
    const size: SceneSize = { height: 0, pixelRatio: 1, width: 0 };
    const loop = createSceneLoop(
      renderer as unknown as WebGPURenderer,
      new Scene(),
      registry,
      size,
      { onError: vi.fn<(error: unknown) => void>(), onReady },
      SceneRenderMode.Manual,
    );

    await loop.begin();

    expect(loop.resize({ height: 0, width: 0 })).toBe(false);
    expect(onReady).not.toHaveBeenCalled();

    expect(loop.resize({ height: 1, width: 1 })).toBe(true);

    loop.redraw();

    expect(onReady).toHaveBeenCalledTimes(1);
  });

  // A canvas hidden for a while must not hand its first visible frame the whole gap as one step
  test("the first frame after the canvas had no area carries no delta", () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const registry = createRegistry(new PerspectiveCamera());
    const deltas: number[] = [];
    registry.frames.push({
      callback: ({ delta }) => {
        deltas.push(delta);
      },
      priority: 0,
    });
    const size: SceneSize = { height: 0, pixelRatio: 1, width: 0 };
    const loop = createSceneLoop(
      renderer as unknown as WebGPURenderer,
      new Scene(),
      registry,
      size,
      { onError: vi.fn<(error: unknown) => void>() },
      SceneRenderMode.Manual,
    );
    const now = vi.spyOn(performance, "now");

    loop.resize({ height: 1, width: 1 });
    now.mockReturnValue(1000);
    loop.advance();
    now.mockReturnValue(2000);
    loop.advance();
    loop.resize({ height: 0, width: 0 });
    now.mockReturnValue(32_000);
    loop.resize({ height: 1, width: 1 });
    loop.advance();
    now.mockRestore();

    expect(deltas).toStrictEqual([0, 1, 0]);
  });
});
