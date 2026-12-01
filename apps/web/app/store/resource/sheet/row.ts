import type { SortItem } from "#shared/models/pagination/sorting/SortItem";
import type { Column } from "#shared/models/resource/sheet/column/Column";
import type { Row } from "#shared/models/resource/sheet/datasource/Row";
import type { UiDataTableColumn } from "#src/models/ui/UiDataTableColumn";
import type { ToData } from "@esposter/shared";

import { ColumnType } from "#shared/models/resource/sheet/column/ColumnType";
import { compileSheetColumns } from "#shared/services/resource/sheet/column/compileSheetColumns";
import { buildColumnStatisticsComputeContext } from "#src/services/resource/sheet/column/buildColumnStatisticsComputeContext";
import { ColumnStatisticsDefinitionMap } from "#src/services/resource/sheet/column/ColumnStatisticsDefinitionMap";
import { compareColumnValues } from "#src/services/resource/sheet/column/compareColumnValues";
import { getDisplayText } from "#src/services/resource/sheet/column/getDisplayText";
import { toColumnKey } from "#src/services/resource/sheet/column/toColumnKey";
import { filterDataSourceRows } from "#src/services/resource/sheet/dataSource/filterDataSourceRows";
import { DATA_TABLE_ALL_ROWS } from "#src/services/ui/constants";
import { useResourceStore } from "#src/store/resource/index";
import { useColumnStore } from "#src/store/resource/sheet/column";
import { useFilterStore } from "#src/store/resource/sheet/filter";
import { useFindReplaceStore } from "#src/store/resource/sheet/findReplace";
import { useSheetStore } from "#src/store/resource/sheet/index";
import { takeOne } from "@esposter/shared";

export const useRowStore = defineStore("resource/sheet/row", () => {
  const resourceStore = useResourceStore();
  const sheetStore = useSheetStore();
  const columnStore = useColumnStore();
  const filterStore = useFilterStore();
  const findReplaceStore = useFindReplaceStore();
  // How the reader copies and how many rows they page by are their preferences, which hold across sheets
  const isCopyIncludingHeaders = ref(true);
  const itemsPerPage = ref(10);
  // Where they are in the rows and which ones they picked is the sheet's own, so it is keyed by the sheet: carried
  // Over, the next sheet would open searched for and sorted by what the last one was, with row ids selected that
  // Are not its own
  const { data: page } = useCurrentResourceDataMap(1);
  const { data: search } = useCurrentResourceDataMap("");
  const { data: sortBy } = useCurrentResourceDataMap<SortItem<string>[]>([]);
  const { data: selectedRowIds } = useCurrentResourceDataMap<string[]>([]);
  const displayRows = computed(() => filterDataSourceRows(sheetStore.dataSource.rows, filterStore.columnFilters));
  const rowIdIndexMap = computed(() => new Map(displayRows.value.map((row, index) => [row.id, index])));
  // A computed column keeps nothing in `row.data`, so every cell — displayed, searched or sorted — has to come
  // Through the compiled columns rather than off the row. Binding reads only the aggregations' source cells, so
  // Vue's tracking rebinds exactly when one of those cells or the rows in view change
  const compiledColumns = computed(() => compileSheetColumns(columnStore.columns));
  const readCell = computed(() => compiledColumns.value(displayRows.value));
  const getCellValue = (row: ToData<Row>, column: ToData<Column>) =>
    readCell.value(row, column, rowIdIndexMap.value.get(row.id));
  const getCellText = (row: ToData<Row>, column: ToData<Column>) => getDisplayText(getCellValue(row, column), column);
  const tableColumns = computed<UiDataTableColumn<ToData<Row>>[]>(() => [
    // The row's number leads, as a spreadsheet's row header does, so it is the column the table keeps in view
    { isSortable: false, key: "#", title: "#" },
    { isSortable: false, key: "drag", title: "" },
    ...columnStore.displayColumns.map((column) => ({
      // The table sorts on the underlying value, the way a spreadsheet does — the currency column's 9 has to land
      // Before its 10 instead of where the text "$10.00" would sort
      compare: (firstRow: ToData<Row>, secondRow: ToData<Row>) =>
        compareColumnValues(getCellValue(firstRow, column), getCellValue(secondRow, column)),
      // The column's value is the text the cell paints, so the table's search matches what is on screen
      getValue: (row: ToData<Row>) => getCellText(row, column),
      key: toColumnKey(column.name),
      title: column.name,
    })),
    { isSortable: false, key: "actions", title: "Actions" },
  ]);
  // The statistic a number column shows under its rows, over the rows its filters leave
  const columnKeySummaryMap = computed(() => {
    const summaryMap = new Map<string, string>();
    for (const column of columnStore.displayColumns) {
      if (column.type !== ColumnType.Number || !column.footerStatisticsKey) continue;
      const values = displayRows.value.map((row) => takeOne(row.data, column.name));
      const context = buildColumnStatisticsComputeContext(column.type, values);
      const definition = ColumnStatisticsDefinitionMap[column.footerStatisticsKey];
      const value = definition.compute(context);
      // The key is only known at runtime, so the compiler cannot correlate this definition's `compute` output
      // With its own `format` input — the two are the same statistic by construction of the map. The definition is
      // Picked by a runtime key, so its compute and format are a union the compiler cannot match up
      /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: the runtime key pairs compute with
         format */
      summaryMap.set(toColumnKey(column.name), `${definition.title} ${definition.format(value as never, column)}`);
    }
    return summaryMap;
  });

  // A new filter starts the rows over, but opening another sheet brings that sheet's own filters, and its page with
  // Them. The stored filters are watched rather than the derived column filters, which a re-read of the open sheet
  // Rebuilds with no filter changed — only a write to the stored ones replaces that object
  watch(
    [() => resourceStore.currentResourceId, () => filterStore.storedColumnFilters],
    ([newResourceId], [oldResourceId]) => {
      if (newResourceId === oldResourceId) page.value = 1;
    },
  );

  watch([itemsPerPage, () => findReplaceStore.currentOccurrenceIndex, () => findReplaceStore.occurrences], () => {
    if (itemsPerPage.value === DATA_TABLE_ALL_ROWS) return;
    const occurrence = findReplaceStore.occurrences.at(findReplaceStore.currentOccurrenceIndex);
    if (!occurrence) return;
    page.value = Math.floor(occurrence.rowIndex / itemsPerPage.value) + 1;
  });

  return {
    columnKeySummaryMap,
    displayRows,
    getCellText,
    isCopyIncludingHeaders,
    itemsPerPage,
    page,
    rowIdIndexMap,
    search,
    selectedRowIds,
    sortBy,
    tableColumns,
  };
});
