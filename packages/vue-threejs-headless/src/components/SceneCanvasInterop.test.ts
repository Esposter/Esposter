// @vitest-environment happy-dom
import type { WebGPURenderer } from "three/webgpu";
import type { InjectionKey } from "vue";

import SceneCanvas from "#src/components/SceneCanvas.vue";
import SceneCanvasInteropProbe from "#src/components/SceneCanvasInteropProbeFixture.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";
import { defineComponent, h, vaporInteropPlugin } from "vue";

// The one mixed tree in the package: a virtual-DOM parent fills a native Vapor canvas's slot through the interop plugin
describe("sceneCanvas interop boundary", () => {
  test("a virtual-DOM parent's slot and provide reach a Vapor canvas, with no warning", async () => {
    expect.hasAssertions();

    const parentKey: InjectionKey<string> = Symbol("parentKey");
    const renderer = createFakeRenderer();
    const warn = vi.spyOn(console, "warn");
    const record = vi.fn<(value: string) => void>();
    const Parent = defineComponent({
      provide: { [parentKey]: "fromVirtualDom" },
      render: () =>
        h(
          SceneCanvas,
          { createRenderer: () => renderer as unknown as WebGPURenderer, renderMode: SceneRenderMode.Manual },
          { default: () => [h(ScenePerspectiveCamera), h(SceneCanvasInteropProbe, { parentKey, record })] },
        ),
    });
    mount(Parent, { global: { plugins: [vaporInteropPlugin] } });
    await flushPromises();

    expect(renderer.render).toHaveBeenCalledTimes(1);
    expect(record).toHaveBeenCalledExactlyOnceWith("fromVirtualDom");
    expect(warn).not.toHaveBeenCalled();
  });
});
