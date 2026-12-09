// @vitest-environment happy-dom
import SceneAmbientLight from "#src/components/SceneAmbientLight.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { mountSceneCanvas } from "#src/services/mountSceneCanvas.test";
import { flushPromises } from "@vue/test-utils";
import { AmbientLight } from "three/webgpu";
import { assert, describe, expect, test } from "vitest";
import { h, nextTick, shallowRef } from "vue";

describe("sceneAmbientLight", () => {
  test("a changed intensity reaches the light", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const intensity = shallowRef(0.6);
    mountSceneCanvas(renderer, () => [h(ScenePerspectiveCamera), h(SceneAmbientLight, { intensity: intensity.value })]);
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const light = scene.getObjectByProperty("type", "AmbientLight");
    assert.instanceOf(light, AmbientLight);

    expect(light.intensity).toBe(0.6);

    intensity.value = 0.25;
    await nextTick();

    expect(light.intensity).toBe(0.25);
  });
});
