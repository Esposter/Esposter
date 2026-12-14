// @vitest-environment nuxt
import type { DataSource } from "#shared/models/resource/sheet/datasource/DataSource";
import type { VueWrapper } from "@vue/test-utils";

import { BooleanFormat } from "#shared/models/resource/sheet/column/BooleanFormat";
import { ColumnType } from "#shared/models/resource/sheet/column/ColumnType";
import { createColumn } from "#shared/models/resource/sheet/column/createColumn.test";
import { createComputedColumn } from "#shared/models/resource/sheet/column/createComputedColumn.test";
import { createNumberColumn } from "#shared/models/resource/sheet/column/createNumberColumn.test";
import { NumberFormat } from "#shared/models/resource/sheet/column/NumberFormat";
import { createDataSource } from "#shared/models/resource/sheet/datasource/createDataSource.test";
import { createRow } from "#shared/models/resource/sheet/datasource/createRow.test";
import { USD_CURRENCY_FORMATTER } from "#shared/services/intl/constants";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSheetRowTable from "#src/components/Resource/Sheet/Row/Table.vue";
import { createBooleanColumn } from "#src/composables/resource/sheet/commands/createBooleanColumn.test";
import { setupWithDataSource } from "#src/composables/resource/sheet/commands/setupWithDataSource.test";
import { toColumnKey } from "#src/services/resource/sheet/column/toColumnKey";
import { useFilterStore } from "#src/store/resource/sheet/filter";
import { useRowStore } from "#src/store/resource/sheet/row";
import { useRowDialogStore } from "#src/store/resource/sheet/rowDialog";
import { SortOrder } from "@esposter/db-schema";
import { afterEach, describe, expect, test } from "vitest";

describe("resourceSheetRowTable", () => {
  let wrapper: VueWrapper;
  const name = "name";

  const mountWithDataSource = async (dataSource: DataSource) => {
    wrapper = await mountSuspendedInHost(ResourceSheetRowTable, { props: { dataSource } });
    setupWithDataSource(dataSource);
    await nextTick();
    return useRowStore();
  };

  // The select, row-number and drag columns are drawn before the first column of the data source
  const firstDataColumnIndex = 4;
  const getCellTexts = (columnIndex = firstDataColumnIndex) =>
    wrapper.findAll(`tbody tr td:nth-child(${columnIndex})`).map((cell) => cell.text());
  // The fields a column's filter draws are labelled by the column they filter, and a computed column draws none
  const getFilterLabels = () =>
    wrapper
      .findAll("label")
      .map((label) => label.text())
      .filter((text) => /^(?:Filter|Minimum of|Maximum of) /u.test(text));

  afterEach(() => {
    // The sheet stores belong to the nuxt app, not to a test, so a search, sort or filter left behind would
    // Decide which rows the next test's table draws
    const rowStore = useRowStore();
    const { search, sortBy } = storeToRefs(rowStore);
    search.value = "";
    sortBy.value = [];
    const filterStore = useFilterStore();
    const { clearColumnFilters } = filterStore;
    clearColumnFilters();
  });

  // The dialog is targeted by row id, and a filter hiding the row under an open one leaves the target naming a
  // Row that is no longer on the table — the dialog then re-opens by itself the moment that row is back
  test("drops the edit target whose row leaves the filtered rows", async () => {
    expect.hasAssertions();

    const row = createRow({ [name]: "" });
    const dataSource = createDataSource([createColumn(name)], [row]);
    wrapper = await mountSuspendedInHost(ResourceSheetRowTable, { props: { dataSource } });
    setupWithDataSource(dataSource);
    const rowDialogStore = useRowDialogStore();
    const { editingId } = storeToRefs(rowDialogStore);
    const filterStore = useFilterStore();
    const { setColumnFilter } = filterStore;
    editingId.value = row.id;
    await nextTick();
    const editingIdWhileVisible = editingId.value;
    setColumnFilter(name, { type: ColumnType.String, value: " " });
    await nextTick();

    expect(editingIdWhileVisible).toBe(row.id);
    expect(editingId.value).toBe("");
  });

  test("renders a cell through its column's format", async () => {
    expect.hasAssertions();

    const column = createBooleanColumn(name, BooleanFormat.YesNo);
    await mountWithDataSource(createDataSource([column], [createRow({ [name]: true })]));

    expect(getCellTexts()).toStrictEqual(["Yes"]);
  });

  // A computed column keeps nothing in `row.data`, so a cell that reads the row instead of computing it comes
  // Out blank — the display path has to resolve the value the same way the rest of the grid does
  test("renders a computed cell from its transformation", async () => {
    expect.hasAssertions();

    const sourceColumn = createNumberColumn(name);
    const computedColumn = createComputedColumn("a", sourceColumn.id);
    await mountWithDataSource(createDataSource([sourceColumn, computedColumn], [createRow({ [name]: 0 })]));

    expect(getCellTexts(firstDataColumnIndex + 1)).toStrictEqual(["0"]);
  });

  // A computed column keeps no value in `row.data` for a filter to read, so only the stored columns draw a filter
  test("draws a filter for each stored column but not for a computed one", async () => {
    expect.hasAssertions();

    const sourceColumn = createNumberColumn(name);
    const computedColumn = createComputedColumn("a", sourceColumn.id);
    await mountWithDataSource(createDataSource([sourceColumn, computedColumn], [createRow({ [name]: 0 })]));

    expect(getFilterLabels()).toStrictEqual(["Minimum of name", "Maximum of name"]);
  });

  // What a reader sees is the formatted text, so that is what the search box has to match — matching the
  // Underlying value instead makes a search for the cell that is on screen come back empty
  test("keeps the row whose displayed text matches the search", async () => {
    expect.hasAssertions();

    const column = createBooleanColumn(name, BooleanFormat.YesNo);
    const rowStore = await mountWithDataSource(
      createDataSource([column], [createRow({ [name]: true }), createRow({ [name]: false })]),
    );
    const { search } = storeToRefs(rowStore);
    search.value = "Yes";
    await nextTick();

    expect(getCellTexts()).toStrictEqual(["Yes"]);
  });

  // Sorting deliberately does not follow the formatted text the way search does — "$10.00" sorts ahead of
  // "$9.00" as text, while a spreadsheet orders the column by the numbers behind it
  test("sorts by the underlying number rather than the formatted text", async () => {
    expect.hasAssertions();

    const column = createNumberColumn(name);
    column.format = NumberFormat.Currency;
    const rowStore = await mountWithDataSource(
      createDataSource([column], [createRow({ [name]: 10 }), createRow({ [name]: 9 })]),
    );
    const { sortBy } = storeToRefs(rowStore);
    sortBy.value = [{ key: toColumnKey(name), order: SortOrder.Asc }];
    await nextTick();

    expect(getCellTexts()).toStrictEqual([USD_CURRENCY_FORMATTER.format(9), USD_CURRENCY_FORMATTER.format(10)]);
  });
});
