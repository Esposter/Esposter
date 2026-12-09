// @vitest-environment happy-dom
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { mountSceneCanvas } from "#src/services/mountSceneCanvas.test";
import { flushPromises } from "@vue/test-utils";
import { PerspectiveCamera, Vector3 } from "three/webgpu";
import { assert, describe, expect, test } from "vitest";
import { h, nextTick, shallowRef } from "vue";

describe("scenePerspectiveCamera", () => {
  test("a changed fov, near or far is set on the camera, and its projection is rebuilt", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const fov = shallowRef(50);
    const far = shallowRef(2000);
    mountSceneCanvas(renderer, () => [h(ScenePerspectiveCamera, { far: far.value, fov: fov.value })]);
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [, camera] = call;
    assert.instanceOf(camera, PerspectiveCamera);

    const drawn = camera.projectionMatrix.clone();
    fov.value = 30;
    await nextTick();

    expect(camera.fov).toBe(30);
    expect(camera.projectionMatrix.equals(drawn)).toBe(false);

    const rebuilt = camera.projectionMatrix.clone();
    far.value = 500;
    await nextTick();

    expect(camera.far).toBe(500);
    expect(camera.projectionMatrix.equals(rebuilt)).toBe(false);
  });

  test("a lookAt aims the camera at its point once, and a rotation given with it is not applied", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const rotation = shallowRef<readonly [number, number, number]>([0, 1.2, 0]);
    mountSceneCanvas(renderer, () => [
      h(ScenePerspectiveCamera, { lookAt: [0, 0, 0], position: [0, 0, 5], rotation: rotation.value }),
    ]);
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

    rotation.value = [0, -0.7, 0];
    await nextTick();
    camera.getWorldDirection(direction);

    expect(direction.x).toBeCloseTo(0);
    expect(direction.y).toBeCloseTo(0);
    expect(direction.z).toBeCloseTo(-1);
  });
});
