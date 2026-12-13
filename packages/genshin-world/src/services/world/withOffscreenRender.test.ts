import type { Renderer } from "three/webgpu";

import { withOffscreenRender } from "#src/services/world/withOffscreenRender";
import { createGroundCapture, renderGroundCapture } from "genshin-engine";
import { MeshBasicMaterial, Scene, Vector3 } from "three";
import { color } from "three/tsl";
import { describe, expect, test, vi } from "vitest";

describe(withOffscreenRender, () => {
  test("a failed ground capture restores the scene, render target slice and clear alpha", () => {
    expect.hasAssertions();

    const scene = new Scene();
    const material = new MeshBasicMaterial();
    const sky = color(0);
    scene.overrideMaterial = material;
    scene.backgroundNode = sky;
    const setRenderTarget = vi.fn<Renderer["setRenderTarget"]>();
    const setClearColor = vi.fn<Renderer["setClearColor"]>();
    const renderer = {
      clear: vi.fn<Renderer["clear"]>(),
      getActiveCubeFace: () => 1,
      getActiveMipmapLevel: () => 2,
      getClearAlpha: () => 1,
      getClearColor: vi.fn<Renderer["getClearColor"]>(),
      getRenderTarget: () => null,
      render: () => {
        throw new Error("a");
      },
      setClearColor,
      setRenderTarget,
    } as unknown as Renderer;
    const capture = createGroundCapture(1, 1);
    const draw = () => {
      renderGroundCapture(renderer, scene, capture, { maxHeight: 1 }, new Vector3(), new Vector3());
    };

    expect(() => {
      withOffscreenRender(renderer, draw, scene);
    }).toThrowErrorMatchingInlineSnapshot(`[Error: a]`);
    expect(scene.overrideMaterial).toBe(material);
    expect(scene.backgroundNode).toBe(sky);
    expect(setRenderTarget).toHaveBeenLastCalledWith(null, 1, 2);
    expect(setClearColor).toHaveBeenLastCalledWith(expect.anything(), 1);

    capture.renderTarget.dispose();
    capture.material.dispose();
    material.dispose();
  });
});
