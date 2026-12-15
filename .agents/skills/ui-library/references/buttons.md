# Buttons

Read when adding anything pressed — a button, a link that looks like one, an action inside a sentence — or a button whose write waits on the server. `SKILL.md` has the one-line rules; the exceptions and their reasons are here.

- **Anything pressed wears `ui-button`**: `UiButton`, or `UiButtonLink` for somewhere to go, which stays a real link. An action inside a sentence, a system line's "Edit Room", is `UiInlineAction` instead, so it never breaks the line around it. A `NuxtLink` dressed by hand as a button restates the variants. A button and a `ui-item` row lay out their own content — the flex row, gap, alignment, block padding and height — so a call site adds none of it (`apps/web/app/templates.test.ts`, "library layout").

- **A table's own controls are bare text buttons.** A column's sort control in its header and a group's disclosure in its row are `<button>`s that lay out their own text and take no surface, since a raised button in a header breaks the grid's rhythm and a row tint would make a header read as a row to press. `UiDataTable` draws both (`apps/web/app/components/Ui/DataTable/Index.vue`).

- **A chip's remove mark is a bare button.** The button that takes a chip's word away wears `ui-pill`, not `ui-button`, since the mark is as tall as the chip rather than a control's height, so the chip keeps its own size (`apps/web/app/components/Ui/Chip.vue`).

- **A button whose write waits on the server says so through `is-pending`.** `UiButton` and `UiIconButton` own the whole pending state, drawn as `openspec/specs/architecture/client-data/design.md` describes, so a call site binds the mutation's pending ref (`checkIsPending(key)` for one row among many) and never draws a `UiSpinner` inside a button or folds the flag into `:disabled`. An optimistic write, a dialog's answer and a local change take none; which guard a surface takes is `openspec/specs/architecture/client-data/design.md`, In-flight guarding. No lint can tell a write that waits from one that does not, so the design pass asks it of every button.
