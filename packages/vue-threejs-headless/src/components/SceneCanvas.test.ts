// @vitest-environment happy-dom
import type { WebGPURenderer } from "three/webgpu";

import SceneCanvas from "#src/components/SceneCanvas.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";
import { defineComponent, h } from "vue";

describe("sceneCanvas", () => {
  test("its pieces mount once the renderer is ready, and ready is emitted", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const onReady = vi.fn<() => void>();
    const wrapper = mount(SceneCanvas, {
      attrs: { onReady },
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, renderMode: SceneRenderMode.Manual },
      slots: { default: () => h(ScenePerspectiveCamera) },
    });
    await flushPromises();

    expect(onReady).toHaveBeenCalledExactlyOnceWith();
    expect(renderer.render).toHaveBeenCalledTimes(1);
    expect(wrapper.find("canvas").exists()).toBe(true);
  });

  test("a clear alpha is set on the renderer the factory made", async () => {
    expect.hasAssertions();

    // Upstream: tres #1096.
    const renderer = createFakeRenderer();
    mount(SceneCanvas, {
      props: {
        clearAlpha: 0,
        createRenderer: () => renderer as unknown as WebGPURenderer,
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();

    expect(renderer.setClearAlpha).toHaveBeenLastCalledWith(0);
  });

  test("a static scene re-renders no component on a frame", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    let updates = 0;
    const Probe = defineComponent({
      onUpdated: () => {
        updates += 1;
      },
      render: () => h(ScenePerspectiveCamera),
    });
    mount(SceneCanvas, {
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, renderMode: SceneRenderMode.Always },
      slots: { default: () => h(Probe) },
    });
    await flushPromises();

    renderer.tick();
    renderer.tick();
    renderer.tick();

    expect(renderer.render).toHaveBeenCalledTimes(3);
    expect(updates).toBe(0);
  });
});
