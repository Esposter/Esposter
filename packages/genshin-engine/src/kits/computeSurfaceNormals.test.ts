import { computeSurfaceNormals } from "#src/kits/computeSurfaceNormals";
import { BufferAttribute, BufferGeometry, SphereGeometry } from "three";
import { describe, expect, test } from "vitest";

describe(computeSurfaceNormals, () => {
  test("gives a surface the normals three computes for it", () => {
    expect.hasAssertions();

    const sphere = new SphereGeometry(2, 5, 4);
    const positions = new Float32Array(sphere.getAttribute("position").array);
    const indices = new Uint32Array(sphere.getIndex()?.array ?? []);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    geometry.setIndex(new BufferAttribute(indices, 1));
    geometry.computeVertexNormals();
    const normals = computeSurfaceNormals(positions, indices);

    expect(
      Math.max(...geometry.getAttribute("normal").array.map((value, i) => Math.abs(value - (normals[i] ?? 0)))),
    ).toBeLessThan(1e-6);
  });
});
