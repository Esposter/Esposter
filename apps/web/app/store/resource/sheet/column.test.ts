// @vitest-environment nuxt
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { setupCommandTest } from "#src/composables/resource/sheet/commands/setupCommandTest.test";
import { setupWithDataSource } from "#src/composables/resource/sheet/commands/setupWithDataSource.test";
import { useResourceStore } from "#src/store/resource/index";
import { useColumnStore } from "#src/store/resource/sheet/column";
import { SortOrder } from "@esposter/db-schema";
import { describe, expect, test } from "vitest";

describe(useColumnStore, () => {
  setupCommandTest();

  test("keeps a sheet's column search, sort and selected columns to that sheet", () => {
    expect.hasAssertions();

    setupWithDataSource();
    const resourceStore = useResourceStore();
    const { applyResource } = resourceStore;
    const columnStore = useColumnStore();
    const { search, selectedColumnIds, sortBy } = storeToRefs(columnStore);
    search.value = " ";
    selectedColumnIds.value = ["-1"];
    sortBy.value = [{ key: "", order: SortOrder.Asc }];
    applyResource(createResourceListItem(), null, null);

    expect({ search: search.value, selectedColumnIds: selectedColumnIds.value, sortBy: sortBy.value }).toStrictEqual({
      search: "",
      selectedColumnIds: [],
      sortBy: [],
    });
  });
});
