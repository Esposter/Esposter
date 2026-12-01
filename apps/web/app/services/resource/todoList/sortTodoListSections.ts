import type { TodoListItem } from "#shared/models/resource/todoList/TodoListItem";
import type { TodoListSort } from "#src/models/resource/todoList/TodoListSort";
import type { ToData } from "@esposter/shared";

import { sortCompletedTodoListItems } from "#src/services/resource/todoList/sortCompletedTodoListItems";
import { sortTodoListItems } from "#src/services/resource/todoList/sortTodoListItems";

// The list as a reader sees it, split by checkIsOpen: the open todos in the viewer's sort, and the completed ones
// Newest completion first whatever the sort
export const sortTodoListSections = (
  items: ToData<TodoListItem>[],
  sort: TodoListSort,
  checkIsOpen: (item: ToData<TodoListItem>) => boolean,
): { completedItems: ToData<TodoListItem>[]; openItems: ToData<TodoListItem>[] } => ({
  completedItems: sortCompletedTodoListItems(items.filter((item) => !checkIsOpen(item))),
  openItems: sortTodoListItems(
    items.filter((item) => checkIsOpen(item)),
    sort,
  ),
});
