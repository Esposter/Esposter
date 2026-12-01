# TodoList Completion

Built on [task rows](../todolist-task-rows/design.md). Deleting a finished todo would lose the record that it was done; a tick keeps it, with the date it was done.

## How it works

`TodoListItem` has `completedAt?: Date`, absent while open, so a todo saved before completion existed reads as open. One field carries both facts a completed row shows — that it is done, and when — so there is no `isCompleted` boolean to fall out of step with the date.

- **The checkbox leads the row, beside it rather than inside it.** A task row is one button, and a button holds nothing interactive, so `UiList` has a `leading` slot drawn before the row's button. A `UiListItem` with `hasLeadingSlot` keeps no mark column inside its button, so the checkbox stands where the mark would. It is `UiCheckbox`, named by the todo's title, and reached by Tab like the trailing actions are.
- **Ticking** sets `completedAt` to now and saves through the store's `toggleCompleted`, except for a repeating todo, which rolls forward to its next occurrence and stays open ([recurrence](../todolist-recurrence/design.md)); ticking a completed row clears it. Neither confirms, since each undoes the other and neither deletes anything. A refused save keeps the tick on screen with the save state reading Not saved, since a content write has no rollback; the refusal is shown, not undone.
- **The tick lands before the row moves.** The box's tick draws in from its start, as every `UiCheckbox`'s does, and a pointer over an open todo's box previews it in the muted colour, as Microsoft To Do's circle does. Completing plays a chime — two notes a fifth apart, synthesized through the Web Audio API by `playTodoCompletionChime`, so it costs no sound file — and unticking plays nothing. The chime is best-effort: a browser that refuses the audio context logs the error and the todo completes silently. The title strikes through from its start over `--ui-motion-short`, and the row holds its place for `TODO_COMPLETION_HOLD_MS` before it moves under Completed. The hold starts with the tick and runs beside the save, so the move never waits on the server, and a refused save leaves the todo where the tick put it, with the save state reading Not saved. An untick during the hold cancels the move.
- **The list splits in two.** Open todos keep the list's order at the top. Completed ones gather under a **Completed · n** `UiCollapsible` at the foot, the newest completion first, each struck through and muted, its metadata line reading _Completed_ and the date, with no mark of its own since the tick beside it already says so, through `NuxtTime` in place of the due date. The heading is open by default, so a tick never makes a todo vanish; whether it is collapsed is the viewer's convenience, kept per list in `localStorage` (`LocalStorageKey.TodoListCompletedCollapsed`) and never in the content. A completed todo is never drawn overdue.
- **Deleting** stays in the todo's dialog, and is also on a right-click: every row has a context menu through `useContextMenu`, passed to `UiList`'s `getRowProps`, holding **Mark as completed** (or **Mark as not completed**) and **Delete todo**. The Completed heading's overflow menu holds **Delete completed**, which takes the completed todos the heading counts — a search narrows both, so it never deletes a todo the list is not showing. Both go through one singleton `ResourceTodoListConfirmDeleteDialog`, targeted by `useTodoDialogStore`'s per-list `deletingIds`, whose answer names the count ("Delete 12 todos") because nothing in the list brings them back — the working copy's [version history](../resource-snapshots/design.md) can, but that is recovery, not undo. The store's `deleteItems` removes the rows at once, and a refused save leaves them removed, since a content write has no rollback.
- **The Calendar blade** keeps a completed todo on its due date, struck through (`UiCalendarEvent.isCompleted`), since the calendar answers "what was due when".
- **Reminders** skip a completed todo at both ends: `scheduleTodoReminders` enqueues nothing for it — and schedules its due date afresh once it is reopened — and `sendTodoReminder` drops a reminder whose todo was completed, deleted or re-dated after it was set ([TodoList due reminders](../todolist-due-reminders/design.md)).

```mermaid
stateDiagram-v2
  [*] --> Open: dialog
  Open --> Holding: tick — completedAt = now
  Holding --> Open: untick during the hold
  Holding --> Completed: the hold ends
  Holding --> Open: repeating todo rolls forward
  Completed --> Open: untick — completedAt cleared
  Open --> [*]: delete from the dialog or context menu
  Completed --> [*]: delete, or Delete completed (confirmed)
```

## What is deliberately not in it

- **No archive state** — the Completed section is where done things go ([rejected](../../../rejected/resource/todo-archive-state/design.md)).
- **No setting to silence the chime.** Microsoft To Do has one; the chime is short and quiet, and a setting waits for a reader who asks for it.
- **No auto-purge of old completions.** A list's completed items are the user's record; the resource-level recycle bin is the only thing a schedule purges.
- **No travel between the groups.** The row leaves the open group and appears under Completed without a FLIP move, since the two groups are separate lists; the strike and the hold already say what happened. The move a list does have is [manual order](../todolist-manual-order/design.md)'s, within one list.

## Key files

| File                                                                  | Role                                                                                |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `apps/web/shared/models/resource/todoList/TodoListItem.ts`            | The item, with `completedAt`                                                        |
| `apps/web/app/store/resource/todoList/index.ts`                       | `toggleCompleted` and `deleteItems`, each saved as a content write                  |
| `apps/web/app/store/resource/todoList/todoDialog.ts`                  | The per-list `deletingIds` the confirm dialog opens on                              |
| `apps/web/app/components/Resource/TodoList/Items.vue`                 | The open group, the Completed group, the hold, the chime and Delete completed       |
| `apps/web/app/services/resource/todoList/sortTodoListSections.ts`     | The open group and the Completed group, split and sorted for the list and its print |
| `apps/web/app/services/resource/todoList/playTodoCompletionChime.ts`  | The completion chime, synthesized                                                   |
| `apps/web/app/components/Ui/Checkbox.vue`                             | The outlined box and its tick, drawn in and previewed on hover                      |
| `apps/web/app/components/Resource/TodoList/Rows/Index.vue`            | One group's rows: the checkbox, the title and the context menu                      |
| `apps/web/app/components/Resource/TodoList/Item/Title.vue`            | The strike, the Completed line and the notes                                        |
| `apps/web/app/components/Resource/TodoList/ConfirmDeleteDialog.vue`   | The one delete confirmation, for a todo or every completed one shown                |
| `apps/web/app/components/Ui/List/Row.vue`                             | The `leading` slot, beside the row's button                                         |
| `apps/web/app/components/Resource/TodoList/Calendar.vue`              | Completed todos struck through on their due date                                    |
| `apps/web/server/services/resource/todoList/scheduleTodoReminders.ts` | Enqueues nothing for a completed todo                                               |
| `apps/realtime/src/services/todoReminder/sendTodoReminder.ts`         | Drops a reminder whose todo was completed, deleted or re-dated after it was set     |

## Sources

- [Microsoft To Do — create, edit, delete and restore tasks](https://support.microsoft.com/en-us/office/create-edit-delete-and-restore-tasks-30346281-30d4-4d6b-a6fa-55beca8d38a3) — a task deleted from its detail view, or by right-clicking it and choosing Delete selected task.
- [Microsoft To Do — screen reader guide to tasks](https://support.microsoft.com/en-us/accessibility/todo/use-a-screen-reader-to-work-with-tasks-in-to-do) — completing by the checkbox, un-completing by ticking again, completed and open tasks both shown by default.
- [Microsoft Teams — how to disable the task completion ding](https://learn.microsoft.com/en-us/answers/questions/4429421/how-to-disable-task-completion-ding), Microsoft Q&A: completing a task in Teams plays a sound, which Microsoft To Do's "Play completion sound" setting does not turn off there.
- [Todoist — introduction to tasks](https://www.todoist.com/help/articles/introduction-to-tasks-080OAXric): a task is completed by the circle leading it, which places the checkbox before the title.
- [Todoist — view completed tasks](https://www.todoist.com/help/articles/view-completed-tasks-in-todoist-J19h2s) — restoring a completed task by unchecking it where it is listed, rather than from a separate archive.
- [Apple Human Interface Guidelines — motion](https://developer.apple.com/design/human-interface-guidelines/motion) — the tick's motion tells what happened and stays brief on a frequent act.
