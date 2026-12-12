// @vitest-environment nuxt
import { BooleanFormat } from "#shared/models/resource/sheet/column/BooleanFormat";
import { createDataSource } from "#shared/models/resource/sheet/datasource/createDataSource.test";
import { createRow } from "#shared/models/resource/sheet/datasource/createRow.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSheetRowDeduplicateDialog from "#src/components/Resource/Sheet/Row/DeduplicateDialog.vue";
import { createBooleanColumn } from "#src/composables/resource/sheet/commands/createBooleanColumn.test";
import { setupWithDataSource } from "#src/composables/resource/sheet/commands/setupWithDataSource.test";
import { describe, expect, test } from "vitest";

describe("resourceSheetRowDeduplicateDialog", () => {
  const name = "name";

  // The preview names the rows that will go as the grid draws them, so a boolean column reads Yes here where the grid
  // Reads Yes, not the stored true
  test("previews each duplicate's cells in their column's format", async () => {
    expect.hasAssertions();

    const column = createBooleanColumn(name, BooleanFormat.YesNo);
    setupWithDataSource(createDataSource([column], [createRow({ [name]: true }), createRow({ [name]: true })]));
    const wrapper = await mountSuspendedInHost(ResourceSheetRowDeduplicateDialog, { props: { modelValue: true } });

    // The "#" column is the duplicate's position in the sheet, so the second row is 2, and its cell reads Yes
    expect(wrapper.findAll("td").map((cell) => cell.text())).toStrictEqual(["2", "Yes"]);
  });
});
