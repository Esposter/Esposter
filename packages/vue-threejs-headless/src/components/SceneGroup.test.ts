// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import SceneGroupHost from "#src/components/SceneGroupHost.test.vue";
import { getDrawnMesh } from "#src/services/getDrawnMesh.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { BoxGeometry, MeshStandardMaterial } from "three/webgpu";
import { assert, describe, expect, test } from "vitest";
import { nextTick } from "vue";

describe("sceneGroup", () => {
  test("a mesh nested in a group attaches to it, and the pieces under the mesh set its geometry and material", async () => {
    expect.hasAssertions();

    const position = [0, 0, 0.1] as const;
    const { renderer } = await mountSceneHost(SceneGroupHost, { material: true, position, width: 0 });
    const mesh = getDrawnMesh(renderer);

    expect(mesh.parent?.type).toBe("Group");
    expect(mesh.parent?.position.toArray()).toStrictEqual(position);

    assert.instanceOf(mesh.geometry, BoxGeometry);
    assert.instanceOf(mesh.material, MeshStandardMaterial);
  });

  test("a group marks itself with the user data it is given", async () => {
    expect.hasAssertions();

    const userData = { family: "ground" };
    const { renderer } = await mountSceneHost(SceneGroupHost, { userData, width: 1 });
    const mesh = getDrawnMesh(renderer);

    expect(mesh.parent?.userData).toStrictEqual(userData);
  });

  test("a group follows a change of the user data it is given", async () => {
    expect.hasAssertions();

    const { renderer, wrapper } = await mountSceneHost(SceneGroupHost, { userData: { family: "ground" }, width: 1 });

    await wrapper.setProps({ userData: { family: "sky" } });
    await nextTick();

    const mesh = getDrawnMesh(renderer);

    expect(mesh.parent?.userData).toStrictEqual({ family: "sky" });
  });

  test("a group falls back to the user data it is made with when the user data it is given is withdrawn", async () => {
    expect.hasAssertions();

    const { renderer, wrapper } = await mountSceneHost(SceneGroupHost, { userData: { family: "ground" }, width: 1 });

    await wrapper.setProps({ userData: undefined });
    await nextTick();

    const mesh = getDrawnMesh(renderer);

    expect(mesh.parent?.userData).toStrictEqual({});
  });

  test("a group and the mesh under it are drawn when no isVisible prop is given", async () => {
    expect.hasAssertions();

    const { renderer } = await mountSceneHost(SceneGroupHost, { width: 0.1 });
    const mesh = getDrawnMesh(renderer);

    expect(mesh.parent?.visible).toBe(true);
    expect(mesh.visible).toBe(true);
  });
});
