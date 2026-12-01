// @vitest-environment nuxt
import { Row } from "#shared/models/resource/sheet/datasource/Row";
import { setupCommandTest } from "#src/composables/resource/sheet/commands/setupCommandTest.test";
import { setupWithDataSource } from "#src/composables/resource/sheet/commands/setupWithDataSource.test";
import { useSheetHistoryStore } from "#src/store/resource/sheet/history/index";
import { describe, expect, test } from "vitest";

describe(useCreateRows, () => {
  setupCommandTest();
  // The two rows the default data source seeds
  const SEEDED_ROWS = [
    { "": 0, " ": 1 },
    { "": 2, " ": 3 },
  ];

  test("appends at the end when no start index is given", () => {
    expect.hasAssertions();

    const { dataSource } = setupWithDataSource();
    const createRows = useCreateRows();
    const sheetHistoryStore = useSheetHistoryStore();
    const { undo } = sheetHistoryStore;
    createRows([new Row({ data: { "": 4, " ": 5 } }), new Row({ data: { "": 6, " ": 7 } })]);

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([
      { "": 0, " ": 1 },
      { "": 2, " ": 3 },
      { "": 4, " ": 5 },
      { "": 6, " ": 7 },
    ]);

    undo(dataSource);

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual(SEEDED_ROWS);
  });

  test("no-op when there are no rows to create", () => {
    expect.hasAssertions();

    const { dataSource } = setupWithDataSource();
    const createRows = useCreateRows();
    const sheetHistoryStore = useSheetHistoryStore();
    const { isUndoable } = storeToRefs(sheetHistoryStore);
    createRows([]);

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual(SEEDED_ROWS);
    expect(isUndoable.value).toBe(false);
  });
});
