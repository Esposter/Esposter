// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { WebGPURenderer } from "three/webgpu";

import SceneDirectionalLightHost from "#src/components/SceneDirectionalLightHost.test.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { DirectionalLight } from "three/webgpu";
import { assert, describe, expect, test, vi } from "vitest";
import { nextTick } from "vue";

describe("sceneDirectionalLight", () => {
  test("a changed intensity and position reach the light", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const wrapper = mount(SceneDirectionalLightHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        intensity: 0,
        position: [0, 0, 0],
        show: true,
      },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const light = scene.getObjectByProperty("type", "DirectionalLight");
    assert.instanceOf(light, DirectionalLight);

    await wrapper.setProps({ intensity: 0.1, position: [0, 0, 0.1] });
    await nextTick();

    expect(light.intensity).toBe(0.1);
    expect(light.position.toArray()).toStrictEqual([0, 0, 0.1]);
  });

  test("a light that unmounts disposes its shadow", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const wrapper = mount(SceneDirectionalLightHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        intensity: 0,
        position: [0, 0, 0],
        show: true,
      },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const light = scene.getObjectByProperty("type", "DirectionalLight");
    assert.instanceOf(light, DirectionalLight);
    const disposed = vi.spyOn(light.shadow, "dispose");

    await wrapper.setProps({ show: false });
    await nextTick();

    expect(disposed).toHaveBeenCalledExactlyOnceWith();
  });
});
