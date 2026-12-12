import { useWorldTablesStore } from "#src/store/session/tables";
import { worldTables } from "#src/store/session/worldTables.fixture";
import { createPinia, setActivePinia } from "pinia";
import { describe, expect, test } from "vitest";

describe(useWorldTablesStore, () => {
  test("refuses a read of a table before the root has filled the store, so no store reads an empty table", () => {
    expect.hasAssertions();

    setActivePinia(createPinia());
    const worldTablesStore = useWorldTablesStore();

    expect(() => worldTablesStore.statTables).toThrowErrorMatchingInlineSnapshot(
      `[NotInitializedError: WorldTablesStore is not initialized]`,
    );
  });

  test("reads each table by dot as the root filled it", () => {
    expect.hasAssertions();

    setActivePinia(createPinia());
    const worldTablesStore = useWorldTablesStore();
    const { setTables } = worldTablesStore;
    setTables(worldTables);

    expect(worldTablesStore.statTables).toBe(worldTables.statTables);
  });
});
