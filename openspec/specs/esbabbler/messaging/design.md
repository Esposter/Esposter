# Messaging

Messages are high-volume, append-heavy, and time-ordered, so each room's object holds them in its own SQLite rather than in D1. Everything relational around them (rooms, membership, roles) stays in D1.

## How it works

A message is one row in `messagesInRoom`, the room object's table (`packages/db-schema/src/objects/room/schema.ts`). Its `id` is an integer that only grows within its room, so id order is send order: a page without a cursor reads newest first (`desc(id)`), and a page past a cursor reads oldest first (`asc(id)`), which is how a jump to an older message reads its newer side. The message's files, link preview, mentions and reply target are columns on that same row, so there is no companion table to keep in step. Reactions live in `messageEmojisInRoom` and scheduled messages in `scheduledMessagesInRoom`, in the same object.

Sending a message flows through one server service, `createUserMessage`, which claims the slowmode clock in D1, writes the message to the room's object, and publishes its notification:

```mermaid
sequenceDiagram
    participant C as Composer (RichTextEditor)
    participant T as message.createMessage (tRPC)
    participant D as D1
    participant O as Room object (RoomObject)
    participant Q as ProcessNotification queue
    participant F as ProcessNotification consumer

    C->>T: createMessage({ roomId, message, timeZone })
    T->>D: assertCanCreateMessage, then claim the slowmode clock
    T->>O: createMessage — write the row and broadcast it to the room's sockets
    T->>Q: publishNotification — one typed event, unconditionally
    Q->>F: delivered
    F->>F: resolve recipients, then web-push to each subscription
```

The send does not write the room's row. The room object marks the room active, and its alarm writes the room's `lastMessageAt` in D1 once per window and tells each member online, so the room moves to the top of their list. The list sorts by `lastMessageAt`, and so does the unread marker: a settings edit moves `updatedAt` alone, so it never marks a room unread.

Real-time delivery is owned by [Cloudflare services](../../architecture/cloudflare-services/design.md), and a [cross-process event bridge](../../../rejected/esbabbler/cross-process-event-bridge/design.md) is decided against. A client opens its room's socket at `/ws/room/:roomId`, which the web Worker authorises against D1 before it forwards the upgrade to the room object. A member who leaves or is removed is taken off the room's online list, and every socket of theirs is closed there (`removeMember`).

Push notification filtering and delivery detail lives in [push notifications](../push-notifications/design.md).

## Serialized writes

A write that depends on what it read runs inside its room's object in one synchronous turn, so no other write lands between its read and its write. [Conditional Writes](../../architecture/conditional-writes/design.md) is the rule for the D1 rows that have no such owner, and poll voting is where a message needs it most: every member of the room writes into the same poll body.

`getMessageProcedure` reads the message from its room's object and hands the procedure the copy the object held when it was read. A vote is not written from that copy: `votePoll` sends only the option id to the object, which applies it to the poll body the object holds at that moment.

```mermaid
sequenceDiagram
    participant A as Voter A
    participant B as Voter B
    participant AT as Room object

    A->>AT: votePoll — one call
    B->>AT: votePoll — one call
    AT-->>A: both votes applied in the object's serialized write
```

A vote is one call to the room object, which applies it to the stored poll inside its single-threaded write, so two votes on one poll never race and no version check or retry runs.

`applyPollVote` (`apps/realtime/src/services/room/applyPollVote.ts`) reads the stored body, checks that it is a poll with options and votes, and changes only the voter's entry in `votes`. Every other field is written back exactly as it was read, so a vote never rewrites the question or the option labels. The client parses the same body with `pollMessageContentSchema` (`apps/web/shared/models/message/poll/`), the one schema that owns a poll's shape, to render it and to create one. A poll is created with no votes, since `checkIsPollMessage` refuses a body that carries any, and a vote whose written body would pass `MESSAGE_MAX_LENGTH` is refused, so a stored poll is never longer than a message may be.

## Message types

`MessageType` (in `@esposter/db-schema`) discriminates rendering and behaviour: `Message`, `Poll`, `Call` (call started / call-end duration system message), `EditRoom`, `PinMessage`, `System` (join/leave), and `Webhook`. Adding a type requires updating `MessageComponentMap` (type → Vue rendering component) and `MessageTypeOperationPermissionMap` (type → the operations it supports and who may perform each).

**A member posts only `Message` and `Poll`** (`userMessageTypeSchema` on the create input). The other standard types are drawn in the room's own voice, so a member able to post one could announce a join, a call or a rename that never happened; the server writes each of them itself, the rename line included (`updateRoom`). Those server-written lines carry member names verbatim rather than through the sanitizer, so any surface that renders a message as markup does so only for the `Message` and `Webhook` bodies, which the Zod boundary sanitized — the reply preview shows every other type as text.

`MessageTypeOperationPermissionMap` is the one source of truth for what may be done to a message, and it is declared `as const satisfies Record<MessageType, …>`, so it is exhaustive — a new type does not compile until it declares its operations. Presence answers whether the type supports the operation at all: `Call`, `EditRoom`, `PinMessage` and `System` messages are written by the server on the room's behalf and support none, so update, delete and pin on them are a `BAD_REQUEST` for every caller, including one holding `ManageMessages`. The value answers which of the callers who could perform it actually may — `Author` means the author _or_ a member with `ManageMessages`, `AnyMember` means the membership check already settled it, and `ManageMessages` means that permission alone. A webhook message has no user author, so all of its operations resolve to `ManageMessages`.

Mentions are stored as HTML: the TipTap mention suggestion inserts `<span data-type="mention" data-id="...">` nodes, which the room object parses for notification targeting and the client resolves to display names (see [display names](../display-names/design.md)). The room object reads a member's message's mentions from its text when it writes the message, so a live send, a forward, a scheduled send and an edit name the same members, and a sender supplies none.

All three composer suggestion popovers — mentions, emoji and [slash commands](../slash-commands/design.md) — render through one `MessageModelMessageSuggestionList` surface, so the composer's chrome is the same whichever trigger opened it. It owns the lifted surface, the group title from `getSuggestionListTitle`, and the listbox, which it scrolls to keep the option the editor's arrow keys select in view while focus stays in the editor; each popover supplies its own rows and its own width as a passthrough attribute, and nothing else.

## Procedures

The `message` router merges its base procedures with the `emoji`, `moderation`, `scheduledMessage` and `scheduledMessageJob` sub-routers, nested under it. Every row marked _author_ below is a `getMessageProcedure` built on the operation it guards, so its real answer comes from `MessageTypeOperationPermissionMap` as described above — author or `ManageMessages` on a `Message`/`Poll`, `ManageMessages` on a `Webhook`, refused outright on the server-written types. A delete only stamps `deletedAt`, and the room object's reads answer a deleted message as absent, as `forwardMessage` and `readThread` do, so nothing can edit, pin, vote on or forward a message its author removed. Highlights:

| Procedure                         | Auth   | Purpose                                                                                                                                                                                                 |
| --------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createMessage`                   | member | Claim the slowmode clock, write the message to the room's object, publish its notification                                                                                                              |
| `updateMessage` / `deleteMessage` | author | Edit/delete own messages (message-scoped procedure)                                                                                                                                                     |
| `forwardMessage`                  | member | Forward into other rooms, each with its own gate and send                                                                                                                                               |
| `pinMessage` / `unpinMessage`     | author | Room-wide pins (message-scoped, `Pin` operation)                                                                                                                                                        |
| `votePoll`                        | member | Cast/withdraw a poll vote in the room object's serialized write                                                                                                                                         |
| `readMessages` / `readThread`     | member | Cursor pagination / thread view                                                                                                                                                                         |
| `searchMessages`                  | member | Filtered search, fanned out to each named room's object and merged                                                                                                                                      |
| `readMySentMessages`              | authed | Cross-room sent list from the user object's sent index, read per room                                                                                                                                   |
| Live events, not subscriptions    | —      | The room object's `RoomEvent` frames, handled by `useMessageEvents`                                                                                                                                     |
| `createTyping`                    | member | Typing indicator, broadcast as a `createTyping` room event — the typist and the name shown (room display name, else account name) are resolved server-side from the session, never taken from the input |
| `generate*FilePresignedUrl*`      | member | Presigned R2 upload and download URLs                                                                                                                                                                   |

## The room list

The room list is a view over the room rows the [optimistic overlay](../../../changes/archive/2026-11-22-architecture-optimistic-overlay/design.md) holds. A room is listed while the viewer holds a live membership of it, so a membership a removal tombstoned takes the room off the list with no extra code. The rows arrive from the room read, the membership read, a write's answer and the `updateRoom` and `roomActivity` events, each carrying its row at the version the server left it.

A removal reaches the reader's tabs as the tombstone of their membership through `updateUserToRoom`, whether it is a kick, a ban, a leave on another device or a room's deletion. A leave and a deletion are awaited writes whose answer is the caller's own membership tombstone, so the room leaves the list when the server answers. The page showing a room takes the reader off it once, to the messages index, when the room leaves the list. A room the list never showed has no removal to follow, so opening one navigates nothing. A room's topic and its edits are overlay entries over the room row, confirmed by the row the server answers with.

A room's deletion tombstones the room, each live membership of it, and its roles, members' role links and overrides in one batch, and tombstones the room's invites, webhooks, the app users its webhooks post as, its emoji and its bans with it, so a link, a webhook or a ban of a deleted room refuses. The nightly purge removes the room past the tombstone retention, and the cascade removes what the room still holds. The membership read (`readMyUsersToRooms`) answers the caller's own rows, tombstones included, and the room list's first-page read reads the membership of each room the list shows that its page leaves out. A reader offline across a removal is therefore taken off the room by the tombstone the resume read answers. A membership the purge removed past the tombstone retention is answered by nothing, so its held row stays until the held state is cleared, the cost the overlay design accepts. The offline cache restores the room rows the list shows and the viewer's memberships beside them, each at its version, so an offline reload shows the list the reader held.

## Key files

| File                                                                    | Role                                                                            |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `apps/web/server/trpc/routers/message/index.ts`                         | Message router (procedures above)                                               |
| `apps/web/app/store/message/room/index.ts`                              | The room store: the room list as a view over the overlay, and the room's writes |
| `apps/web/app/composables/message/room/useNavigateFromRemovedRoom.ts`   | The page's navigation off a room whose membership tombstoned                    |
| `apps/web/server/services/room/deleteRoom.ts`                           | The room's deletion: the room and its memberships tombstoned in one batch       |
| `apps/web/server/services/room/announceRoomMemberDeparture.ts`          | A departure's events, with the membership row to the leaver's tabs              |
| `apps/web/server/services/message/createUserMessage.ts`                 | Send pipeline: slowmode claim, object write, ProcessNotification publish        |
| `packages/db-schema/src/objects/room/schema.ts`                         | The room object's tables: messages, reactions, scheduled messages               |
| `apps/realtime/src/durableObjects/RoomObject.ts`                        | The room object: message writes and reads, votes, and the broadcast to sockets  |
| `packages/db-schema/src/models/message/MessageType.ts`                  | Message type discriminator                                                      |
| `apps/web/shared/services/message/MessageTypeOperationPermissionMap.ts` | Which operations each type supports, and for whom                               |
| `apps/realtime/src/services/room/applyPollVote.ts`                      | The vote applied to a stored poll body                                          |
| `packages/db-schema/src/models/realtime/RoomEvent.ts`                   | The frames a room's socket carries                                              |
| `apps/web/app/composables/message/events/useMessageEvents.ts`           | The client's handlers for a room's message frames                               |

## Notes

- Never bypass `createUserMessage` when adding a message-producing path — timeout, `SendMessages`, read-only, slowmode, and word-filter checks happen there and in the member procedures. `forwardMessage` is the one exception: it fans out over N rooms with a per-room `assertCanCreateMessage` and cloned files, so it reproduces the pipeline instead of calling it. Any _new_ path goes through `createUserMessage`.
- **Send order is fixed on every send path**, following [persist then notify](../../architecture/persist-then-notify/design.md): `assertCanCreateMessage` → claim the slowmode clock (`createUserMessage`'s one guarded D1 update, since D1 has no interactive transaction, or `updateUserToRoom` on a forward) → the room object's write and broadcast → the object's own post-write work, its sender's index (asked again from the object's alarm until it takes the message) and the mention counts, each sent to the member it names → best-effort side effects in `createUserMessage` (thread follows, the notification publish). The clock advances _before_ the write because it is the value the next send is checked against — a send that skips it keeps comparing against a stale `lastMessageAt` and slowmode silently never applies, so it fails closed on a failed write rather than open on a failed update. A scheduled send claims the clock the same way, before its write, and drops its row when the claim faults. The same stamp moves `lastReadAt`, since a sender has read their own room. A claim that loses to the same member's racing send decides again on the clock that won, so slowmode refuses it only where the room has slowmode.
- **`lastMessageAt` is server-only.** It is the slowmode clock and nothing else: `updateUserToRoom`'s input carries `lastReadAt` — the read marker the room list's unread dot and Mark Unread From Here move, which a member who has never read the room counts from joining it — so a client can never reset the clock its next send is checked against. Only a send path writes `lastMessageAt`.
- **The room's `lastMessageAt` is its latest message's time.** It is a column of `rooms`, not the member's slowmode clock above. The room object's alarm writes it, the room list and the Direct Messages list sort by it, and a member's unread marker compares their `lastReadAt` with it. `updatedAt` is the row's own modification time, which a settings edit moves.
- **The room object has no joins.** Its SQLite holds the room's messages and nothing relational, so anything that must be joined (membership, who to notify) is read from D1, and the recipients are resolved at delivery by ProcessNotification.
- **Single owner per store transition.** The room-event handler (`useMessageEvents`) owns every remote-visible state change: its `createMessage`, `updateMessage` and `deleteMessage` handlers write the message list through `storeCreateMessage`/`storeUpdateMessage`/`storeDeleteMessage`, and the same rule holds across the room, userToRoom, emoji, pin, call, and member stores. A caller-side store mutation is kept only when it is a genuine optimistic write, an overlay entry that the server's answer confirms or a refusal drops (the [client data](../../architecture/client-data/design.md) rule), or when the broadcast excludes the actor's own device (the object's `excludeTag` for `device:<deviceId>`), so the socket can never reach the caller. No store applies a plain, non-optimistic mutation that a caller-reaching socket event would double-apply. An edit, an attachment removal and a poll vote are the awaited case of the second clause: `updateMessage`, `deleteFile` and `votePoll` answer the message the room stores, and the store applies that answer through `storeUpdateMessage`, which writes it to each copy the client holds that the answer is newer than (`updateMessageCopy`), so a copy already at that version does not hold back one behind it. The broadcast skips the sender's device, so the answer is the only copy it gets.
- **Idempotent by id.** A sender's other tabs hear their own send, and a forward's echo reaches the tab that sent it, since a forward names no device. A reconnect replays the messages after the last id it heard, so `storeCreateMessage` dedups on the message `id` via `createOperationData`, which ignores a create whose id the list already holds (`apps/web/app/services/shared/createOperationData.test.ts`, "createItem is idempotent"). Update and delete are set/filter operations that re-apply cleanly, locked in by "storeUpdateMessage is idempotent" in `apps/web/app/store/message/data.test.ts`. Re-emitting an already-applied event is a no-op. A reconnect also re-reads every message the client holds by id, not only the loaded window: the pinned list, a thread pane's replies, the quoted messages and the followed roots are copies beside the window, and each takes the change or the deletion the window takes, through the same funnel. A copy is refreshed by the same read, and the Followed Threads list drops a deleted root while its follow stays, so the thread can still be unfollowed.
- **Pinned and member lists keep the server's order.** The pinned list is paged newest message first, by message id, and a pin is placed at its id's position in that order; an edit does not move it, since the order is the room's and not the time of the last change. The member list is sorted by display name compared without regard to ASCII case (SQLite's `NOCASE`, which the client applies to the loaded list too), then by id, the order its cursor advances through, so a joined member lands where a later read would put them.
- **Ascending reads are one range read.** `readMessages` with a cursor reads the messages past it oldest first in a single query over the room's ids, so an ascending page comes back in send order without a second read to put it right.
- **A message and its search row land together.** The object writes the message, its search row and its reactions in one synchronous turn, so no index names a message the reads cannot find. A socket that connects with `after` is replayed every live message after that id before it hears anything live, so a message sent while a page loads is held by the replay rather than missed. The replay is bounded, so a long absence leaves the rest to the client's own refresh.
- **Every change to a message's row raises its `version`.** The database raises the version in the same statement as each change to a live row, so a pin, a vote, the removal of a link preview or a file, and an edit all raise the version a reconnect orders by (`refreshLoadedMessages`), and the reconnect applies a row through the same version gate as a live event. `updatedAt` is the time of the change and orders nothing: two changes in one millisecond share it, and the Worker's clock can run backwards. A delete writes its tombstone in one bulk update over a page of messages instead (`#tombstoneMessages`), which raises each version and sets `updatedAt` in that same statement. An edit also sets `editedAt`, the time of the last edit, which the `(edited)` label reads; a message never edited has none.
