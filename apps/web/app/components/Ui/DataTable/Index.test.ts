// @vitest-environment happy-dom
import type { SortItem } from "#shared/models/pagination/sorting/SortItem";
import type { UiDataTableCell } from "#src/models/ui/UiDataTableCell";
import type { UiDataTableColumn } from "#src/models/ui/UiDataTableColumn";
import type { VueWrapper } from "@vue/test-utils";

import { mountInHost } from "#shared/test/mountInHost.test";
import UiDataTable from "#src/components/Ui/DataTable/Index.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { MAX_DATA_TABLE_COLUMN_WIDTH, MIN_DATA_TABLE_COLUMN_WIDTH } from "#src/services/ui/constants";
import { SortOrder } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { assert, describe, expect, test, vi } from "vitest";

interface Cell {
  id: string;
  name: string;
  value: string;
}

interface GridRow {
  first: string;
  id: string;
  second: string;
  third: string;
}

interface Row {
  group: string;
  id: string;
  name: string;
}

const getRowTexts = (component: VueWrapper) =>
  component.findAll("tbody tr").map((row) => row.findAll("td").map((cell) => cell.text()));
// The range the footer reads out, such as "1–2 of 3", which is the page the reader is on
const getRangeText = (component: VueWrapper) =>
  component
    .findAll("footer span")
    .map((span) => span.text())
    .find((text) => text.includes(" of "));

describe("uiDataTable", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "a";
    const columns: UiDataTableColumn<Row, "name">[] = [{ key: "name", title: "a" }];
    const items: Row[] = [
      { group: "group", id: "0", name: "0" },
      { group: "group", id: "1", name: "1" },
    ];
    const mountTable = (groupBy?: "group", onOpen?: (item: Row) => void) => {
      const component = mountInHost(UiDataTable<Row, "name">, {
        props: {
          columns,
          getItemTitle: ({ name }: Row) => name,
          groupBy,
          isSelectable: true as const,
          items,
          itemsLength: 3,
          itemsPerPage: 2,
          itemsPerPageOptions: [2],
          label,
          onOpen,
          "onUpdate:page": (page: number) => component.setProps({ page }),
          "onUpdate:selectedIds": (selectedIds: string[]) => component.setProps({ selectedIds }),
          "onUpdate:sortBy": (sortBy: SortItem<"name">[]) => component.setProps({ sortBy }),
          page: 1,
          selectedIds: [],
          sortBy: [],
        },
      });
      return component;
    };

    test("sorts by a header ascending, then descending, and says which way", async () => {
      expect.hasAssertions();

      const component = mountTable();
      const header = component.get("th:not(:first-child)");

      expect(header.attributes("aria-sort")).toBeUndefined();

      await header.get("button").trigger("click");

      expect(header.attributes("aria-sort")).toBe("ascending");

      await header.get("button").trigger("click");

      expect(header.attributes("aria-sort")).toBe("descending");
    });

    test("selects a row by its named checkbox, and says the page is mixed until every row is", async () => {
      expect.hasAssertions();

      const component = mountTable();
      const [pageCheckbox, firstRowCheckbox] = component.findAll('[role="checkbox"]');
      const getCheckedStates = () =>
        component.findAll('[role="checkbox"]').map((checkbox) => checkbox.attributes("aria-checked"));

      expect(firstRowCheckbox?.attributes("aria-label")).toBe("Select 0");

      await firstRowCheckbox?.trigger("click");

      expect(getCheckedStates()).toStrictEqual(["mixed", "true", "false"]);

      await pageCheckbox?.trigger("click");

      expect(getCheckedStates()).toStrictEqual(["true", "true", "true"]);
    });

    test("hands each header cell and data cell the props its call site gives them", () => {
      expect.hasAssertions();

      const component = mountInHost(UiDataTable<Row, "name">, {
        props: {
          columns,
          getCellProps: ({ key }: UiDataTableColumn<Row, "name">, { id }: Row) => ({ "data-cell": `${key}${id}` }),
          getHeaderProps: ({ key }: UiDataTableColumn<Row, "name">) => ({ "data-header": key }),
          getItemTitle: ({ name }: Row) => name,
          items,
          label,
        },
      });

      expect(component.get("th").attributes("data-header")).toBe("name");
      expect(component.findAll("td").map((cell) => cell.attributes("data-cell"))).toStrictEqual(["name0", "name1"]);
    });

    test("opens a row on Enter", async () => {
      expect.hasAssertions();

      const onOpen = vi.fn<(item: Row) => void>();
      const component = mountTable(undefined, onOpen);
      await component.get("tbody tr").trigger("keydown", { key: "Enter" });

      expect(onOpen).toHaveBeenCalledExactlyOnceWith(items[0]);
    });

    // A drag by the handle is never the only way to reorder, and a table sorted another way reorders nothing
    test("moves a row one place by Alt and an arrow, and not while it is sorted", async () => {
      expect.hasAssertions();

      const onReorder = vi.fn<(ids: string[]) => void>();
      const component = mountInHost(UiDataTable<Row, "name">, {
        props: { columns, getItemTitle: ({ name }: Row) => name, isReorderable: true, items, label, onReorder },
      });
      await component.get("tbody tr").trigger("keydown", { altKey: true, key: "ArrowDown" });

      expect(onReorder.mock.calls.map(([ids]) => ids)).toStrictEqual([["1", "0"]]);
      expect(component.get("[aria-live]").text()).toBe("Moved to position 2 of 2");

      await component.setProps({ sortBy: [{ key: "name", order: SortOrder.Asc }] });
      await component.get("tbody tr").trigger("keydown", { altKey: true, key: "ArrowDown" });

      expect(onReorder).toHaveBeenCalledTimes(1);
    });

    test("opens a row on a click, and not on a click that belongs to its checkbox", async () => {
      expect.hasAssertions();

      const onOpen = vi.fn<(item: Row) => void>();
      const component = mountTable(undefined, onOpen);
      const row = component.get("tbody tr");
      await row.get("td:not(.selection)").trigger("click");
      await row.get("td.selection").trigger("click");
      await row.get('[role="checkbox"]').trigger("click");

      expect(onOpen).toHaveBeenCalledExactlyOnceWith(items[0]);
    });

    test("steps to the next page and no further than the last", async () => {
      expect.hasAssertions();

      const component = mountTable();
      const next = component.get('button[aria-label="Next page"]');
      await next.trigger("click");

      expect(getRangeText(component)).toBe("3–3 of 3");
      expect(next.attributes("disabled")).toBe("");
    });

    test("steps back to the last page when a removal leaves it past the end, and not before the first count", async () => {
      expect.hasAssertions();

      const component = mountTable();
      const previous = component.get('button[aria-label="Previous page"]');
      await component.setProps({ itemsLength: 0, page: 2 });

      expect(previous.attributes("disabled")).toBeUndefined();

      await component.setProps({ itemsLength: 3 });
      await component.setProps({ itemsLength: 2 });

      expect(getRangeText(component)).toBe("1–2 of 2");
      expect(previous.attributes("disabled")).toBe("");
    });

    test("closes a group from its header, which says whether it is open", async () => {
      expect.hasAssertions();

      const component = mountTable("group");
      const groupHeader = component.get("button[aria-expanded]");

      expect(groupHeader.attributes("aria-expanded")).toBe("true");

      await groupHeader.trigger("click");

      expect(groupHeader.attributes("aria-expanded")).toBe("false");
      expect(component.findAll('[aria-label^="Select 0"]')).toHaveLength(0);
    });

    const cellColumns: UiDataTableColumn<Cell>[] = [
      { key: "name", title: "a" },
      { key: "value", title: "b" },
    ];
    const cells: Cell[] = [
      { id: "0", name: "1", value: "10" },
      { id: "1", name: "0", value: "9" },
      { id: "2", name: "0", value: "10" },
    ];
    const mountClientTable = (search = "") => {
      const component = mountInHost(UiDataTable<Cell, string>, {
        props: {
          columns: cellColumns,
          getItemTitle: ({ name }: Cell) => name,
          isMultiSort: true as const,
          items: cells,
          itemsPerPage: 2,
          itemsPerPageOptions: [2, -1],
          label,
          "onUpdate:itemsPerPage": (itemsPerPage: number) => component.setProps({ itemsPerPage }),
          "onUpdate:page": (page: number) => component.setProps({ page }),
          "onUpdate:sortBy": (sortBy: SortItem<string>[]) => component.setProps({ sortBy }),
          page: 1,
          search,
          sortBy: [],
        },
      });
      return component;
    };

    test("pages every row itself", async () => {
      expect.hasAssertions();

      const component = mountClientTable();

      expect(getRowTexts(component)).toStrictEqual([
        ["1", "10"],
        ["0", "9"],
      ]);

      await component.get('button[aria-label="Next page"]').trigger("click");

      expect(getRowTexts(component)).toStrictEqual([["0", "10"]]);
    });

    test("sorts by one column then another, numbers as numbers", async () => {
      expect.hasAssertions();

      const component = mountClientTable();
      await component.setProps({ itemsPerPage: -1 });
      const [nameHeader, valueHeader] = component.findAll("th button");
      await nameHeader?.trigger("click");
      await valueHeader?.trigger("click");

      expect(component.findAll("th").map((header) => header.attributes("aria-sort"))).toStrictEqual([
        "ascending",
        "ascending",
      ]);
      expect(getRowTexts(component)).toStrictEqual([
        ["0", "9"],
        ["0", "10"],
        ["1", "10"],
      ]);
    });

    test("shows only the rows a search finds in a cell, from the first page", async () => {
      expect.hasAssertions();

      const component = mountClientTable();
      await component.setProps({ page: 2, search: "9" });

      expect(getRangeText(component)).toBe("1–1 of 1");
      expect(getRowTexts(component)).toStrictEqual([["0", "9"]]);
    });

    test("names each column's separator after its column and says the width's range", () => {
      expect.hasAssertions();

      const component = mountInHost(UiDataTable<Cell, string>, {
        props: {
          columns: cellColumns,
          getItemTitle: ({ name }: Cell) => name,
          isResizable: true as const,
          items: cells,
          label,
        },
      });

      expect(
        component
          .findAll('[role="separator"]')
          .map((separator) => [
            separator.attributes("aria-label"),
            separator.attributes("aria-valuemin"),
            separator.attributes("aria-valuemax"),
          ]),
      ).toStrictEqual(
        cellColumns.map(({ title }) => [
          `Resize ${title}`,
          String(MIN_DATA_TABLE_COLUMN_WIDTH),
          String(MAX_DATA_TABLE_COLUMN_WIDTH),
        ]),
      );
    });

    const gridColumns: UiDataTableColumn<GridRow>[] = [
      { key: "first", title: "a" },
      { key: "second", title: "b" },
      { key: "third", title: "c" },
    ];
    // Each cell reads its row then its column, so where the grid lands says itself
    const gridRows: GridRow[] = ["0", "1", "2"].map((id) => ({
      first: `${id}0`,
      id,
      second: `${id}1`,
      third: `${id}2`,
    }));
    const mountGrid = (
      onEditCell = vi.fn<(column: UiDataTableColumn<GridRow>, item: GridRow) => void>(),
      onUpdateActiveCell = vi.fn<(activeCell: UiDataTableCell | undefined) => void>(),
    ) =>
      mountInHost(UiDataTable<GridRow, string>, {
        attachTo: document.body,
        props: {
          columns: gridColumns,
          getItemTitle: ({ id }: GridRow) => id,
          isCellNavigable: true as const,
          items: gridRows,
          label,
          onEditCell,
          "onUpdate:activeCell": onUpdateActiveCell,
        },
      });

    test("is a grid whose one tab stop is its first cell", () => {
      expect.hasAssertions();

      const component = mountGrid();

      expect(component.get("table").attributes("role")).toBe("grid");
      expect(component.findAll('[role="gridcell"]').map((cell) => cell.attributes("tabindex"))).toStrictEqual([
        "0",
        ...Array.from({ length: gridRows.length * gridColumns.length - 1 }, () => "-1"),
      ]);
    });

    test.each([
      ["ArrowRight", false, "12"],
      ["ArrowLeft", false, "10"],
      ["ArrowDown", false, "21"],
      ["ArrowUp", false, "01"],
      ["Home", false, "10"],
      ["End", false, "12"],
      ["Home", true, "00"],
      ["End", true, "22"],
      ["PageDown", false, "21"],
      ["PageUp", false, "01"],
    ])(
      "moves the tab stop and focus from the middle cell on %s, Ctrl %s, to %s",
      async (key, ctrlKey, expectedText) => {
        expect.hasAssertions();

        const component = mountGrid();
        const middleCell = component.findAll('[role="gridcell"]').find((cell) => cell.text() === "11");
        assert.exists(middleCell);
        await middleCell.trigger("focus");
        await middleCell.trigger("keydown", { ctrlKey, key });
        await flushPromises();

        expect(component.findAll('[tabindex="0"]').map((cell) => cell.text())).toStrictEqual([expectedText]);
        expect(document.activeElement?.textContent).toBe(expectedText);
      },
    );

    test("leaves a chord it does not read to the page's commands", async () => {
      expect.hasAssertions();

      const onUpdateActiveCell = vi.fn<(activeCell: UiDataTableCell | undefined) => void>();
      const component = mountGrid(undefined, onUpdateActiveCell);
      const firstCell = component.get('[role="gridcell"]');
      await firstCell.trigger("keydown", { key: "ArrowRight", shiftKey: true });

      expect(onUpdateActiveCell).not.toHaveBeenCalled();
    });

    test("hands the active cell to its editor on Enter", async () => {
      expect.hasAssertions();

      const onEditCell = vi.fn<(column: UiDataTableColumn<GridRow>, item: GridRow) => void>();
      const component = mountGrid(onEditCell);
      await component.get('[role="gridcell"]').trigger("keydown", { key: "Enter" });

      expect(onEditCell).toHaveBeenCalledExactlyOnceWith(gridColumns[0], gridRows[0]);
    });
  });
});
