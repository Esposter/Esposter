import { WeaponType } from "#src/models/weapon/WeaponType";
import { toWeaponArt } from "#src/services/weapon/toWeaponArt";
import { describe, expect, test } from "vitest";

describe(toWeaponArt, () => {
  test("an icon's region is one path of its loops, placed on the tile with its foot at the bottom", () => {
    expect.hasAssertions();

    const art = toWeaponArt(
      {
        regions: [
          {
            color: 0xff0000,
            loops: [
              [
                [0, 0],
                [1, 0],
                [1, 1],
              ],
              [
                [0.5, 0.5],
                [0.5, 0.75],
                [0.75, 0.5],
              ],
            ],
          },
        ],
      },
      WeaponType.Catalyst,
    );

    expect(art).toMatchInlineSnapshot(`
      [
        {
          "color": "rgb(255,0,0)",
          "path": "M-9.68 108.06L106.45 108.06L106.45 -8.06ZM48.39 50.00L48.39 20.97L77.42 50.00Z",
        },
      ]
    `);
  });
});
