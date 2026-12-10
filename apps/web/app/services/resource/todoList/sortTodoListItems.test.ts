import { TodoListItem } from "#shared/models/resource/todoList/TodoListItem";
import { TodoListSort } from "#src/models/resource/todoList/TodoListSort";
import { sortTodoListItems } from "#src/services/resource/todoList/sortTodoListItems";
import { describe, expect, test } from "vitest";

describe(sortTodoListItems, () => {
  const nextDay = new Date(Temporal.Duration.from({ days: 1 }).total("milliseconds"));
  const twoDays = new Date(Temporal.Duration.from({ days: 2 }).total("milliseconds"));
  // Listed out of every order a sort gives, and with a tie for each, so a sort that is not stable shows
  const items = [
    new TodoListItem({ createdAt: nextDay, name: "b" }),
    new TodoListItem({ createdAt: new Date(0), dueAt: nextDay, isImportant: true, name: "c" }),
    new TodoListItem({ createdAt: twoDays, name: "a" }),
    new TodoListItem({ createdAt: new Date(0), dueAt: new Date(0), isImportant: true, name: "d" }),
  ];

  test.each([
    [TodoListSort.Alphabetical, ["a", "b", "c", "d"]],
    [TodoListSort.CreationDate, ["a", "b", "c", "d"]],
    [TodoListSort.DueDate, ["d", "c", "b", "a"]],
    [TodoListSort.Importance, ["c", "d", "b", "a"]],
    [TodoListSort.MyOrder, ["b", "c", "a", "d"]],
  ])("orders by %s, keeping the list's order for a tie", (sort, names) => {
    expect.hasAssertions();

    expect(sortTodoListItems(items, sort).map(({ name }) => name)).toStrictEqual(names);
  });
});
