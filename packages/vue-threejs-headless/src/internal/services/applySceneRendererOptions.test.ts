import type { WebGPURenderer } from "three/webgpu";

import { applySceneRendererOptions } from "#src/internal/services/applySceneRendererOptions";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { describe, expect, test } from "vitest";

describe(applySceneRendererOptions, () => {
  test("a canvas given no clear alpha clears opaque, as the TresJS canvas did", () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    applySceneRendererOptions(renderer as unknown as WebGPURenderer, {});

    expect(renderer.setClearAlpha).toHaveBeenCalledExactlyOnceWith(1);
  });

  test("a clear alpha the host gives replaces the opaque default", () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    applySceneRendererOptions(renderer as unknown as WebGPURenderer, { clearAlpha: 0 });

    expect(renderer.setClearAlpha).toHaveBeenCalledExactlyOnceWith(0);
  });
});
