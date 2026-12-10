// @vitest-environment happy-dom
import SceneBoxGeometry from "#src/components/SceneBoxGeometry.vue";
import SceneGroup from "#src/components/SceneGroup.vue";
import SceneMesh from "#src/components/SceneMesh.vue";
import ScenePerspectiveCamera from "#src/components/ScenePerspectiveCamera.vue";
import SceneStandardMaterial from "#src/components/SceneStandardMaterial.vue";
import { createFakeRenderer } from "#src/services/createFakeRenderer.test";
import { mountSceneCanvas } from "#src/services/mountSceneCanvas.test";
import { flushPromises } from "@vue/test-utils";
import { BoxGeometry, Mesh, MeshStandardMaterial } from "three/webgpu";
import { assert, describe, expect, test } from "vitest";
import { h } from "vue";

describe("sceneGroup", () => {
  test("a mesh nested in a group attaches to it, and the pieces under the mesh set its geometry and material", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    const position = [0, 0, 0.1] as const;
    mountSceneCanvas(renderer, () => [
      h(ScenePerspectiveCamera),
      h(SceneGroup, { position }, () =>
        h(SceneMesh, null, () => [h(SceneBoxGeometry, { width: 0 }), h(SceneStandardMaterial, { color: "#c9a25a" })]),
      ),
    ]);
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);

    expect(mesh.parent?.type).toBe("Group");
    expect(mesh.parent?.position.toArray()).toStrictEqual(position);

    assert.instanceOf(mesh.geometry, BoxGeometry);
    assert.instanceOf(mesh.material, MeshStandardMaterial);
  });

  test("a group and the mesh under it are drawn when no isVisible prop is given", async () => {
    expect.hasAssertions();

    const renderer = createFakeRenderer();
    mountSceneCanvas(renderer, () => [
      h(ScenePerspectiveCamera),
      h(SceneGroup, null, () => h(SceneMesh, null, () => h(SceneBoxGeometry))),
    ]);
    await flushPromises();

    const [call] = renderer.render.mock.calls;
    assert.exists(call);
    const [scene] = call;
    const mesh = scene.getObjectByProperty("type", "Mesh");
    assert.instanceOf(mesh, Mesh);

    expect(mesh.parent?.visible).toBe(true);
    expect(mesh.visible).toBe(true);
  });
});
