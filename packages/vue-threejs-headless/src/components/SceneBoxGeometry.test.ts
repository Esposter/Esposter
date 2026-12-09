// @vitest-environment happy-dom
import SceneBoxGeometry from "#src/components/SceneBoxGeometry.vue";
import SceneMesh from "#src/components/SceneMesh.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { mountSceneCanvas } from "#src/services/mountSceneCanvas.test";
import { flushPromises } from "@vue/test-utils";
import { BoxGeometry, Mesh } from "three/webgpu";
import { assert, describe, expect, test, vi } from "vitest";
import { h, nextTick, shallowRef } from "vue";

describe("sceneBoxGeometry", () => {
  test("a box that unmounts disposes its geometry and empties its mesh, which no longer draws it", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const show = shallowRef(true);
    mountSceneCanvas(renderer, () => [
      h(ScenePerspectiveCamera),
      h(SceneMesh, null, () => (show.value ? h(SceneBoxGeometry) : null)),
    ]);
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);
    const geometry = mesh.geometry;
    assert.instanceOf(geometry, BoxGeometry);
    const disposed = vi.spyOn(geometry, "dispose");

    show.value = false;
    await nextTick();

    expect(disposed).toHaveBeenCalledExactlyOnceWith();
    expect(mesh.geometry).not.toBe(geometry);
  });
});
