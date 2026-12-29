import type { SceneMaterial } from "genshin-engine";

import { ICE_TINT_SCALE, SNOW_TINT_SCALE } from "#src/services/genshinAssets/fit/constants";
import { createSheetPaintReader } from "#src/services/genshinAssets/fit/createSheetPaintReader";
import { createTexel } from "#src/services/genshinAssets/fit/createTexel.test";
import { describe, expect, test } from "vitest";

describe(createSheetPaintReader, () => {
  const material: Pick<SceneMaterial, "colors" | "floats"> = {
    colors: { _CrackTotalTintDark: [0, 0, 0, 1], _CrackTotalTintLit: [0, 0, 1, 1] },
    floats: { _HeightBlendContrast: 0.08, _HeightBlendOffset: 0.4, _HeightBlendSpread: 9.75, _InverseHeightBlend: 1 },
  };
  const uv: [number, number] = [0, 0];
  const top = createTexel(128, 128, 255);

  test("is bare ice where its own map holds no alpha, and snow in the map's colour where it does", () => {
    expect.hasAssertions();

    const [bare, snowy] = [0, 255].map((alpha) =>
      createSheetPaintReader(material, { sheet: createTexel(255, 255, 255, alpha), top })({ uv }),
    );

    expect(bare?.colour).toStrictEqual([0, 0, ICE_TINT_SCALE]);
    expect(snowy?.colour).toStrictEqual([SNOW_TINT_SCALE, SNOW_TINT_SCALE, SNOW_TINT_SCALE]);
  });
});
