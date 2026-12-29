import { chunkPlacedGeometries } from "#src/services/world/chunkPlacedGeometries";
import { BufferAttribute, BufferGeometry } from "three";
import { describe, expect, test } from "vitest";

describe(chunkPlacedGeometries, () => {
  test("gathers parts up to the limit, and leaves one past it on its own", () => {
    expect.hasAssertions();

    const placedGeometries = [1, 1, 3, 1].map((count) => ({
      geometry: new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3)),
      matrices: [],
    }));
    const [first, second, large, last] = placedGeometries;

    expect(chunkPlacedGeometries(placedGeometries, 2)).toStrictEqual([[first, second], [large], [last]]);
  });
});
