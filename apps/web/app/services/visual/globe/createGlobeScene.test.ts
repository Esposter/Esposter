// @vitest-environment happy-dom
import type { WebGLRenderer } from "three";

import { createGlobeScene } from "#src/services/visual/globe/createGlobeScene";
import { describe, expect, test, vi } from "vitest";

// Happy-dom has no WebGL context to draw with, so the renderer is a stand-in that records the calls the globe makes
const { renderer } = vi.hoisted(() => ({
  renderer: {
    dispose: vi.fn<() => void>(),
    forceContextLoss: vi.fn<() => void>(),
    render: vi.fn<() => void>(),
    setClearColor: vi.fn<() => void>(),
    setPixelRatio: vi.fn<() => void>(),
    setSize: vi.fn<() => void>(),
  },
}));

vi.mock(import("three"), async (importOriginal) => ({
  ...(await importOriginal()),
  // A function rather than an arrow, since the globe constructs it with `new`
  WebGLRenderer: function (this: unknown) {
    return renderer;
  } as unknown as typeof WebGLRenderer,
}));

describe(createGlobeScene, () => {
  test("disposing the globe releases its renderer's WebGL context", () => {
    expect.hasAssertions();

    const canvas = document.createElement("canvas");
    const globe = createGlobeScene(canvas, 100);
    globe.dispose();

    expect(renderer.dispose).toHaveBeenCalledExactlyOnceWith();
    expect(renderer.forceContextLoss).toHaveBeenCalledExactlyOnceWith();
  });
});
