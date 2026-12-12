// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceListFilterBar from "#src/components/Resource/List/FilterBar.vue";
import ResourceListStatusFilterPill from "#src/components/Resource/List/StatusFilterPill.vue";
import ResourceListTagFilterPill from "#src/components/Resource/List/TagFilterPill.vue";
import ResourceListUpdatedFilterPill from "#src/components/Resource/List/UpdatedFilterPill.vue";
import { ResourceStatusFilter } from "#src/models/resource/list/ResourceStatusFilter";
import { ResourceUpdatedFilter } from "#src/models/resource/list/ResourceUpdatedFilter";
import { describe, expect, test, vi } from "vitest";

// A filter type owns more than the one model its pill is named after, so removing its pill has to clear all of
// Them — a partial reset leaves a value filtering the list with no pill left to show it
const mountFilterBar = (attrs: Record<string, unknown> = {}) =>
  mountSuspendedInHost(ResourceListFilterBar, {
    attrs,
    props: {
      hasActiveFilters: true,
      status: ResourceStatusFilter.Published,
      tagName: "tagName",
      tagValue: "tagValue",
      types: [],
      updatedAfter: new Date(0),
      updatedBefore: new Date(0),
      updatedFilter: ResourceUpdatedFilter.Custom,
    },
  });

describe("resourceListFilterBar", () => {
  test("removing the status pill clears the status", async () => {
    expect.hasAssertions();

    const onUpdateStatus = vi.fn<(status: "" | ResourceStatusFilter) => void>();
    const component = await mountFilterBar({ "onUpdate:status": onUpdateStatus });
    await component
      .findComponent(ResourceListStatusFilterPill)
      .get('[aria-label="Remove the Status filter"]')
      .trigger("click");
    await nextTick();

    expect(onUpdateStatus.mock.calls).toStrictEqual([[""]]);
  });

  test("removing the tag pill clears both the name and the value", async () => {
    expect.hasAssertions();

    const onUpdateTagName = vi.fn<(tagName: string) => void>();
    const onUpdateTagValue = vi.fn<(tagValue: string) => void>();
    const component = await mountFilterBar({
      "onUpdate:tagName": onUpdateTagName,
      "onUpdate:tagValue": onUpdateTagValue,
    });
    await component
      .findComponent(ResourceListTagFilterPill)
      .get('[aria-label="Remove the Tag filter"]')
      .trigger("click");
    await nextTick();

    expect(onUpdateTagName.mock.calls).toStrictEqual([[""]]);
    expect(onUpdateTagValue.mock.calls).toStrictEqual([[""]]);
  });

  test("removing the updated pill clears the preset and both custom bounds", async () => {
    expect.hasAssertions();

    const onUpdateUpdatedFilter = vi.fn<(updatedFilter: "" | ResourceUpdatedFilter) => void>();
    const onUpdateUpdatedAfter = vi.fn<(updatedAfter: Date | undefined) => void>();
    const onUpdateUpdatedBefore = vi.fn<(updatedBefore: Date | undefined) => void>();
    const component = await mountFilterBar({
      "onUpdate:updatedAfter": onUpdateUpdatedAfter,
      "onUpdate:updatedBefore": onUpdateUpdatedBefore,
      "onUpdate:updatedFilter": onUpdateUpdatedFilter,
    });
    await component
      .findComponent(ResourceListUpdatedFilterPill)
      .get('[aria-label="Remove the Updated filter"]')
      .trigger("click");
    await nextTick();

    expect(onUpdateUpdatedFilter.mock.calls).toStrictEqual([[""]]);
    expect(onUpdateUpdatedAfter.mock.calls).toStrictEqual([[undefined]]);
    expect(onUpdateUpdatedBefore.mock.calls).toStrictEqual([[undefined]]);
  });
});
