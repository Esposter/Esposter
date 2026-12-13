// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import SceneStandardMaterialHost from "#src/components/SceneStandardMaterialHost.test.vue";
import { getDrawnMesh } from "#src/services/getDrawnMesh.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { MeshStandardMaterial } from "three/webgpu";
import { assert, describe, expect, test } from "vitest";
import { nextTick } from "vue";

describe("sceneStandardMaterial", () => {
  test("a material that unmounts gives its mesh back the material it drew before", async () => {
    expect.hasAssertions();

    const { renderer, wrapper } = await mountSceneHost(SceneStandardMaterialHost, { show: false });
    const mesh = getDrawnMesh(renderer);
    const drawn = mesh.material;

    await wrapper.setProps({ show: true });
    await nextTick();

    assert.instanceOf(mesh.material, MeshStandardMaterial);

    await wrapper.setProps({ show: false });
    await nextTick();

    expect(mesh.material).toBe(drawn);
  });

  test("a material that unmounts leaves alone a material the parent handed in while it was mounted", async () => {
    expect.hasAssertions();

    const { renderer, wrapper } = await mountSceneHost(SceneStandardMaterialHost, { show: true });
    const mesh = getDrawnMesh(renderer);

    const handed = new MeshStandardMaterial();
    await wrapper.setProps({ handed });
    await nextTick();

    expect(mesh.material).toBe(handed);

    await wrapper.setProps({ show: false });
    await nextTick();

    expect(mesh.material).toBe(handed);
  });
});
