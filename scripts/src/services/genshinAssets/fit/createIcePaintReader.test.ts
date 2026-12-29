import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { SceneMaterial } from "genshin-engine";

import { createIcePaintReader } from "#src/services/genshinAssets/fit/createIcePaintReader";
import { createTexel } from "#src/services/genshinAssets/fit/createTexel.test";
import { describe, expect, test } from "vitest";

describe(createIcePaintReader, () => {
  // Ice blue at its sides over a green under them, red on top, whose vertices' red says how far a point is its top
  const colors: SceneMaterial["colors"] = {
    _CrackTotalTintDark: [0, 0, 0, 1],
    _CrackTotalTintLit: [1, 0, 0, 1],
    _SideTint: [0, 0, 0.5, 1],
    _SideTransTint: [0, 0, 0, 1],
    _SideUnderlayerTint: [0, 0.25, 0, 1],
  };
  const createMaterial = (material: Partial<SceneMaterial> = {}): SceneMaterial => ({
    colors,
    // No snow lies on it
    floats: { _HasGrassCover: 0, _HeightBlendOffset: 1, _InverseHeightBlend: 1 },
    keywords: ["ENABLE_SIDE_CRACK"],
    name: "a",
    textures: {},
    ...material,
  });
  const point: SurfacePoint = { up: 0, uv: [0, 0], vertexColour: [0, 1, 1, 1] };
  const detail = createTexel(0, 0, 255, 255);

  test("draws the sides in their tint as far as their detail is light, over the tint that lies under them", () => {
    expect.hasAssertions();

    const read = createIcePaintReader(createMaterial(), { side: detail });
    const readDark = createIcePaintReader(createMaterial(), { side: createTexel(0, 0, 0, 255) });

    expect(read(point).colour).toStrictEqual([0, 0.25, 0.5]);
    expect(readDark(point).colour).toStrictEqual([0, 0.25, 0]);
  });

  test("draws the top where the vertices are painted for it, and nowhere on ice that is sides alone", () => {
    expect.hasAssertions();

    const textures = { near: detail, side: detail, top: detail };
    const topPoint: SurfacePoint = { ...point, vertexColour: [1, 1, 1, 1] };
    const readSides = createIcePaintReader(createMaterial({ keywords: ["ENABLE_SIDE_CRACK_ONLY_ON"] }), textures);

    expect(createIcePaintReader(createMaterial(), textures)(topPoint).colour).toStrictEqual([1, 0, 0]);
    expect(readSides(topPoint).colour).toStrictEqual([0, 0.25, 0.5]);
  });

  test("lets light through where the ice's shape is thin", () => {
    expect.hasAssertions();

    const read = createIcePaintReader(createMaterial({ colors: { ...colors, _SideTransTint: [0.5, 0, 0, 1] } }), {
      side: detail,
      structure: detail,
    });

    expect(read(point).colour).toStrictEqual([0.5, 0.25, 0.5]);
  });
});
