import { collectProcessingJobs } from "#src/services/cooking/collectProcessingJobs";
import { createProcessingRecipe } from "#src/services/cooking/createProcessingRecipe.test";
import { EMPTY_INVENTORY } from "#src/services/inventory/constants";
import { countInventoryItem } from "#src/services/inventory/countInventoryItem";
import { createMaterialDefinition } from "#src/services/inventory/createMaterialDefinition.test";
import { itemRooms } from "#src/store/session/itemRooms.fixture";
import { describe, expect, test } from "vitest";

describe(collectProcessingJobs, () => {
  const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);
  const UNIT_SECONDS = 60;
  const PROCESSING_ID = 1001;
  const RESULT_ID = 110_001;
  const recipe = createProcessingRecipe();

  test("queues with no unit done are returned as the same jobs", () => {
    expect.hasAssertions();

    const jobs = { [PROCESSING_ID]: { count: 3, startedAt: EPOCH } };

    const result = collectProcessingJobs([recipe], jobs, {
      getResultDefinition: () => createMaterialDefinition(RESULT_ID),
      inventory: EMPTY_INVENTORY,
      itemRooms,
      now: EPOCH.add({ seconds: UNIT_SECONDS / 2 }),
    });

    expect(result.jobs).toBe(jobs);
  });

  test("units done by a moment are put into the bag", () => {
    expect.hasAssertions();

    const result = collectProcessingJobs(
      [recipe],
      { [PROCESSING_ID]: { count: 3, startedAt: EPOCH } },
      {
        getResultDefinition: () => createMaterialDefinition(RESULT_ID),
        inventory: EMPTY_INVENTORY,
        itemRooms,
        now: EPOCH.add({ seconds: 2 * UNIT_SECONDS }),
      },
    );

    expect(countInventoryItem(result.inventory.items, RESULT_ID)).toBe(2);
    expect(result.jobs[PROCESSING_ID]?.count).toBe(1);
  });

  test("a unit with no room in the bag waits in the queue", () => {
    expect.hasAssertions();

    const fullInventory = {
      items: [{ definition: createMaterialDefinition(RESULT_ID, 1), id: 1, quantity: 1 }],
      nextId: 2,
      quickSwapItemIds: [],
    };
    const job = { count: 1, startedAt: EPOCH };

    const result = collectProcessingJobs(
      [recipe],
      { [PROCESSING_ID]: job },
      {
        getResultDefinition: () => createMaterialDefinition(RESULT_ID, 1),
        inventory: fullInventory,
        itemRooms,
        now: EPOCH.add({ seconds: UNIT_SECONDS }),
      },
    );

    expect(result).toStrictEqual({ inventory: fullInventory, jobs: { [PROCESSING_ID]: job } });
  });
});
