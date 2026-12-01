// @vitest-environment nuxt
import { ColumnType } from "#shared/models/resource/sheet/column/ColumnType";
import { createColumn } from "#shared/models/resource/sheet/column/createColumn.test";
import { createComputedColumn } from "#shared/models/resource/sheet/column/createComputedColumn.test";
import { createDateColumn } from "#shared/models/resource/sheet/column/createDateColumn.test";
import { createNumberColumn } from "#shared/models/resource/sheet/column/createNumberColumn.test";
import { DateColumn } from "#shared/models/resource/sheet/column/DateColumn";
import { DateFormat } from "#shared/models/resource/sheet/column/DateFormat";
import { createDataSource } from "#shared/models/resource/sheet/datasource/createDataSource.test";
import { createRow } from "#shared/models/resource/sheet/datasource/createRow.test";
import { createUpdatedColumn } from "#src/composables/resource/sheet/commands/createUpdatedColumn.test";
import { setupCommandTest } from "#src/composables/resource/sheet/commands/setupCommandTest.test";
import { setupWithDataSource } from "#src/composables/resource/sheet/commands/setupWithDataSource.test";
import { useSheetHistoryStore } from "#src/store/resource/sheet/history/index";
import { takeOne } from "@esposter/shared";
import { assert, describe, expect, test } from "vitest";

describe(useUpdateColumn, () => {
  setupCommandTest();

  test("sets description on column", () => {
    expect.hasAssertions();

    const { dataSource } = setupWithDataSource();
    const updateColumn = useUpdateColumn();
    const column = takeOne(dataSource.columns);
    updateColumn("", createUpdatedColumn(column, { description: " " }));

    expect(dataSource.columns.map(({ description }) => description)).toStrictEqual([" ", ""]);
  });

  test("renames column and updates row keys", () => {
    expect.hasAssertions();

    const { dataSource } = setupWithDataSource();
    const updateColumn = useUpdateColumn();
    const column = takeOne(dataSource.columns);
    updateColumn("", createUpdatedColumn(column, { name: "a" }));

    expect(dataSource.columns.map(({ name }) => name)).toStrictEqual(["a", " "]);
    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([
      { " ": 1, a: 0 },
      { " ": 3, a: 2 },
    ]);
  });

  test("preserves row.data key order after rename", () => {
    expect.hasAssertions();

    const initialDataSource = createDataSource(
      [createColumn("a"), createColumn("b"), createColumn("c")],
      [createRow({ a: 1, b: 2, c: 3 })],
    );
    const { dataSource } = setupWithDataSource(initialDataSource);
    const updateColumn = useUpdateColumn();
    const sheetHistoryStore = useSheetHistoryStore();
    const { undo } = sheetHistoryStore;
    const column = takeOne(dataSource.columns, 1);
    updateColumn("b", createUpdatedColumn(column, { name: "d" }));

    expect(dataSource.rows.map((row) => Object.keys(row.data))).toStrictEqual([["a", "d", "c"]]);

    undo(dataSource);

    expect(dataSource.rows.map((row) => Object.keys(row.data))).toStrictEqual([["a", "b", "c"]]);
  });

  test("reformats date values when format changes", () => {
    expect.hasAssertions();

    // The second row is the epoch's next day, so the reformat's day-month order is read off its output
    const epochDate = new Date(0).toISOString().slice(0, 10);
    const nextDayDate = new Date(Temporal.Duration.from({ days: 1 }).total("milliseconds")).toISOString().slice(0, 10);
    const initialDataSource = createDataSource(
      [createDateColumn("", DateFormat["YYYY-MM-DD"])],
      [createRow({ "": epochDate }), createRow({ "": nextDayDate })],
    );
    const { dataSource } = setupWithDataSource(initialDataSource);
    const updateColumn = useUpdateColumn();
    const sheetHistoryStore = useSheetHistoryStore();
    const { undo } = sheetHistoryStore;
    const column = takeOne(dataSource.columns);
    updateColumn("", createUpdatedColumn(column, { format: DateFormat["DD/MM/YYYY"] }));

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([{ "": "01/01/1970" }, { "": "02/01/1970" }]);
    expect(dataSource.columns.map(({ size }) => size)).toStrictEqual([24]);

    undo(dataSource);
    const restoredColumn = takeOne(dataSource.columns);

    assert.instanceOf(restoredColumn, DateColumn);

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([{ "": epochDate }, { "": nextDayDate }]);
    expect(restoredColumn.format).toBe(DateFormat["YYYY-MM-DD"]);
  });

  test("recasts String values to Number when type changes", () => {
    expect.hasAssertions();

    const initialDataSource = createDataSource([createColumn("a")], [createRow({ a: "0" }), createRow({ a: "1" })]);
    const { dataSource } = setupWithDataSource(initialDataSource);
    const updateColumn = useUpdateColumn();
    const sheetHistoryStore = useSheetHistoryStore();
    const { undo } = sheetHistoryStore;
    const column = takeOne(dataSource.columns);
    updateColumn("a", createUpdatedColumn(column, { type: ColumnType.Number }));

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([{ a: 0 }, { a: 1 }]);

    undo(dataSource);

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([{ a: "0" }, { a: "1" }]);
    expect(dataSource.columns.map(({ type }) => type)).toStrictEqual([ColumnType.String]);
  });

  // A computed column stores nothing, so a column turned into one keeps no values under its name — and turned back,
  // It recasts the nothing it held into empty cells rather than the text "undefined"
  test("drops a column's values when it becomes computed and restores them on undo", () => {
    expect.hasAssertions();

    const initialDataSource = createDataSource([createColumn("a"), createColumn("b")], [createRow({ a: "0", b: "1" })]);
    const { dataSource } = setupWithDataSource(initialDataSource);
    const updateColumn = useUpdateColumn();
    const sheetHistoryStore = useSheetHistoryStore();
    const { undo } = sheetHistoryStore;
    const column = takeOne(dataSource.columns, 1);
    const computedColumn = createComputedColumn("b", takeOne(dataSource.columns).id);
    updateColumn(
      "b",
      createUpdatedColumn(column, { transformation: computedColumn.transformation, type: ColumnType.Computed }),
    );

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([{ a: "0" }]);

    undo(dataSource);

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([{ a: "0", b: "1" }]);
  });

  test("recasts a computed column turned stored into empty cells", () => {
    expect.hasAssertions();

    const sourceColumn = createColumn("a");
    const initialDataSource = createDataSource(
      [sourceColumn, createComputedColumn("b", sourceColumn.id)],
      [createRow({ a: "0" })],
    );
    const { dataSource } = setupWithDataSource(initialDataSource);
    const updateColumn = useUpdateColumn();
    const column = takeOne(dataSource.columns, 1);
    updateColumn("b", createUpdatedColumn(column, { type: ColumnType.String }));

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([{ a: "0", b: null }]);
  });

  test("recasts a computed column named after an Object member turned stored into empty cells", () => {
    expect.hasAssertions();

    const sourceColumn = createColumn("a");
    const initialDataSource = createDataSource(
      [sourceColumn, createComputedColumn("constructor", sourceColumn.id)],
      [createRow({ a: "0" })],
    );
    const { dataSource } = setupWithDataSource(initialDataSource);
    const updateColumn = useUpdateColumn();
    const column = takeOne(dataSource.columns, 1);
    updateColumn("constructor", createUpdatedColumn(column, { type: ColumnType.String }));

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([{ a: "0", constructor: null }]);
  });

  test("recasts Number values to String when type changes", () => {
    expect.hasAssertions();

    const initialDataSource = createDataSource([createNumberColumn("a")], [createRow({ a: 0 }), createRow({ a: 1 })]);
    const { dataSource } = setupWithDataSource(initialDataSource);
    const updateColumn = useUpdateColumn();
    const column = takeOne(dataSource.columns);
    updateColumn("a", createUpdatedColumn(column, { type: ColumnType.String }));

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([{ a: "0" }, { a: "1" }]);
  });

  test("does not recast values when type is unchanged", () => {
    expect.hasAssertions();

    const initialDataSource = createDataSource([createNumberColumn("a")], [createRow({ a: 0 })]);
    const { dataSource } = setupWithDataSource(initialDataSource);
    const updateColumn = useUpdateColumn();
    const column = takeOne(dataSource.columns);
    const originalSize = column.size;
    updateColumn("a", createUpdatedColumn(column, { description: " " }));

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([{ a: 0 }]);
    expect(dataSource.columns.map(({ size }) => size)).toStrictEqual([originalSize]);
  });

  test("snapshot immutability - mutating passed object after call does not affect undo history", () => {
    expect.hasAssertions();

    const { dataSource } = setupWithDataSource();
    const updateColumn = useUpdateColumn();
    const sheetHistoryStore = useSheetHistoryStore();
    const { redo, undo } = sheetHistoryStore;
    const column = takeOne(dataSource.columns);
    const updatedColumn = reactive(createUpdatedColumn(column, { name: "a" }));
    updateColumn("", updatedColumn);
    updatedColumn.name = "b";
    undo(dataSource);

    expect(dataSource.columns.map(({ name }) => name)).toStrictEqual(["", " "]);

    redo(dataSource);

    expect(dataSource.columns.map(({ name }) => name)).toStrictEqual(["a", " "]);
  });
});
