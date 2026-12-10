# Note ProseMirror schema placement

The note's writing kit is built once in `apps/web/shared/services/resource/note/getNoteExtensions.ts`. Two readers build on it:

- `apps/web/shared/services/resource/note/renderNoteHtml.ts` renders a note, and already lives in `services/`.
- `apps/web/shared/models/resource/note/NoteDocument.ts` validates a note's document. Its `superRefine` calls `noteProseMirrorSchema.nodeFromJSON(doc).check()`, so a node the kit does not load never reaches a renderer.

The shared value, `noteProseMirrorSchema`, is built at module load by calling `getNoteExtensions()` and `getSchema()`. That makes it a runtime map, and `constant-maps.md` places a runtime map in `services/`; the file sat in `models/`, which that page says inverts the layering.

## Decisions

The choice was between two placements, and checking its premise took a third. The value moves into `services/` and the
check stays in `NoteDocument.ts`.

- **Move the value into `services/`, keep the check in the model (taken).** `constant-maps.md` puts a runtime map in
  `services/`, and this schema is one: a value built at load from `getNoteExtensions()`. The check that imports it stays
  where it is. Model files already import from `services/` in 95 files under `apps/web/shared/models/`, and the boundary
  is not an enforced rule. The file-organization skill's `layer-placement.md` names one cost of a model importing a
  service: a model that must import one to describe its own shape (the services exception). The check reads the moved
  value without describing `NoteDocument`'s shape, so that cost does not apply, and the placement is the repository's
  ordinary shape rather than an inversion.
- **Split the check out of the model into a service (rejected).** `NoteResource.ts` composes the check into
  `noteResourceSchema`, which `ResourceDefinitionMap` and the server's note write read. Splitting the check would move
  that schema too, touching the resource definition and the write path for a placement the layering does not need.
- **Inject the extensions from the caller (rejected).** The schema would be built wherever a caller passed the kit in.
  Building it is most of a render's cost, so every caller would rebuild the kit rather than reading the one built at load.

The `note-resource` key-files table names the schema's new location.

## Key files

| File                                                              | Role after the change                                        |
| ----------------------------------------------------------------- | ------------------------------------------------------------ |
| `apps/web/shared/services/resource/note/noteProseMirrorSchema.ts` | Moved here from `models/`, its contents unchanged            |
| `apps/web/shared/models/resource/note/NoteDocument.ts`            | Imports the schema from its new home; the check is unchanged |
| `apps/web/shared/services/resource/note/renderNoteHtml.ts`        | Reads the schema from its new home                           |
| `openspec/specs/resource/note-resource/design.md`                 | The key-files row names the schema's new location            |
