// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { WebGPURenderer } from "three/webgpu";

import SceneCanvas from "#src/components/SceneCanvas.vue";
import SceneCanvasHost from "#src/components/SceneCanvasHost.test.vue";
import SceneCanvasStaticHost from "#src/components/SceneCanvasStaticHost.test.vue";
import { SceneRenderMode } from "#src/models/SceneRenderMode";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { createResizeObserverStub } from "#src/services/createResizeObserverStub.test";
import { flushPromises, mount } from "@vue/test-utils";
import { assert, describe, expect, onTestFinished, test, vi } from "vitest";

describe("sceneCanvas", () => {
  test("its pieces mount once the renderer is ready, and ready is emitted", async () => {
    expect.hasAssertions();

    const initialization = Promise.withResolvers<void>();
    const ready = Promise.withResolvers<void>();
    const renderer = createFakeRenderer(initialization.promise);
    const record = vi.fn<() => void>(ready.resolve);
    const wrapper = mount(SceneCanvasHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        record,
        renderMode: SceneRenderMode.Manual,
      },
    });
    await flushPromises();

    expect(record).not.toHaveBeenCalled();

    initialization.resolve();
    await ready.promise;

    expect(record).toHaveBeenCalledExactlyOnceWith();
    expect(renderer.render).toHaveBeenCalledTimes(1);
    expect(wrapper.find("canvas").exists()).toBe(true);
  });

  test("a renderer that fails to be made is reported through the error event", async () => {
    expect.hasAssertions();

    const error = new Error(" ");
    const wrapper = mount(SceneCanvas, {
      experimentalVapor: true,
      props: {
        createRenderer: () => {
          throw error;
        },
      },
    });
    await flushPromises();

    expect(wrapper.emitted("error")).toStrictEqual([[error]]);
  });

  test("a clear alpha is set on the renderer the factory made", async () => {
    expect.hasAssertions();

    // Upstream: tres #1096.
    const renderer = createFakeRenderer();
    mount(SceneCanvas, {
      experimentalVapor: true,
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
    mount(SceneCanvasStaticHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        record: () => {
          updates += 1;
        },
      },
    });
    await flushPromises();

    renderer.tick();
    renderer.tick();

    expect(renderer.render).toHaveBeenCalledTimes(2);
    expect(updates).toBe(0);
  });

  test("a changed pixel ratio range is followed on the next frame", async () => {
    expect.hasAssertions();

    const resizeObserver = createResizeObserverStub();
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    vi.stubGlobal("devicePixelRatio", 0.1);
    const renderer = createFakeRenderer();
    const wrapper = mount(SceneCanvas, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, pixelRatio: [0, 1] },
    });
    await flushPromises();
    resizeObserver.report([{ contentRect: { height: 1, width: 2 } } as ResizeObserverEntry]);
    renderer.tick();

    expect(renderer.setPixelRatio).toHaveBeenLastCalledWith(0.1);

    await wrapper.setProps({ pixelRatio: [0, 0] });
    renderer.tick();

    expect(renderer.setPixelRatio).toHaveBeenLastCalledWith(0);
  });

  test("a canvas's wrapper takes the size of its parent", async () => {
    expect.hasAssertions();

    const wrapper = mount(SceneCanvas, {
      experimentalVapor: true,
      props: { createRenderer: () => createFakeRenderer() as unknown as WebGPURenderer },
    });
    await flushPromises();

    assert.instanceOf(wrapper.element, HTMLDivElement);

    expect(wrapper.element.style.height).toBe("100%");
    expect(wrapper.element.style.width).toBe("100%");
  });
});
