import { collectProcessing } from "#src/services/cooking/collectProcessing";
import { createProcessingRecipe } from "#src/services/cooking/createProcessingRecipe.test";
import { EMPTY_INVENTORY } from "#src/services/inventory/constants";
import { countInventoryItem } from "#src/services/inventory/countInventoryItem";
import { createMaterialDefinition } from "#src/services/inventory/createMaterialDefinition.test";
import { itemRooms } from "#src/store/session/itemRooms.fixture";
import { describe, expect, test } from "vitest";

describe(collectProcessing, () => {
  const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);
  const UNIT_SECONDS = 60;
  const RESULT_ID = 110_001;
  const recipe = createProcessingRecipe();

  test("should take in the units done by now and leave the rest queued from where they stopped", () => {
    expect.hasAssertions();

    const result = collectProcessing(
      recipe,
      { count: 3, startedAt: EPOCH },
      {
        inventory: EMPTY_INVENTORY,
        itemRooms,
        now: EPOCH.add({ seconds: 2 * UNIT_SECONDS + UNIT_SECONDS / 2 }),
        resultDefinition: createMaterialDefinition(RESULT_ID),
      },
    );

    expect(countInventoryItem(result.inventory.items, RESULT_ID)).toBe(2);
    expect(result.job?.count).toBe(1);
    expect(result.job?.startedAt.equals(EPOCH.add({ seconds: 2 * UNIT_SECONDS }))).toBe(true);
  });

  test("should collect nothing before the first unit is done", () => {
    expect.hasAssertions();

    const job = { count: 3, startedAt: EPOCH };
    const result = collectProcessing(recipe, job, {
      inventory: EMPTY_INVENTORY,
      itemRooms,
      now: EPOCH.add({ seconds: UNIT_SECONDS - 1 }),
      resultDefinition: createMaterialDefinition(RESULT_ID),
    });

    expect(result).toStrictEqual({ inventory: EMPTY_INVENTORY, job });
  });

  test("should drop the queue once every unit is collected", () => {
    expect.hasAssertions();

    const result = collectProcessing(
      recipe,
      { count: 1, startedAt: EPOCH },
      {
        inventory: EMPTY_INVENTORY,
        itemRooms,
        now: EPOCH.add({ seconds: UNIT_SECONDS }),
        resultDefinition: createMaterialDefinition(RESULT_ID),
      },
    );

    expect(result.job).toBeUndefined();
    expect(countInventoryItem(result.inventory.items, RESULT_ID)).toBe(1);
  });

  test("should hold a done unit in the queue where the bag has no room for its result", () => {
    expect.hasAssertions();

    const fullInventory = {
      items: [{ definition: createMaterialDefinition(RESULT_ID, 1), id: 1, quantity: 1 }],
      nextId: 2,
      quickSwapItemIds: [],
    };
    const job = { count: 1, startedAt: EPOCH };
    const result = collectProcessing(recipe, job, {
      inventory: fullInventory,
      itemRooms,
      now: EPOCH.add({ seconds: UNIT_SECONDS }),
      resultDefinition: createMaterialDefinition(RESULT_ID, 1),
    });

    expect(result).toStrictEqual({ inventory: fullInventory, job });
  });

  test("should take in the done units the bag has room for and hold the first it has none for with those behind it", () => {
    expect.hasAssertions();

    const definition = createMaterialDefinition(RESULT_ID, 3);
    const result = collectProcessing(
      recipe,
      { count: 3, startedAt: EPOCH },
      {
        inventory: { items: [{ definition, id: 1, quantity: 1 }], nextId: 2, quickSwapItemIds: [] },
        itemRooms,
        now: EPOCH.add({ seconds: 3 * UNIT_SECONDS }),
        resultDefinition: definition,
      },
    );

    expect(countInventoryItem(result.inventory.items, RESULT_ID)).toBe(3);
    expect(result.job?.count).toBe(1);
    expect(result.job?.startedAt.equals(EPOCH.add({ seconds: 2 * UNIT_SECONDS }))).toBe(true);
  });
});
