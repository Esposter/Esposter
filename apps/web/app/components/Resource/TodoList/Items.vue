<script setup lang="ts">
import type { TodoListItem } from "#shared/models/resource/todoList/TodoListItem";
import type { Item } from "#src/models/shared/Item";
import type { UiListItem } from "#src/models/ui/UiListItem";
import type { ToData } from "@esposter/shared";

import { TodoListSort } from "#src/models/resource/todoList/TodoListSort";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { TODO_COMPLETION_HOLD_MS } from "#src/services/resource/constants";
import { playTodoCompletionChime } from "#src/services/resource/todoList/playTodoCompletionChime";
import { sortTodoListSections } from "#src/services/resource/todoList/sortTodoListSections";
import { LocalStorageKey } from "#src/services/shared/LocalStorageKey";
import { useResourceStore } from "#src/store/resource/index";
import { useTodoListStore } from "#src/store/resource/todoList/index";
import { useTodoDialogStore } from "#src/store/resource/todoList/todoDialog";
import { checkIsBlankText } from "@esposter/shared";
import { promiseTimeout } from "@vueuse/core";
import { parse } from "node-html-parser";

const resourceStore = useResourceStore();
const { currentResourceId } = storeToRefs(resourceStore);
const todoListStore = useTodoListStore();
const { checkIsCompleted, loadContent, toggleCompleted } = todoListStore;
const { items, searchQuery, sort } = storeToRefs(todoListStore);
const todoDialogStore = useTodoDialogStore();
const { deletingIds } = storeToRefs(todoDialogStore);
const isCompletedCollapsed = useLocalStorage(
  () => LocalStorageKey.TodoListCompletedCollapsed(currentResourceId.value),
  false,
);
const isCompletedOpen = computed({
  get: () => !isCompletedCollapsed.value,
  set: (newIsCompletedOpen) => {
    isCompletedCollapsed.value = !newIsCompletedOpen;
  },
});
// A ticked todo holds its place, struck through, before it moves under Completed, so the tick is seen to land first.
// Each tick takes its own hold, so a timer an earlier tick left running cannot end a later hold early
const holdingIds = ref(new Map<TodoListItem["id"], symbol>());
// Each todo's name and notes as lower-case text, read once per change to the items rather than per keystroke of a
// Search. The notes are read as text rather than markup, so a search for "p" does not match every paragraph
const searchableTexts = computed(() =>
  items.value.map((item) => ({
    item,
    texts: [item.name, parse(item.notes).textContent].map((text) => text.toLocaleLowerCase()),
  })),
);
const searchedItems = computed(() => {
  if (checkIsBlankText(searchQuery.value)) return items.value;
  const lowerCaseSearch = searchQuery.value.toLocaleLowerCase();
  return searchableTexts.value
    .filter(({ texts }) => texts.some((text) => text.includes(lowerCaseSearch)))
    .map(({ item }) => item);
});
const toListItem = ({ id, name }: ToData<TodoListItem>): UiListItem<string> => ({
  hasLeadingSlot: true,
  title: name,
  value: id,
});
// Open todos in the viewer's sort; completed ones at the foot, the newest completion first whatever the sort
const todoListSections = computed(() =>
  sortTodoListSections(
    searchedItems.value,
    sort.value,
    ({ completedAt, id }) => !completedAt || holdingIds.value.has(id),
  ),
);
const openListItems = computed(() => todoListSections.value.openItems.map((item) => toListItem(item)));
const completedListItems = computed(() => todoListSections.value.completedItems.map((item) => toListItem(item)));
// Ends the hold a tick took after its time, and only that hold: a todo unticked and ticked again inside the hold keeps
// Its own
const endHold = async (id: TodoListItem["id"], hold: symbol) => {
  await promiseTimeout(TODO_COMPLETION_HOLD_MS);
  if (holdingIds.value.get(id) === hold) holdingIds.value.delete(id);
};
const toggle = async (id: TodoListItem["id"]) => {
  const isCompleting = !checkIsCompleted(id);
  const hold = Symbol("completionHold");
  // An untick during the hold cancels the move, since the todo it was holding is open again
  if (isCompleting) {
    holdingIds.value.set(id, hold);
    playTodoCompletionChime();
  } else holdingIds.value.delete(id);
  // The hold runs beside the save rather than after it, so the row moves on the hold's clock and never waits on the
  // Server. A refused save unticks the todo, which puts it back among the open ones from wherever it is by then
  toggleCompleted(id);
  if (isCompleting) await endHold(id, hold);
};
const completedActions = computed<Item[]>(() => [
  {
    isDanger: true,
    meaning: UiIconMeaning.Delete,
    // The completed todos the heading counts, so under a search it never deletes one the list is not showing
    onClick: () => {
      deletingIds.value = completedListItems.value.map(({ value }) => value);
    },
    title: "Delete completed",
  },
]);
await loadContent();
</script>

<template>
  <div flex flex-col gap-2 ui-body>
    <ResourceTodoListTopSlot />
    <template v-if="openListItems.length > 0 || completedListItems.length > 0">
      <!-- The open todos drag only in the list's own order, so a drop never lands in an order the reader is not looking
           At; completed ones are in the order they were completed, which no drag changes -->
      <ResourceTodoListRows
        v-if="openListItems.length > 0"
        :is-reorderable="sort === TodoListSort.MyOrder || undefined"
        :items="openListItems"
        label="Todos"
        @toggle="(id) => toggle(id)"
      />
      <UiCollapsible v-if="completedListItems.length > 0" v-model="isCompletedOpen">
        <template #title>Completed · {{ completedListItems.length }}</template>
        <template #actions><UiOverflowMenu :items="completedActions" label="Completed actions" /></template>
        <ResourceTodoListRows :items="completedListItems" label="Completed todos" @toggle="(id) => toggle(id)" />
      </UiCollapsible>
    </template>
    <UiEmptyState
      v-else
      :description="searchQuery ? 'Try another search' : 'Add a todo to get started'"
      :meaning="UiIconMeaning.Success"
      :title="searchQuery ? 'No todos match' : 'No todos yet'"
    />
    <ResourceTodoListConfirmDeleteDialog />
  </div>
</template>
