// @vitest-environment nuxt
import type { TodoListResource } from "#shared/models/resource/todoList/TodoListResource";
import type { ResourceInResource } from "@esposter/db-schema";

import { TodoListItem } from "#shared/models/resource/todoList/TodoListItem";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceTodoListItems from "#src/components/Resource/TodoList/Items.vue";
import { useReadOpenResource } from "#src/composables/resource/useReadOpenResource";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useTodoListStore } from "#src/store/resource/todoList/index";
import { ResourceType } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { beforeEach, describe, expect, test, vi } from "vitest";

// The completion hold ends at once, so a test reads where the row is when the hold is over without waiting it out
vi.mock(import("@vueuse/core"), async (importOriginal) => ({
  ...(await importOriginal()),
  promiseTimeout: () => Promise.resolve(),
}));

describe("resourceTodoListItems", () => {
  const { trpcMsw } = setupMswTrpc();
  const resourceId = v7();
  const itemName = "item";
  const createResource = (contentVersion = 0) =>
    createResourceListItem({ contentVersion, id: resourceId, resourceType: ResourceType.TodoList });

  beforeEach(async () => {
    Object.assign(useRouter().currentRoute.value.params, { id: resourceId });
    const content: TodoListResource = { items: [new TodoListItem({ name: itemName })] };
    trpcMsw.resource.readResource.query(() => ({ ...createResource(), favorite: null, publication: null }));
    trpcMsw.todoList.readResourceContent.query(() => content);
    const { readResource } = useReadOpenResource();
    await readResource();
  });

  test("a search of spaces alone shows every todo", async () => {
    expect.hasAssertions();

    const todoListStore = useTodoListStore();
    const { searchQuery } = storeToRefs(todoListStore);
    searchQuery.value = "  ";
    const wrapper = await mountSuspendedInHost(ResourceTodoListItems);
    await flushPromises();

    expect(wrapper.find(`[aria-label="${itemName}"]`).exists()).toBe(true);
  });

  // The save is held in flight, so the move is shown to come from the tick rather than from the server's answer
  test("a ticked todo moves under Completed while its save is in flight", async () => {
    expect.hasAssertions();

    const { promise, resolve } = Promise.withResolvers<ResourceInResource>();
    trpcMsw.todoList.saveResourceContent.mutation(() => promise);
    const wrapper = await mountSuspendedInHost(ResourceTodoListItems);
    await wrapper.get(`[aria-label="${itemName}"]`).trigger("click");
    await flushPromises();
    const completedNames = wrapper
      .get('[aria-label="Completed todos"]')
      .findAll(`[aria-label="${itemName}"]`)
      .map((row) => row.attributes("aria-label"));
    resolve(createResource(1));
    await flushPromises();

    expect(completedNames).toStrictEqual([itemName]);
  });
});
