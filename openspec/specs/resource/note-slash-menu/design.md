# Note slash menu

A Note's blocks are reached through its menu bar, and a writer who stays on the keyboard types `/`, a few letters of the block, and Enter, as in Notion. The menu is a suggestion on the Note editor, drawn at the caret.

```mermaid
flowchart LR
  TYPE["/ at a line start or after a space"] -->|"suggestion plugin"| ITEMS["items: getNoteSlashItems(editor)<br/>filtered by title and aliases"]
  ITEMS -->|"getRender writes the store"| DRAW["RichTextEditorSuggestions<br/>UiCaretPopover at the caret"]
  DRAW -->|"Enter or click"| RUN["delete the /query range,<br/>then the item's onClick"]
```

## What it offers

| Item         | Inserts / converts the line to | Typed alias    |
| ------------ | ------------------------------ | -------------- |
| Paragraph    | a paragraph                    | `p`, `text`    |
| Heading 1–3  | a heading of that level        | `h1` – `h3`    |
| Task List    | a task list                    | `todo`         |
| Blockquote   | a blockquote                   | `quote`        |
| Bullet List  | a bullet list                  | `bullet`, `ul` |
| Ordered List | an ordered list                | `number`, `ol` |
| Code Block   | a code block                   | `code`         |
| Divider      | a horizontal rule              | `hr`, `rule`   |

## Decisions

- **Items are read off the menus, not listed twice.** The block items live in `getNoteBlockMenuItems`, not the menu bar, and the slash menu takes those with the composer's shared `getListMenuItems`. The Code Block and Divider items exist only in the slash menu, since the menu bar has no room for them and the inline Code button is a different command.
- **The menu bar puts the block items first.** Paragraph, the headings, Task List and Blockquote, then the Table and Image items, form the first group, then a divider, the text marks and inline Code, then a divider and the two lists. Both menus share the one block group, so its order is set once.
- **The slash menu's order follows the menu bar's**: blocks, then lists, then the code block and divider, rather than the proposal's table order, so the two menus read the same way.
- **Aliases are declared on the item they describe.** An item's `aliases` is an optional member of `Item`, set where the item is defined: the block items in `getNoteBlockMenuItems`, the shared list items in `getListMenuItems`, and the Code Block and Divider in `getNoteSlashItems`. The note's search reads `item.aliases`, and an item with none is found by its title alone. The message composer draws the shared list items too but does not search by their aliases, so the data lives on the item while only the note's search reads it.
- **The command deletes the typed `/query` first, then runs the item's own `onClick`** at the emptied line, so a slash command and a menu click run the same code.
- **`Item.onClick`'s event is optional.** A suggestion runs an item with no pointer or key event, so the type says so rather than passing a placeholder.
- **The popover passes its own title, `BLOCKS`.** It shares the `/` character, `SuggestionTrigger.Slash`, with the composer's slash commands, so a title keyed by the trigger would head both `COMMANDS`; each list hands `getSuggestionListTitle` its title instead.
- **The extension is added in the editor, not in `getNoteExtensions`.** That set also builds the published `generateHTML` render, which must not carry a suggestion plugin.
- **The list draws in the editor's caret popover** through `RichTextEditorSuggestions`, which the Note editor hosts beside its menu bar, so the page's theme reaches the list.
- **No slash menu in the message composer.** Its `/` stays the message slash commands.
- **Embeds and database blocks are left out** (`/table`, `/image`, `/page`), since each is a new node type with its own design.

## Key files

| File                                                              | Role                                                               |
| ----------------------------------------------------------------- | ------------------------------------------------------------------ |
| `apps/web/app/composables/resource/note/useNoteSlashExtension.ts` | the suggestion extension, built on `createSuggestionExtension`     |
| `apps/web/app/services/resource/note/NoteSlashSuggestion.ts`      | trigger, items, command and render of the suggestion               |
| `apps/web/app/services/resource/note/getNoteSlashItems.ts`        | the slash items, read off the menus plus the two slash-only blocks |
| `apps/web/app/services/resource/note/getNoteBlockMenuItems.ts`    | the Note's block items, shared by the menu bar and the slash menu  |
| `apps/web/app/components/Resource/Note/BlockList.vue`             | the list drawn in the caret popover                                |
| `apps/web/app/components/Resource/Note/Editor.vue`                | adds the extension and hosts the suggestion list                   |
| `apps/web/app/components/Resource/Note/EditorMenuBar.vue`         | the menu bar, built from `getNoteBlockMenuItems`                   |
| `apps/web/app/models/shared/SuggestionTrigger.ts`                 | the `Slash` trigger the Note shares with the slash commands        |
| `apps/web/app/models/shared/Item.ts`                              | the item type, with the optional `aliases` a search reads          |
| `apps/web/app/services/richTextEditor/getListMenuItems.ts`        | the list items the composer shares, with their aliases             |

## Sources

- [Notion — keyboard shortcuts](https://www.notion.com/help/keyboard-shortcuts) — `/` opening the block menu and filtering by typing.
