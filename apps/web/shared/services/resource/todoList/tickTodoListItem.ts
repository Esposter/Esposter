import type { TodoListItem } from "#shared/models/resource/todoList/TodoListItem";
import type { ToData } from "@esposter/shared";

import { checkRollsOnTick } from "#shared/services/resource/todoList/checkRollsOnTick";
import { rollRecurringItem } from "#shared/services/resource/todoList/rollRecurringItem";

// The tick the checkbox and the agent both take: a repeating todo rolls on, and any other completes, or reopens if it
// Is already completed
export const tickTodoListItem = (item: ToData<TodoListItem>, timeZone: string) => {
  if (checkRollsOnTick(item)) rollRecurringItem(item, timeZone);
  else item.completedAt = item.completedAt ? undefined : new Date();
};
