import type { StatueStack } from "genshin-engine";

import { fitWeaponIcon } from "#src/services/genshinAssets/fit/fitWeaponIcon";
import { WEAPON_ICON_LEAN, WEAPON_ICON_TRACE_CELLS } from "#src/services/genshinAssets/weapons/constants";
import sharp from "sharp";
import { Vector2 } from "three";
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
  const rotation = [Math.SQRT1_2, 0, 0, Math.SQRT1_2];
  const stacks: StatueStack[] = [{ position: [0, 0, 0], rotation, sections: [section] }];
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

  test("a weapon whose outline reads either way up stands the way its colours do", async () => {
    expect.hasAssertions();

    // The same bar, half blue, leaning as every icon does with its red half at the top
    const halves = [0xff0000, 0x0000ff].map((color) => ({
      ...section,
      colors: section.colors.map(() => color),
      height: 0.5,
    }));
    const pixels = Buffer.alloc(width * width * 4);
    for (let y = 0; y < width; y++)
      for (let x = 0; x < width; x++) {
        const point = new Vector2(x + 0.5 - width / 2, width / 2 - y - 0.5).rotateAround(
          new Vector2(),
          -WEAPON_ICON_LEAN,
        );
        if (Math.abs(point.x) > width / 32 || Math.abs(point.y) > width / 2.5) continue;
        pixels.set(point.y > 0 ? [255, 0, 0, 255] : [0, 0, 255, 255], (y * width + x) * 4);
      }
    const icon = await sharp(pixels, { raw: { channels: 4, height: width, width } })
      .png()
      .toBuffer();
    const { regions } = await fitWeaponIcon(icon, [{ position: [0, 0, 0], rotation, sections: halves }], false);
    const heights = regions
      .at(-1)
      ?.loops.flat()
      .map(([, y]) => y);

    // The last region laid is the smaller half's alone, and red is what stands at the top
    const isRed = ((regions.at(-1)?.color ?? 0) & 0xff) < 0x80;

    expect(heights?.every((y) => (isRed ? y > 0.4 : y < 0.6))).toBe(true);
  });

  test("an icon with nothing painted has no region", async () => {
    expect.hasAssertions();

    await expect(fitWeaponIcon(await createIcon(false), stacks, false)).resolves.toStrictEqual({ regions: [] });
  });
});
