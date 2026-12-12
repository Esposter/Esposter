// @vitest-environment nuxt
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceHomeList from "#src/components/Resource/Home/List.vue";
import ResourceHomeListItem from "#src/components/Resource/Home/ListItem.vue";
import UiEmptyState from "#src/components/Ui/EmptyState.vue";
import { ResourceListSource } from "#src/models/resource/list/ResourceListSource";
import { RECENT_RESOURCES_LIMIT } from "#src/services/resource/constants";
import { ResourceListSourceDefinitionMap } from "#src/services/resource/list/ResourceListSourceDefinitionMap";
import { describe, expect, test } from "vitest";

describe("resourceHomeList", () => {
  const source = ResourceListSource.Favorites;

  test("draws the loading cards while the read is out", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(ResourceHomeList, {
      props: { isPending: true, resources: [], source },
    });

    expect(component.findAll(".skeleton")).toHaveLength(RECENT_RESOURCES_LIMIT);
    expect(component.findComponent(ResourceHomeListItem).exists()).toBe(false);
  });

  test("an empty set draws the empty state of its own view", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(ResourceHomeList, { props: { resources: [], source } });

    expect(component.findComponent(UiEmptyState).props("title")).toBe(
      ResourceListSourceDefinitionMap[source].emptyState.title,
    );
  });

  test("the cards are drawn once the set has rows", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(ResourceHomeList, {
      global: { stubs: { ResourceHomeListItem: true } },
      props: { resources: [createResourceListItem()], source },
    });

    expect(component.findAllComponents(ResourceHomeListItem)).toHaveLength(1);
    expect(component.findComponent(UiEmptyState).exists()).toBe(false);
  });
});
