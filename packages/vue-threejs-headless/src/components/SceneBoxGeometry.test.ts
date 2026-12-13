// @vitest-environment happy-dom
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the `experimentalVapor` flag once a released
// Vapor-capable test-utils mounts a native Vapor root (architecture-vapor-migration task 7.4)
import SceneBoxGeometryHost from "#src/components/SceneBoxGeometryHost.test.vue";
import { getDrawnMesh } from "#src/services/getDrawnMesh.test";
import { mountSceneHost } from "#src/services/mountSceneHost.test";
import { BoxGeometry, BufferGeometry } from "three/webgpu";
import { assert, describe, expect, test, vi } from "vitest";
import { nextTick } from "vue";

describe("sceneBoxGeometry", () => {
  test("a box that unmounts gives its mesh back the geometry it held before, and disposes its own box", async () => {
    expect.hasAssertions();

    const handed = new BufferGeometry();
    const { renderer, wrapper } = await mountSceneHost(SceneBoxGeometryHost, {
      geometry: handed,
      show: true,
      width: 0.1,
    });
    const mesh = getDrawnMesh(renderer);
    const box = mesh.geometry;
    assert.instanceOf(box, BoxGeometry);
    const disposed = vi.spyOn(box, "dispose");
    const handedDisposed = vi.spyOn(handed, "dispose");

    await wrapper.setProps({ show: false });
    await nextTick();

    expect(mesh.geometry).toBe(handed);

    expect(disposed).toHaveBeenCalledExactlyOnceWith();
    expect(handedDisposed).not.toHaveBeenCalled();
  });

  test("a box that unmounts leaves alone a geometry the parent handed in while it was mounted", async () => {
    expect.hasAssertions();

    const { renderer, wrapper } = await mountSceneHost(SceneBoxGeometryHost, { show: true, width: 0.1 });
    const mesh = getDrawnMesh(renderer);

    const handed = new BufferGeometry();
    await wrapper.setProps({ geometry: handed });
    await nextTick();

    expect(mesh.geometry).toBe(handed);

    await wrapper.setProps({ show: false });
    await nextTick();

    expect(mesh.geometry).toBe(handed);
  });

  test("a box piece rebuilds its geometry when its size changes, and releases the one it replaces", async () => {
    expect.hasAssertions();

    const { renderer, wrapper } = await mountSceneHost(SceneBoxGeometryHost, { show: true, width: 0 });
    const mesh = getDrawnMesh(renderer);
    const replaced = mesh.geometry;
    assert.instanceOf(replaced, BoxGeometry);
    const disposed = vi.spyOn(replaced, "dispose");

    await wrapper.setProps({ width: 0.1 });
    await nextTick();

    assert.instanceOf(mesh.geometry, BoxGeometry);

    expect(mesh.geometry).not.toBe(replaced);
    expect(mesh.geometry.parameters.width).toBe(0.1);
    expect(disposed).toHaveBeenCalledExactlyOnceWith();
  });
});
