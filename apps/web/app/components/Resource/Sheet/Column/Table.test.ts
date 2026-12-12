// @vitest-environment nuxt
import { createColumn } from "#shared/models/resource/sheet/column/createColumn.test";
import { createDataSource } from "#shared/models/resource/sheet/datasource/createDataSource.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSheetColumnTable from "#src/components/Resource/Sheet/Column/Table.vue";
import { setupWithDataSource } from "#src/composables/resource/sheet/commands/setupWithDataSource.test";
import { useColumnDialogStore } from "#src/store/resource/sheet/columnDialog";
import { describe, expect, test } from "vitest";

describe("resourceSheetColumnTable", () => {
  const name = "name";

  // Both dialogs are targeted by column name, and a rename or a delete under an open one leaves the target
  // Naming a column that no longer exists — the dialog then re-opens by itself the moment that name comes back
  test("drops a dialog target whose column leaves the sheet", async () => {
    expect.hasAssertions();

    const { dataSource } = setupWithDataSource(createDataSource([createColumn(name)]));
    await mountSuspendedInHost(ResourceSheetColumnTable, { props: { dataSource } });
    const columnDialogStore = useColumnDialogStore();
    const { chartingColumnName, editingColumnName } = storeToRefs(columnDialogStore);
    chartingColumnName.value = name;
    editingColumnName.value = name;
    await nextTick();
    dataSource.columns = [];
    await nextTick();

    expect(chartingColumnName.value).toBe("");
    expect(editingColumnName.value).toBe("");
  });
});
