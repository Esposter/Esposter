import { toFarVertices } from "#src/services/genshinAssets/farModels/toFarVertices";
import { describe, expect, test } from "vitest";

describe(toFarVertices, () => {
  const mesh = { m_Colors: [1, 0.5, 0, 1], m_Normals: [0, 0, 1], m_Vertices: [1, 0, 1] };

  test("a far model stands where its root is saved, in its region's own frame", () => {
    expect.hasAssertions();

    expect(toFarVertices(mesh, [2, 1, 1], [1, 1, 0])).toStrictEqual([
      { colour: [1, 0.5, 0], normal: [0, 0, -1], position: [2, 0, -2] },
    ]);
  });

  test("a mesh with no colours holds none", () => {
    expect.hasAssertions();

    expect(toFarVertices({ ...mesh, m_Colors: null }, [0, 0, 0], [0, 0, 0])).toStrictEqual([]);
  });
});
