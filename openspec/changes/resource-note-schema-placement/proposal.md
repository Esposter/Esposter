# Note ProseMirror schema placement

## Why

`apps/web/shared/models/resource/note/noteProseMirrorSchema.ts` is a value, not a class or a type. It builds the writing kit's extensions and the ProseMirror schema they make, at module load, from `getNoteExtensions` in `services/`. A file in `models/` that imports from `services/` inverts the layering the `file-organization` skill sets (`references/constant-maps.md`), and review #3817 flagged it.

Moving the file into `services/` is not a one-line fix. `NoteDocument.ts` in `models/` runs that schema inside its `superRefine`, so the move would make a model import a service.

## What Changes

Pick one placement and make the layering hold. The two placements and their costs are the design's [Decisions](./design.md#decisions). Once the choice is made, the implementation moves the file, its consumers (`NoteDocument.ts`, `renderNoteHtml.ts`) and the `note-resource` key-files table together.
