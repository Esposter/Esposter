// @vitest-environment nuxt
import { createColumn } from "#shared/models/resource/sheet/column/createColumn.test";
import { createDataSource } from "#shared/models/resource/sheet/datasource/createDataSource.test";
import { createRow } from "#shared/models/resource/sheet/datasource/createRow.test";
import { setupCommandTest } from "#src/composables/resource/sheet/commands/setupCommandTest.test";
import { setupWithDataSource } from "#src/composables/resource/sheet/commands/setupWithDataSource.test";
import { KeepDuplicateMode } from "#src/models/resource/sheet/commands/KeepDuplicateMode";
import { useSheetHistoryStore } from "#src/store/resource/sheet/history/index";
import { describe, expect, test } from "vitest";

describe(useDeleteDuplicateRows, () => {
  setupCommandTest();

  test("removes duplicate rows keeping first occurrence", () => {
    expect.hasAssertions();

    const initialDataSource = createDataSource(
      [createColumn(""), createColumn(" ")],
      [createRow({ "": 0, " ": 1 }), createRow({ "": 0, " ": 1 }), createRow({ "": 0, " ": 1 })],
    );
    const { dataSource } = setupWithDataSource(initialDataSource);
    const deleteDuplicateRows = useDeleteDuplicateRows();
    deleteDuplicateRows();

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([{ "": 0, " ": 1 }]);
  });

  test("removes duplicate rows keeping last occurrence", () => {
    expect.hasAssertions();

    const initialDataSource = createDataSource(
      [createColumn("a")],
      [createRow({ a: 0 }), createRow({ a: -1 }), createRow({ a: 0 })],
    );
    const { dataSource } = setupWithDataSource(initialDataSource);
    const deleteDuplicateRows = useDeleteDuplicateRows();
    deleteDuplicateRows(KeepDuplicateMode.Last);

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([{ a: -1 }, { a: 0 }]);
  });

  test("keeps rows that differ in at least one column", () => {
    expect.hasAssertions();

    const initialDataSource = createDataSource(
      [createColumn(""), createColumn(" ")],
      [createRow({ "": 0, " ": 1 }), createRow({ "": 0, " ": 2 })],
    );
    const { dataSource } = setupWithDataSource(initialDataSource);
    const deleteDuplicateRows = useDeleteDuplicateRows();
    const sheetHistoryStore = useSheetHistoryStore();
    const { isUndoable } = storeToRefs(sheetHistoryStore);
    deleteDuplicateRows();

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([
      { "": 0, " ": 1 },
      { "": 0, " ": 2 },
    ]);
    expect(isUndoable.value).toBe(false);
  });
});
