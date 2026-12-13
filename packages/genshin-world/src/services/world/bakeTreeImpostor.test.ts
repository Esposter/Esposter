import type { Renderer, RenderTarget } from "three/webgpu";

import { bakeTreeImpostor } from "#src/services/world/bakeTreeImpostor";
import { BoxGeometry, Color } from "three";
import { describe, expect, test } from "vitest";

describe(bakeTreeImpostor, () => {
  test("a bake whose render throws gives the renderer back its render target, clear color and clear alpha", () => {
    expect.hasAssertions();

    const CLEAR_ALPHA = 1;
    const CLEAR_COLOR = "#2f4f6f";
    let renderTarget: null | RenderTarget = null;
    let clearAlpha = CLEAR_ALPHA;
    const clearColor = new Color(CLEAR_COLOR);
    const renderer = {
      clear: () => undefined,
      getActiveCubeFace: () => 0,
      getActiveMipmapLevel: () => 0,
      getClearAlpha: () => clearAlpha,
      getClearColor: (target: Color) => target.copy(clearColor),
      getRenderTarget: () => renderTarget,
      render: () => {
        throw new Error("the render failed");
      },
      setClearColor: (color: Color, alpha: number) => {
        clearColor.copy(color);
        clearAlpha = alpha;
      },
      setRenderTarget: (target: null | RenderTarget) => {
        renderTarget = target;
      },
    } as unknown as Renderer;

    expect(() =>
      bakeTreeImpostor(renderer, new BoxGeometry(1, 1, 1), new BoxGeometry(1, 1, 1), "#8b5a2b", "#6b8e23"),
    ).toThrowErrorMatchingInlineSnapshot(`[Error: the render failed]`);

    expect(renderTarget).toBeNull();
    expect(clearAlpha).toBe(CLEAR_ALPHA);
    expect(clearColor).toStrictEqual(new Color(CLEAR_COLOR));
  });
});
