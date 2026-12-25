import type { WeaponTilePlacement } from "#src/models/weapon/WeaponTilePlacement";

import { WeaponType } from "#src/models/weapon/WeaponType";

// Where the bag draws each kind's icon on its tile, in the game's 1080-high units, over a face `WEAPON_TILE_UNITS`
// Wide. Each is the middle of what the kind's icons on the bag's recording sit at, found by matching the exported icons
// To it: an icon runs past its tile, which cuts it, and a five-star's own place strays from its kind's by a few units
export const WeaponTypeTilePlacementMap: Readonly<Record<WeaponType, WeaponTilePlacement>> = {
  [WeaponType.Bow]: { left: 1, size: 149, top: -23 },
  [WeaponType.Catalyst]: { left: -12, size: 144, top: -10 },
  [WeaponType.Claymore]: { left: -20, size: 160, top: -23 },
  [WeaponType.Polearm]: { left: -30, size: 149, top: 3 },
  [WeaponType.Sword]: { left: -16, size: 150, top: -9 },
};
