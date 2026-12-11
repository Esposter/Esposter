import { mergeGeometryParts } from "#src/kits/mergeGeometryParts";
import { BoxGeometry } from "three";
import { describe, expect, test } from "vitest";

describe(mergeGeometryParts, () => {
  test("merges an indexed part with a non-indexed one", () => {
    expect.hasAssertions();

    const indexedPart = new BoxGeometry();
    const vertexCount = indexedPart.toNonIndexed().getAttribute("position").count;
    const geometry = mergeGeometryParts([indexedPart, new BoxGeometry().toNonIndexed()]);

    expect(geometry.getAttribute("position").count).toBe(2 * vertexCount);
  });
});
