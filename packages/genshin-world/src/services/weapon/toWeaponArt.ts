import type { WeaponIcon } from "#src/models/weapon/WeaponIcon";
import type { WeaponType } from "#src/models/weapon/WeaponType";
import type { ItemArtRegion } from "genshin-interface";

import { WEAPON_TILE_UNITS } from "#src/services/weapon/constants";
import { WeaponTypeTilePlacementMap } from "#src/services/weapon/WeaponTypeTilePlacementMap";
import { Color } from "three";

const ART_UNITS = 100;
const ART_DECIMALS = 2;
const toArt = (value: number): string => ((value / WEAPON_TILE_UNITS) * ART_UNITS).toFixed(ART_DECIMALS);
// A weapon's icon as its tile draws it: each region's loops as one path in the art's square, y down, where the bag
// Places the kind's icons. A hole winds against the loop it is in, so the path fills by the default rule
export const toWeaponArt = ({ regions }: WeaponIcon, weaponType: WeaponType): ItemArtRegion[] => {
  const { left, size, top } = WeaponTypeTilePlacementMap[weaponType];
  return regions.map(({ color, loops }) => ({
    color: new Color(color).getStyle(),
    path: loops
      .map((loop) => `M${loop.map(([x, y]) => `${toArt(left + x * size)} ${toArt(top + (1 - y) * size)}`).join("L")}Z`)
      .join(""),
  }));
};
