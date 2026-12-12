// @vitest-environment nuxt
import { createColumn } from "#shared/models/resource/sheet/column/createColumn.test";
import { createDataSource } from "#shared/models/resource/sheet/datasource/createDataSource.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSheetEditDialogButton from "#src/components/Resource/Sheet/EditDialog/Button.vue";
import ResourceSheetRowCreateDialogButton from "#src/components/Resource/Sheet/Row/CreateDialogButton.vue";
import { createUpdatedColumn } from "#src/composables/resource/sheet/commands/createUpdatedColumn.test";
import { setupWithDataSource } from "#src/composables/resource/sheet/commands/setupWithDataSource.test";
import { takeOne } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, test } from "vitest";

describe("resourceSheetRowCreateDialogButton", () => {
  // The dialog stays mounted with the blade, so a row it makes after a column was renamed has to be keyed by the
  // Name the sheet has now — keyed by the one it had at mount, the new row's cell sits under no column at all
  test("keys the row it creates by the columns the sheet has when it is made", async () => {
    expect.hasAssertions();

    const { dataSource } = setupWithDataSource(createDataSource([createColumn("")], []));
    const wrapper = await mountSuspendedInHost(ResourceSheetRowCreateDialogButton);
    const updateColumn = useUpdateColumn();
    updateColumn("", createUpdatedColumn(takeOne(dataSource.columns), { name: " " }));
    await nextTick();
    const editDialogButton = wrapper.findComponent(ResourceSheetEditDialogButton);
    await editDialogButton.props("submit")();
    await flushPromises();

    expect(dataSource.rows.map(({ data }) => data)).toStrictEqual([{ " ": null }]);
  });
});
