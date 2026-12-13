// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import type { WebGPURenderer } from "three/webgpu";

import ScenePerspectiveCameraHost from "#src/components/ScenePerspectiveCameraHost.test.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { flushPromises, mount } from "@vue/test-utils";
import { PerspectiveCamera, Vector3 } from "three/webgpu";
import { assert, describe, expect, test } from "vitest";
import { nextTick } from "vue";

describe("scenePerspectiveCamera", () => {
  test("a changed fov, near or far is set on the camera, and its projection is rebuilt", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const wrapper = mount(ScenePerspectiveCameraHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        far: 0,
        fov: 0.1,
        lookAt: [0, 0, 0],
        position: [0, 0, 0.1],
        rotation: [0, 0, 0],
      },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [, camera] = call;
    assert.instanceOf(camera, PerspectiveCamera);

    const drawn = camera.projectionMatrix.clone();
    await wrapper.setProps({ fov: -1 });
    await nextTick();

    expect(camera.fov).toBe(-1);
    expect(camera.projectionMatrix.equals(drawn)).toBe(false);

    const rebuilt = camera.projectionMatrix.clone();
    await wrapper.setProps({ far: -1 });
    await nextTick();

    expect(camera.far).toBe(-1);
    expect(camera.projectionMatrix.equals(rebuilt)).toBe(false);
  });

  test("a lookAt aims the camera at its point once, and a rotation given with it is not applied", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const wrapper = mount(ScenePerspectiveCameraHost, {
      experimentalVapor: true,
      props: {
        createRenderer: () => renderer as unknown as WebGPURenderer,
        far: 0,
        fov: 0.1,
        lookAt: [0, 0, 0],
        position: [0, 0, 0.1],
        rotation: [0, 0.1, 0],
      },
    });
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [, camera] = call;
    assert.instanceOf(camera, PerspectiveCamera);
    const direction = new Vector3();
    camera.getWorldDirection(direction);

    expect(direction.x).toBeCloseTo(0);
    expect(direction.y).toBeCloseTo(0);
    expect(direction.z).toBeCloseTo(-1);

    await wrapper.setProps({ rotation: [0, -1, 0] });
    await nextTick();
    camera.getWorldDirection(direction);

    expect(direction.x).toBeCloseTo(0);
    expect(direction.y).toBeCloseTo(0);
    expect(direction.z).toBeCloseTo(-1);
  });
});
