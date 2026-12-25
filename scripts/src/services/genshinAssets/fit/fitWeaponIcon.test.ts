import type { StatueStack } from "genshin-engine";

import { fitWeaponIcon } from "#src/services/genshinAssets/fit/fitWeaponIcon";
import { WEAPON_ICON_TRACE_CELLS } from "#src/services/genshinAssets/weapons/constants";
import sharp from "sharp";
import { describe, expect, test } from "vitest";

describe(fitWeaponIcon, () => {
  const width = WEAPON_ICON_TRACE_CELLS;
  const ringLength = 8;
  // A red bar as a held mesh lies, its length along z
  const section = {
    centre: [0, 0],
    colors: Array.from({ length: ringLength }, () => 0xff0000),
    height: 1,
    radii: Array.from({ length: ringLength }, () => 1 / 32),
  };
  const stacks: StatueStack[] = [
    { position: [0, 0, 0], rotation: [Math.SQRT1_2, 0, 0, Math.SQRT1_2], sections: [section] },
  ];
  // An icon with a green bar up its middle, or none
  const createIcon = (isPainted: boolean) => {
    const pixels = Buffer.alloc(width * width * 4);
    if (isPainted)
      for (let y = 0; y < width; y++)
        for (let x = (width * 15) / 32; x < (width * 17) / 32; x++) pixels.set([0, 255, 0, 255], (y * width + x) * 4);
    return sharp(pixels, { raw: { channels: 4, height: width, width } })
      .png()
      .toBuffer();
  };

  test("a published icon record holds outlines and no pixel", async () => {
    expect.hasAssertions();

    const { regions } = await fitWeaponIcon(await createIcon(true), stacks, false);

    // The icon's own outline, in the red of the weapon's shape and none of the green the icon is painted in
    expect(regions).toStrictEqual([
      {
        color: 0xff0000,
        loops: [
          [
            [0.469, 0],
            [0.531, 0],
            [0.531, 1],
            [0.469, 1],
          ],
        ],
      },
    ]);
  });

  test("an icon with nothing painted has no region", async () => {
    expect.hasAssertions();

    await expect(fitWeaponIcon(await createIcon(false), stacks, false)).resolves.toStrictEqual({ regions: [] });
  });
});
