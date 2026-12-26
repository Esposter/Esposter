// @vitest-environment happy-dom
import type { SceneRegistry } from "#src/internal/models/SceneRegistry";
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
  isDisposed: false,
});
// A manual loop over a fake renderer, on a box with no area that its resizes set
const createLoop = (registry: SceneRegistry, options: { onReady?: () => void } = {}) =>
  createSceneLoop(
    createFakeRenderer() as unknown as WebGPURenderer,
    new Scene(),
    registry,
    { height: 0, pixelRatio: 1, width: 0 },
    { onError: vi.fn<(error: unknown) => void>(), ...options },
    SceneRenderMode.Manual,
  );

describe(createSceneLoop, () => {
  test("after-draw readers wait through skipped and failed draws until a frame succeeds", () => {
    expect.hasAssertions();

    const registry = createRegistry(new PerspectiveCamera());
    const reader = vi.fn<() => void>();
    registry.framesDrawn.add({ callback: reader });
    const draw = vi
      .fn<() => boolean>()
      .mockReturnValueOnce(false)
      .mockImplementationOnce(() => {
        throw new Error("draw failed");
      })
      .mockReturnValue(true);
    registry.draws.push({ draw });
    const loop = createLoop(registry);
    loop.resize({ height: 1, width: 1 });
    loop.advance();
    loop.advance();

    expect(reader).not.toHaveBeenCalled();

    loop.advance();

    expect(reader).toHaveBeenCalledTimes(1);
  });

  // Upstream: tres #607. A callback that unmounts a later piece must not leave that piece's callback to run this frame
  test("a frame callback an earlier callback removed this frame does not run", () => {
    expect.hasAssertions();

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
    const loop = createLoop(registry);

    loop.resize({ height: 1, width: 1 });
    loop.advance();

    expect(later).not.toHaveBeenCalled();
  });

  // A paused canvas mounts with no area and gets it from a resize, with no frame after it.
  // The resize's own draw owes the ready signal
  test("a manual canvas that gains area by a resize signals ready with no frame after it", async () => {
    expect.hasAssertions();

    const registry = createRegistry(new PerspectiveCamera());
    const onReady = vi.fn<() => void>();
    const loop = createLoop(registry, { onReady });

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

    const registry = createRegistry(new PerspectiveCamera());
    const deltas: number[] = [];
    registry.frames.push({
      callback: ({ delta }) => {
        deltas.push(delta);
      },
      priority: 0,
    });
    const loop = createLoop(registry);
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
