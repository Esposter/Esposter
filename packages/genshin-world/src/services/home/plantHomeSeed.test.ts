import type { HomePlant } from "#src/models/home/HomePlant";
import type { HomePlanting } from "#src/models/home/HomePlanting";
import type { Inventory } from "#src/models/inventory/Inventory";

import { createHomeInventory } from "#src/services/home/createHomeInventory.test";
import { plantHomeSeed } from "#src/services/home/plantHomeSeed";
import { countInventoryItem } from "#src/services/inventory/countInventoryItem";
import { createMaterialDefinition } from "#src/services/inventory/createMaterialDefinition.test";
import { assert, describe, expect, test } from "vitest";

describe(plantHomeSeed, () => {
  const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);
  // Made-up seed, plot and field ids
  const SEED_ID = 101_501;
  const PLOT_ID = 4;
  const OTHER_PLOT_ID = 5;
  const plant: HomePlant = { fieldItemId: 102_001, seconds: 90, seedItemId: SEED_ID };
  const bag = (quantity: number): Inventory => createHomeInventory(createMaterialDefinition(SEED_ID), quantity);

  test("a seed planted on a free plot is taken from the bag and held on that plot", () => {
    expect.hasAssertions();

    const result = plantHomeSeed(
      { plotId: PLOT_ID, seedItemId: SEED_ID },
      { inventory: bag(2), now: EPOCH, plantings: [], plants: [plant] },
    );

    assert.exists(result);

    expect(result.plantings).toStrictEqual([{ plantedAt: EPOCH, plotId: PLOT_ID, seedItemId: SEED_ID }]);
    expect(countInventoryItem(result.inventory.items, SEED_ID)).toBe(1);
  });

  test("a plot already holding a planting takes no other seed, while a free plot still takes one", () => {
    expect.hasAssertions();

    const held: HomePlanting = { plantedAt: EPOCH, plotId: PLOT_ID, seedItemId: SEED_ID };

    expect(
      plantHomeSeed(
        { plotId: PLOT_ID, seedItemId: SEED_ID },
        { inventory: bag(2), now: EPOCH, plantings: [held], plants: [plant] },
      ),
    ).toBeUndefined();
    expect(
      plantHomeSeed(
        { plotId: OTHER_PLOT_ID, seedItemId: SEED_ID },
        { inventory: bag(2), now: EPOCH, plantings: [held], plants: [plant] },
      )?.plantings,
    ).toStrictEqual([held, { plantedAt: EPOCH, plotId: OTHER_PLOT_ID, seedItemId: SEED_ID }]);
  });
});
