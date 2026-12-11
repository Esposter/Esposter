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

describe(createSceneLoop, () => {
  // Upstream: tres #607. A callback that unmounts a later piece must not leave that piece's callback to run this frame
  test("a frame callback an earlier callback removed this frame does not run", () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const camera = new PerspectiveCamera();
    const registry: SceneRegistry = {
      camera: shallowRef(camera),
      cameras: new Set(),
      draws: [],
      frames: new Set(),
      framesDrawn: new Set(),
    };
    const later = vi.fn<() => void>();
    const laterEntry = { callback: later, priority: 1 };
    registry.frames.add({
      callback: () => {
        registry.frames.delete(laterEntry);
      },
      priority: 0,
    });
    registry.frames.add(laterEntry);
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
    const registry: SceneRegistry = {
      camera: shallowRef(new PerspectiveCamera()),
      cameras: new Set(),
      draws: [],
      frames: new Set(),
      framesDrawn: new Set(),
    };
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
});
