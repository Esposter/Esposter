import type { RenderTarget, Renderer } from "three/webgpu";

import { bakeTreeImpostor } from "#src/services/world/bakeTreeImpostor";
import { BoxGeometry } from "three";
import { describe, expect, test } from "vitest";

describe(bakeTreeImpostor, () => {
  test("a bake whose render throws gives the renderer back its render target and clear alpha", () => {
    expect.hasAssertions();

    const CLEAR_ALPHA = 1;
    let renderTarget: RenderTarget | null = null;
    let clearAlpha = CLEAR_ALPHA;
    const renderer = {
      clear: () => undefined,
      getActiveCubeFace: () => 0,
      getActiveMipmapLevel: () => 0,
      getClearAlpha: () => clearAlpha,
      getClearColor: () => undefined,
      getRenderTarget: () => renderTarget,
      render: () => {
        throw new Error("the render failed");
      },
      setClearColor: (_color: unknown, alpha: number) => {
        clearAlpha = alpha;
      },
      setRenderTarget: (target: RenderTarget | null) => {
        renderTarget = target;
      },
    } as unknown as Renderer;

    expect(() =>
      bakeTreeImpostor(renderer, new BoxGeometry(1, 1, 1), new BoxGeometry(1, 1, 1), "#8b5a2b", "#6b8e23"),
    ).toThrowErrorMatchingInlineSnapshot(`[Error: the render failed]`);

    expect(renderTarget).toBeNull();
    expect(clearAlpha).toBe(CLEAR_ALPHA);
  });
});
