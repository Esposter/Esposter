# Tasks

The placement choice is in [its design](./design.md).

## 1. Placement

- [x] 1.1 Move the note's ProseMirror schema into `services/`, keeping the document check in `NoteDocument.ts`, as the design's Decisions record. The `note-resource` design's key-files table names the new location. Verify: `noteProseMirrorSchema.ts` no longer sits in `models/`, and `renderNoteHtml.ts` and the note document check still pass their existing tests.
