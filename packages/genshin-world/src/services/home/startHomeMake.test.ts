import type { HomeBlueprint } from "#src/models/home/HomeBlueprint";
import type { Inventory } from "#src/models/inventory/Inventory";

import { createHomeInventory } from "#src/services/home/createHomeInventory.test";
import { createHomeProgress } from "#src/services/home/createHomeProgress.test";
import { startHomeMake } from "#src/services/home/startHomeMake";
import { countInventoryItem } from "#src/services/inventory/countInventoryItem";
import { createMaterialDefinition } from "#src/services/inventory/createMaterialDefinition.test";
import { assert, describe, expect, test } from "vitest";

describe(startHomeMake, () => {
  const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);
  const MATERIAL_ID = 101_307;
  const DIAGRAM_ID = 380_101;
  const TRUST_RANK = 1;
  const blueprint: HomeBlueprint = {
    id: 360_101,
    materials: [{ count: 8, id: MATERIAL_ID }],
    seconds: 50_400,
    trustExp: 60,
    unlockItemIds: [DIAGRAM_ID],
  };
  const progress = createHomeProgress({ learnedBlueprintIds: [blueprint.id] });
  const bag = (quantity: number): Inventory => createHomeInventory(createMaterialDefinition(MATERIAL_ID), quantity);

  test("should take the materials and queue the furnishing from now", () => {
    expect.hasAssertions();

    const result = startHomeMake(blueprint, { inventory: bag(8), now: EPOCH, progress, trustRank: TRUST_RANK });

    assert.exists(result);

    expect(countInventoryItem(result.inventory.items, MATERIAL_ID)).toBe(0);
    expect(result.progress.orders).toStrictEqual([{ blueprintId: blueprint.id, startedAt: EPOCH }]);
  });

  test("should refuse a furnishing whose blueprint is not learned from its diagram", () => {
    expect.hasAssertions();

    const result = startHomeMake(blueprint, {
      inventory: bag(8),
      now: EPOCH,
      progress: { ...progress, learnedBlueprintIds: [] },
      trustRank: TRUST_RANK,
    });

    expect(result).toBeUndefined();
  });

  test("should refuse a furnishing once every queue the Trust Rank opens is busy", () => {
    expect.hasAssertions();

    const busy = { ...progress, orders: [{ blueprintId: blueprint.id, startedAt: EPOCH }] };

    expect(
      startHomeMake(blueprint, { inventory: bag(8), now: EPOCH, progress: busy, trustRank: TRUST_RANK }),
    ).toBeUndefined();
  });

  test("should refuse a furnishing whose materials name one item twice the bag holds too few of in sum", () => {
    expect.hasAssertions();

    expect(
      startHomeMake(
        {
          ...blueprint,
          materials: [
            { count: 4, id: MATERIAL_ID },
            { count: 4, id: MATERIAL_ID },
          ],
        },
        { inventory: bag(7), now: EPOCH, progress, trustRank: TRUST_RANK },
      ),
    ).toBeUndefined();
  });
});
