# Note ProseMirror schema placement

## Why

`apps/web/shared/models/resource/note/noteProseMirrorSchema.ts` is a value, not a class or a type. It builds the writing kit's extensions and the ProseMirror schema they make, at module load, from `getNoteExtensions` in `services/`. A file in `models/` that imports from `services/` inverts the layering the `file-organization` skill sets (`references/constant-maps.md`), and review #3817 flagged it.

Moving the file into `services/` is not a one-line fix. `NoteDocument.ts` in `models/` runs that schema inside its `superRefine`, so the move would make a model import a service.

## What Changes

Pick one placement and make the layering hold:

- Move the schema value into `services/resource/note/` and move the `superRefine` check out of `models/resource/note/NoteDocument.ts`, so the model keeps only the structural schema and the service adds the schema check.
- Or keep the schema in `models/` and have it receive its extensions from the caller instead of importing `getNoteExtensions`, so the model holds no service import.

The choice is the design decision. Once it is made, the implementation moves the file, its consumers (`NoteDocument.ts`, `renderNoteHtml.ts`) and the `note-resource` key-files table together.
