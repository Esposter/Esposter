# Note ProseMirror schema placement

## Why

The note's ProseMirror schema, `noteProseMirrorSchema`, is a value, not a class or a type. It builds the writing kit's extensions and the ProseMirror schema they make, at module load, from `getNoteExtensions` in `services/`. A runtime map in `models/` inverts the layering the `file-organization` skill sets (`references/constant-maps.md`), and review #3817 flagged it.

The first framing assumed that moving the file would make `NoteDocument.ts` import a service, and that this inverts the layering. Checking that premise showed it does not: model files already import from `services/` in 95 files, and the one cost the file-organization skill states for a model importing a service, a model that must import one to describe its own shape, does not apply to a check.

## What Changes

Move the value into `services/`, which is where a runtime map belongs, and keep the check in `NoteDocument.ts`. The alternatives and their costs are the design's [Decisions](./design.md#decisions). The implementation moves the file, updates the two importers (`NoteDocument.ts`, `renderNoteHtml.ts`) and the `note-resource` key-files table together.
