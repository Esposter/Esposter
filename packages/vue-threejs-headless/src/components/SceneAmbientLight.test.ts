// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { WebGPURenderer } from "three/webgpu";

import SceneAmbientLightHost from "#src/components/SceneAmbientLightHost.test.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { AmbientLight } from "three/webgpu";
import { assert, describe, expect, test } from "vitest";
import { nextTick } from "vue";

describe("sceneAmbientLight", () => {
  test("a changed intensity reaches the light", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const wrapper = mount(SceneAmbientLightHost, {
      experimentalVapor: true,
      props: { createRenderer: () => renderer as unknown as WebGPURenderer, intensity: 0 },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const light = scene.getObjectByProperty("type", "AmbientLight");
    assert.instanceOf(light, AmbientLight);

    expect(light.intensity).toBe(0);

    await wrapper.setProps({ intensity: 0.1 });
    await nextTick();

    expect(light.intensity).toBe(0.1);
  });
});
