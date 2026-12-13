// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import SceneMeshHost from "#src/components/SceneMeshHost.test.vue";
import { getDrawnMesh } from "#src/services/getDrawnMesh.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { BoxGeometry, MeshBasicMaterial, MeshStandardMaterial } from "three/webgpu";
import { assert, describe, expect, test, vi } from "vitest";
import { nextTick } from "vue";

describe("sceneMesh", () => {
  test("a change of user data alone keeps the geometry and material its child pieces set", async () => {
    expect.hasAssertions();

    const { renderer, wrapper } = await mountSceneHost(SceneMeshHost, {
      hasParts: true,
      show: true,
      userData: { surface: "surface" },
    });
    const mesh = getDrawnMesh(renderer);

    await wrapper.setProps({ userData: { surface: "next" } });
    await nextTick();

    assert.instanceOf(mesh.geometry, BoxGeometry);
    assert.instanceOf(mesh.material, MeshStandardMaterial);

    expect(mesh.userData).toStrictEqual({ surface: "next" });
  });

  test("a mesh piece disposes the default geometry and material it makes for itself when it unmounts", async () => {
    expect.hasAssertions();

    const { renderer, wrapper } = await mountSceneHost(SceneMeshHost, { show: true });
    const mesh = getDrawnMesh(renderer);
    assert.instanceOf(mesh.material, MeshBasicMaterial);
    const disposedGeometry = vi.spyOn(mesh.geometry, "dispose");
    const disposedMaterial = vi.spyOn(mesh.material, "dispose");

    await wrapper.setProps({ show: false });
    await nextTick();

    expect(disposedGeometry).toHaveBeenCalledExactlyOnceWith();
    expect(disposedMaterial).toHaveBeenCalledExactlyOnceWith();
  });

  test("a mesh piece never disposes the geometry or material it is handed", async () => {
    expect.hasAssertions();

    const geometry = new BoxGeometry();
    const material = new MeshBasicMaterial();
    const geometryDisposed = vi.spyOn(geometry, "dispose");
    const materialDisposed = vi.spyOn(material, "dispose");
    const { renderer, wrapper } = await mountSceneHost(SceneMeshHost, { geometry, material, show: true });
    const mesh = getDrawnMesh(renderer);

    expect(mesh.geometry).toBe(geometry);
    expect(mesh.material).toBe(material);

    await wrapper.setProps({ show: false });
    await nextTick();

    expect(geometryDisposed).not.toHaveBeenCalled();
    expect(materialDisposed).not.toHaveBeenCalled();
  });

  test("a withdrawn geometry or material is no longer drawn, and is not disposed", async () => {
    expect.hasAssertions();

    const geometry = new BoxGeometry();
    const material = new MeshBasicMaterial();
    const geometryDisposed = vi.spyOn(geometry, "dispose");
    const materialDisposed = vi.spyOn(material, "dispose");
    const { renderer, wrapper } = await mountSceneHost(SceneMeshHost, { geometry, material, show: true });
    const mesh = getDrawnMesh(renderer);

    await wrapper.setProps({ geometry: undefined, material: undefined });
    await nextTick();

    expect(mesh.geometry).not.toBe(geometry);
    expect(mesh.material).not.toBe(material);
    expect(geometryDisposed).not.toHaveBeenCalled();
    expect(materialDisposed).not.toHaveBeenCalled();
  });

  test("a mesh piece casts and receives the shadows it is told to, and neither by default", async () => {
    expect.hasAssertions();

    const { renderer } = await mountSceneHost(SceneMeshHost, { isCastingShadow: true, show: true });
    const mesh = getDrawnMesh(renderer);

    expect(mesh.castShadow).toBe(true);
    expect(mesh.receiveShadow).toBe(false);
  });

  test("a mesh piece draws with the user data it is handed", async () => {
    expect.hasAssertions();

    const userData = { surface: "surface" };
    const { renderer } = await mountSceneHost(SceneMeshHost, { show: true, userData });
    const mesh = getDrawnMesh(renderer);

    expect(mesh.userData).toBe(userData);
  });
});
