# Moderator Notes

Free-text notes a moderator can attach to a room member, visible only to holders of a moderation permission — context for future moderation decisions ("warned twice for spam in June"). Notes are append-only, so the record stays trustworthy — a correction is a new note, never an edit.

## How it works

Notes are moderation-log-shaped (append-heavy, time-ordered, per-room, no joins), so they live in the core database beside the audit log, as a SQLite table. Each note belongs to its room by `roomId` and is read newest first by a cursor over `id`, which is creation order, and carries the target member, the authoring moderator, and the note text. A member's actions — their profile's overflow menu and their row's context menu, one list built by `useMemberActionItems` — carry a **Notes** item, titled with how many notes exist once the profile has read the count, and the dialog lists them newest-first with an input to append another.

```mermaid
flowchart LR
  N["a member's Notes dialog"] -->|createModerationNote| W["moderationNotes insert"]
  N -->|readModerationNotes| R["cursor-paginated per-member read"]
  W --> R
```

Room deletion removes a room's notes by cascade from the room row.

## Data model

SQLite table `moderationNotes` in core: `roomId` is a foreign key that cascades from the room, `targetUserId` is set to null when the member's account is deleted and `actorUserId` when the moderator's is, and `note` is bounded by `MODERATION_NOTE_MAX_LENGTH`, declared in `packages/db-schema/src/services/message/constants.ts`. One index over room, target and creation time serves both the newest-first page and the count. There is no edit or delete. A note whose target's account is gone is kept, but no read has a target to name, so no procedure returns it.

## Procedures

All under `message.moderation.` (`server/trpc/routers/message/moderation.ts`), gated on `KickMembers` — the lowest "acts on members" moderation bit, the same one `TimeoutUser` is gated on:

| Procedure                                               | Purpose                          |
| ------------------------------------------------------- | -------------------------------- |
| `createModerationNote({ roomId, targetUserId, note })`  | append a note                    |
| `readModerationNotes({ roomId, targetUserId, cursor })` | cursor-paginated per-member view |
| `readModerationNotesCount({ roomId, targetUserId })`    | note count for the menu item     |

## Key files

| File                                                                  | Role                                    |
| :-------------------------------------------------------------------- | :-------------------------------------- |
| `packages/db-schema/src/schema/message/moderationNotesInMessage.ts`   | note table and its select schema        |
| `apps/web/server/trpc/routers/message/moderation.ts`                  | the three procedures                    |
| `apps/web/app/store/message/moderation/note.ts`                       | client note list store                  |
| `apps/web/app/components/Message/Model/Member/ActionDialog/Notes.vue` | the notes dialog                        |
| `apps/web/app/composables/message/user/useMemberActionItems.ts`       | the Notes item among a member's actions |
