// @vitest-environment happy-dom
import SceneDirectionalLight from "#src/components/SceneDirectionalLight.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { mountSceneCanvas } from "#src/services/mountSceneCanvas.test";
import { flushPromises } from "@vue/test-utils";
import { DirectionalLight } from "three/webgpu";
import { assert, describe, expect, test, vi } from "vitest";
import { h, nextTick, shallowRef } from "vue";

describe("sceneDirectionalLight", () => {
  test("a changed intensity and position reach the light", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const intensity = shallowRef(0);
    const position = shallowRef<readonly [number, number, number]>([0, 0, 0]);
    mountSceneCanvas(renderer, () => [
      h(ScenePerspectiveCamera),
      h(SceneDirectionalLight, { intensity: intensity.value, position: position.value }),
    ]);
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const light = scene.getObjectByProperty("type", "DirectionalLight");
    assert.instanceOf(light, DirectionalLight);

    intensity.value = 0.1;
    position.value = [0, 0, 0.1];
    await nextTick();

    expect(light.intensity).toBe(0.1);
    expect(light.position.toArray()).toStrictEqual([0, 0, 0.1]);
  });

  test("a light that unmounts disposes its shadow", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const show = shallowRef(true);
    mountSceneCanvas(renderer, () => [
      h(ScenePerspectiveCamera),
      show.value ? h(SceneDirectionalLight, { intensity: 0 }) : null,
    ]);
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const light = scene.getObjectByProperty("type", "DirectionalLight");
    assert.instanceOf(light, DirectionalLight);
    const disposed = vi.spyOn(light.shadow, "dispose");

    show.value = false;
    await nextTick();

    expect(disposed).toHaveBeenCalledExactlyOnceWith();
  });
});
