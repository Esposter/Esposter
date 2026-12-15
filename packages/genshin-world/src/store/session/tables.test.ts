import { setupPinia } from "#src/store/session/setupPinia.test";
import { useWorldTablesStore } from "#src/store/session/tables";
import { worldTables } from "#src/store/session/worldTables.fixture";
import { describe, expect, test } from "vitest";

describe(useWorldTablesStore, () => {
  setupPinia();

  test("refuses a read of a table before the root has filled the store, so no store reads an empty table", () => {
    expect.hasAssertions();

    const worldTablesStore = useWorldTablesStore();

    expect(() => worldTablesStore.statTables).toThrowErrorMatchingInlineSnapshot(
      `[NotInitializedError: WorldTablesStore is not initialized]`,
    );
  });

  test("reads each table by dot as the root filled it", () => {
    expect.hasAssertions();

    const worldTablesStore = useWorldTablesStore();
    const { setTables } = worldTablesStore;
    setTables(worldTables);

    expect(worldTablesStore.statTables).toBe(worldTables.statTables);
  });
});
