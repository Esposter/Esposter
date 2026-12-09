// @vitest-environment happy-dom
import { useSceneTransform } from "#src/composables/useSceneTransform";
import { Mesh } from "three/webgpu";
import { describe, expect, test } from "vitest";
import { nextTick, shallowRef } from "vue";

describe("useSceneTransform", () => {
  test("a changed transform prop moves the same object, and creates no other", async () => {
    expect.hasAssertions();

    const mesh = new Mesh();
    const position = shallowRef<readonly [number, number, number]>([0, 0, 0]);
    useSceneTransform(mesh, () => ({ position: position.value }));

    position.value = [0, 0, 0.1];
    await nextTick();

    expect(mesh.position.toArray()).toStrictEqual([0, 0, 0.1]);
  });
});
