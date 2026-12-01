import type { InventoryItem } from "#src/models/inventory/InventoryItem";

import { WEAPON_DEFINITION } from "#src/services/inventory/constants.test";
import { setBagWeapon } from "#src/services/weapon/setBagWeapon";
import { describe, expect, test } from "vitest";

describe(setBagWeapon, () => {
  const BAG_WEAPON: InventoryItem = {
    ascension: 0,
    definition: WEAPON_DEFINITION,
    experience: 0,
    id: 0,
    level: 1,
    quantity: 1,
    refinement: 1,
  };

  test("writes a weapon's state into its own entry and leaves the others as they were", () => {
    expect.hasAssertions();

    const items: InventoryItem[] = [BAG_WEAPON, { ...BAG_WEAPON, id: 1 }];

    expect(setBagWeapon(items, 1, { ascension: 1, experience: 0, id: 1, level: 21, refinement: 2 })).toStrictEqual([
      items[0],
      { ascension: 1, definition: WEAPON_DEFINITION, experience: 0, id: 1, level: 21, quantity: 1, refinement: 2 },
    ]);
  });
});
