# Roadmap

Open work only. The placement choice is in [its design](./design.md).

## Next

- [ ] 1.1 Decide where the note's ProseMirror schema lives: move it into `services/` and split the document check out of `NoteDocument.ts`, or keep it in `models/` with its extensions passed in by the caller. Record the choice in the `note-resource` design's key-files table. Verify: `noteProseMirrorSchema.ts` no longer imports from `services/` from inside `models/`, and `renderNoteHtml.ts` and the note document check still pass their existing tests. See [design](./design.md) for the two placements.
