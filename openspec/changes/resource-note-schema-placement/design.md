# Note ProseMirror schema placement

The note's writing kit is built once in `apps/web/shared/services/resource/note/getNoteExtensions.ts`. Two readers build on it:

- `apps/web/shared/services/resource/note/renderNoteHtml.ts` renders a note, and already lives in `services/`.
- `apps/web/shared/models/resource/note/NoteDocument.ts` validates a note's document. Its `superRefine` calls `noteProseMirrorSchema.nodeFromJSON(doc).check()`, so a node the kit does not load never reaches a renderer.

`apps/web/shared/models/resource/note/noteProseMirrorSchema.ts` holds the shared value: it calls `getNoteExtensions()` and `getSchema()` at module load. That makes the file a runtime map in `models/`, the placement `constant-maps.md` says inverts the layering.

## Decisions

The choice is between two placements. None is taken yet, because each moves a validation check across the model and service layers.

- **Move the schema into `services/`, and split the check out of the model.** `NoteDocument.ts` keeps the structural `jsonContentSchema`. The `superRefine` that runs the kit's schema moves into a service that composes it, so the model imports no service. The cost is that the note's validation schema is no longer one exported value, and every caller that parses a note must use the service-composed schema.
- **Keep the schema in `models/`, injected from the caller.** `noteProseMirrorSchema.ts` takes its extensions as an argument instead of importing `getNoteExtensions`, and the service supplies them. The model then holds no service import, but the schema is only built where a caller passes the extensions in, so the check and the render must each receive them.

The review's position is that the first option matches the layering the file-organization skill sets. The second keeps `NoteDocument.ts` whole. Pick one, then update the `note-resource` key-files table, which names `noteProseMirrorSchema.ts` as the schema both the check and the render read.

## Key files

| File                                                            | Role after the change                                                         |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `apps/web/shared/models/resource/note/noteProseMirrorSchema.ts` | Moves to `services/`, or takes its extensions as an argument (per the choice) |
| `apps/web/shared/models/resource/note/NoteDocument.ts`          | The structural schema only, or the check moves out with the schema            |
| `apps/web/shared/services/resource/note/renderNoteHtml.ts`      | Reads the schema from its new home                                            |
| `openspec/specs/resource/note-resource/design.md`               | The key-files row names the schema's chosen location                          |
