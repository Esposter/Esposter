# Account Deletion

The Delete account card in user settings removes one account and the content it owns. A typed confirmation starts the sweep, which walks each store the [user data inventory](../../architecture/user-data-inventory/design.md) lists as keyed to the account. Each row of that inventory names the removal its store gets. The account's row is deleted last, so a sweep that fails partway is replayed from the same job until nothing is left.

## The request

`user.deleteAccount` in `apps/web/server/trpc/routers/user.ts` writes `deletionRequestedAt` on the user row in D1, sends one `DeleteAccount` job carrying the user id to its queue, and then ends every session the account holds. A failed send fails the request, and the sessions stay open. `deleteAccountSessions` ends the sessions: it revokes each one by the token it was read with, and each row's removal closes that session's sockets through the session delete hook ([session and device management](../session-device-management/design.md)), so the caller is signed out everywhere.

The mutation does not sweep. A sweep walks every room the account is in and every object it holds, so it outlasts a request; the caller is answered once the job is accepted.

```mermaid
sequenceDiagram
  participant Person
  participant Mutation as user.deleteAccount
  participant DB as D1
  participant Q as DeleteAccount queue
  Person->>Mutation: Confirm with the typed display name
  Mutation->>DB: Set deletionRequestedAt
  Mutation->>Q: Send the job with the user id
  alt send fails
    Mutation-->>Person: Error, still signed in
  else send accepted
    Mutation->>DB: End each session and close its sockets
    Mutation-->>Person: Signed out
  end
```

The confirmation lives in `apps/web/app/components/User/DeleteAccountCard/Index.vue`, which the settings page mounts for a signed-in person. It opens the shared `apps/web/app/components/Ui/ConfirmDialog.vue`, whose confirm button stays disabled until the typed name matches the person's display name. The dialog lists the kinds of content the deletion keeps, from `AccountDeletionKeptItems`.

## The sweep

The jobs Worker's queue consumer for the `DeleteAccount` job passes the message to `deleteAccountHandler`, which runs the steps below in this order. A step that throws fails the job, and the queue retries it.

```mermaid
flowchart TD
  Job["DeleteAccount job"] --> Rooms["Owned rooms<br/>prefixes, object deleted, memberships tombstoned, room row"]
  Rooms --> Resources["Owned resources<br/>purge per resource"]
  Resources --> Messages["Messages in member rooms<br/>erased in each room's object"]
  Messages --> Reactions["Reactions and presence in member rooms<br/>removed and left in each room's object"]
  Reactions --> Person["The person's object<br/>reminders, indexes, watches"]
  Person --> Charged["Charged objects<br/>from the storage ledger"]
  Charged --> Prefixes["User object prefixes"]
  Prefixes --> Exports["Export archives<br/>named by dataExports rows"]
  Exports --> Actors["Moderation actors<br/>blanked"]
  Actors --> User["User row<br/>deleted last"]
```

The order is the mechanism. The user row goes last because its cascade removes the `dataExports` rows that name the export archives, so the archives must be removed first.

1. **Owned rooms.** Each room the account owns is deleted one at a time, as an owner's departure deletes it: `leaveRoom` deletes the room for everyone when its owner leaves, and that is `deleteRoom`. The step removes the room's `{roomId}/` prefix in `message-assets` and its `rooms/{roomId}/` prefix in `public-user-assets`, which holds the room's profile images. Its members are read next, and the room's object is deleted with `deleteAll` given those members, since the object removes each member's reminders for the room with it. `deleteAll` takes the room's messages, reactions, search rows, scheduled messages and alarm with it, and closes its sockets. It sends nothing of its own. The scheduled messages are other people's too, and each sender's index publishes its own removal through its invoke as the object makes it. The step then tombstones each membership the room still has, and sends each member's object its tombstone with `updateUserToRoom`, the call `deleteRoom` makes, so a member's room list drops the room at the version the removal left. A member whose object cannot be reached loses that one update and sees the removal on reload. The room's row goes last, since a replay finds the room by that row, and its cascade removes the moderation log and notes.
2. **Owned resources.** Each resource the account owns goes through the purge the recycle bin's timer runs for an expired one: its objects under the resource prefix in `resource-assets`, then its storage ledger rows, then the row, whose cascade removes what the resource owns in the database, in the order that makes a replay safe.
3. **Messages in member rooms.** The sweep reads the memberships that remain once the owned rooms are gone. In each of those rooms the room's object erases the account's messages: their text, files and link previews are cleared and the rows are tombstoned, in the same transaction that updates each message's search row, and each tombstone is sent to the room's viewers. A moderation ban only tombstones, which hides a message without clearing its text, so the sweep does more than the ban does. The scheduled messages the account set are named by its own index rather than by the rooms, so each is removed in the room it was set in, including a room the account has left.
4. **Reactions and presence in member rooms.** In each of those rooms the room's object removes the account's reactions. An emoji row the account reacted to is left with no reactor when the account is its only reactor. Otherwise the account is taken out of its reactor list. The rule is the room object's own, the one a member's take-back of a reaction runs too. Each change is sent to the room's viewers as `updateEmoji`, so an open room shows the removal live. Then the account leaves each of those rooms' online sets with `removeMember`: its sockets there close, and each member the room still has online is sent `leaveRoom`, so the room drops the account from its member list live. Each of the two room calls is best-effort, as `announceRoomMemberDeparture` makes them: a `removeMember` that fails is logged, its `leaveRoom` still goes out, and the sweep moves on to the next room rather than failing the job. A room whose call fails is not revisited, since its membership was tombstoned before the call, so what that call left undone stays undone and the log is its record.
5. **The person's object.** `eraseAccountUserObject` calls the account's user object, which empties its reminders, TodoList reminders, joined calls, scheduled-message index, sent-message index and topic watches, and clears its alarm. It runs after the rooms those indexes name are swept, so a replay finds the object empty and the rooms already erased. The reminders are the one store the sweep reaches by the person's own id rather than through a room.
6. **Charged objects.** `listChargedBlobsByUser` reads the account's rows in the storage ledger, grouped by bucket. `deleteStorageBlobs` removes each bucket's objects and releases their charge, which sends the storage usage change to the owner's user object. The sweep never lists a prefix to find these files.
7. **User object prefixes.** `deleteUserDirectories` removes everything under `{userId}/` in `genshin-assets`, `public-user-assets`, `user-assets` and `clicker-assets`. It is a prefix delete that lists keys in pages and deletes them in batches of up to a thousand, and an empty prefix counts as done. The clicker and user-assets buckets each hold the person's save under the prefix.
8. **Export archives.** `deleteAccountDataExportArchives` reads the object key of each `dataExports` row the account owns. It skips a row that names no object, which is a queued export with no archive yet, and deletes the named objects in `user-assets` through `deleteBlobs`. The archive is named by its export id under `exports/` and sits under no user prefix, so its row is the only way to find it. An archive an earlier attempt already removed counts as done.
9. **Moderation actors.** `clearAccountModerationActor` sets the account's `actorUserId` to null on every moderation log row it took as a moderator, in every room, so each room keeps the record without the person's name. It is one D1 update served by the actor index, and a replay finds no rows left to blank.
10. **User row.** `eraseAccountUserRow` deletes the user row and nothing else. The cascade removes the person's likes, posts and their replies, and each removed row moves the counts it feeds through the trigger on its table, so the counts and the stored rankings are left at their recomputation with no recount or ranking statement of the job's own. The same delete sets the target of each kept moderation record that names the person to null, through its foreign key (see Decisions).

A profile image's presigned upload URL outlives the request that minted it, so an image can land in `public-user-assets` after the sweep has passed. The landing's object-create notification sends it to the `DeleteOrphanedProfileImage` queue, and `deleteOrphanedProfileImageHandler` deletes it when the account row is gone or carries `deletionRequestedAt`, and keeps it for an account in use. It is the one reader of the marker outside the mutation.

Every step treats an already-gone target as done. A missing object's delete counts as done in `deleteBlobs`, an empty prefix is done, and an object an earlier attempt removed does not fail the rest of its bucket in `deleteStorageBlobs`. A failed step fails the job. Queues deliver at least once, and `DeleteAccount` is an idempotent job, so its queue retries it and a replay runs every step again and finds only what is left.

## Decisions

**The marker is the row, and the user row goes last.** A resource's purge already works this way: the D1 row is the durable marker, every external sweep treats an already-gone target as success, and the row is deleted last, so a replay after any failure finds the same work. Deleting the user row first would cascade away the rows that still name the work.

**The readers are told by topic, named before the first step.** A sweep removes rows that other people's reads show: a friendship, a request, a block, a post thread, a ban or a log entry, and a bookmark or a thread follow that cascades with a room or resource. The sweep runs in the unit its queue message runs in, and that unit publishes the topics each of its writes names once it settles, whether the run succeeded or not, so a reader is told even when the run that removed a row is the one that failed. The objects it reaches publish their own writes through their `invoke`, so no topic is named by hand.

**The send comes before the sessions.** A failed send fails the request with the person still signed in, and the person can confirm again. The marker is written first, so a failed send leaves `deletionRequestedAt` set. The sweep does not read the column, since it takes the account from the job, and a retry sets it again.

**Owned rooms are deleted, as an owner's departure deletes them.** Account deletion does what `leaveRoom` already does for an owner, rather than inventing a transfer. Transferring ownership is a feature with its own design, and it is the reason to revisit this.

**A failed room call is logged, and the sweep goes on.** The membership is tombstoned before its call, so a retry does not find it again, and failing the job would only hold back the rooms and members after it. Each call in step 1's notices and step 4 is therefore best-effort, and logs its failure.

**Messages leave, and reactions are unshared.** A message is attributed to its author, so the sweep removes the author's content from every room the account is still in. A reaction is one row shared by everyone who reacted with that emoji, so the sweep takes the account out of a shared row and leaves a row it holds alone with no reactor, as the reaction's own removal does. Both writes are the room object's own, so a room's text, reactions and search rows change in one place and in one transaction.

**Search needs no sweep.** A room's search rows live in the room's object, so `deleteAll` removes them with the room, and an erased message's row is rewritten in the same transaction as the message.

**Open rooms see the erasures live.** Each room's object erases the account's messages and reactions and broadcasts each removal to the room's viewers, the same events a moderation ban sends, because the object that erases is the one that broadcasts.

**Blob prefixes are swept by prefix, and the archive by its row.** A user's `{userId}/` prefix holds what they wrote in the buckets above, so the sweep lists no keys beyond the prefix. The export archive sits under no prefix, so the sweep reads its row instead.

**Resources go through the purge that exists.** `purgeResource` already deletes a resource's objects and ledger rows, then the row, in a safe order, so each owned resource is passed to it.

**The foreign keys remove or clear.** A reference to a user or a room is a foreign key whose action follows what the referencing row is to the domain. A row that belongs to the person or the room cascades with it, so deleting the row removes it. A moderation record kept as the audit trail sets its reference to null. No step deletes accounts or rooms' dependent rows by hand.

**A kept record clears the name of the person it names.** A moderation record in another person's room that names the account as its target is kept, so its reference is set to null rather than left holding the id. An id with no account behind it would be a name in every room's log that nothing could resolve. The moderator side already avoids that by clearing its actor the same way (step 9).

**Counts move with the rows the cascade removes, and the row goes in one statement.** The erasure is one delete of the user row, and each removed like or post moves the count it feeds through its trigger, so no recount runs before or after it. The stored ranking is a generated column of its count, so it follows the count with no write of its own.

**A post's ranking is a generated column of its like count.** The stored `ranking` is `getPostRanking`'s function of the like count and the post's creation time, computed by the database from the row itself, so a removed like moves the ranking with its count and the erasure writes nothing for it.

## Rejected

- **Sweeping inside the mutation.** It makes the caller wait on storage listings and every room object, and a failure halfway leaves the answer unknown.
- **Anonymising messages instead of deleting them.** It keeps the content, which is what a deletion is for.
- **Transferring owned rooms.** It adds an ownership model the platform does not have.

## Limits the spec states

- The sweep finds a person's rooms through their memberships, so a message they wrote in a room they have since left stays attributed to them. Their scheduled messages are the exception, since the index names them whatever room they are in.
- Moderation records in other people's rooms where the user is the moderator, and resource activity on resources the user does not own, are kept as the platform's audit trail, with the moderator's id set to null by the sweep. Moderation records in other people's rooms that name the user as target are kept too, with the target set to null by the foreign key, as the spec states. Whether that retention is lawful is an owner decision.
- A like the erased person changes while the erase runs is removed at the value it holds when the cascade reaches it, and its trigger moves the count by that value, so the count stays at its recomputation.

## Key files

| Path                                                                     | Role                                                                                                                           |
| :----------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| `apps/web/server/trpc/routers/user.ts`                                   | The `deleteAccount` mutation                                                                                                   |
| `apps/web/server/services/user/deleteAccountSessions.ts`                 | Ends the account's sessions; their sockets close with their rows                                                               |
| `apps/web/app/components/User/DeleteAccountCard/Index.vue`               | The Delete account card and its typed confirmation                                                                             |
| `apps/web/app/components/Ui/ConfirmDialog.vue`                           | The confirmation dialog that gates on the typed name                                                                           |
| `apps/web/app/services/user/settings/AccountDeletionKeptItems.ts`        | The kept list the confirmation names                                                                                           |
| `packages/db-schema/src/schema/auth/usersInAuth.ts`                      | The `deletionRequestedAt` marker                                                                                               |
| `packages/db-schema/src/services/message/createRoomTargetUserColumns.ts` | The moderation records' target, a foreign key set to null when the account row is deleted                                      |
| `packages/db-schema/src/schema/auth/accountsInAuth.ts`                   | The `accounts` foreign key, cascading                                                                                          |
| `packages/db-schema/src/models/queue/DeleteAccountQueueMessage.ts`       | The job's message, parsed on receipt                                                                                           |
| `packages/db-schema/src/services/queue/QueueJobMaxRetriesMap.ts`         | The retry count per job, `DeleteAccount` among them                                                                            |
| `apps/jobs/src/handlers/deleteAccountHandler.ts`                         | The sweep, in order                                                                                                            |
| `apps/jobs/src/services/account/`                                        | One service per step                                                                                                           |
| `apps/jobs/src/services/account/clearAccountModerationActor.ts`          | Blanks the moderator id on the account's moderation log rows                                                                   |
| `apps/jobs/src/services/account/eraseAccountUserRow.ts`                  | Deletes the user row; the cascade moves each count through its trigger                                                         |
| `apps/jobs/src/handlers/deleteOrphanedProfileImageHandler.ts`            | Removes a profile image that lands after the sweep                                                                             |
| `apps/realtime/src/durableObjects/RoomObject.ts`                         | The room object: `deleteAll`, `deleteUserReactions` and the reaction rule it shares with a member's own take-back, the erasure |
| `packages/db/src/services/storage/listChargedBlobsByUser.ts`             | Reads the account's storage ledger rows                                                                                        |
| `packages/db/src/services/storage/deleteStorageBlobs.ts`                 | Removes charged objects and releases their charge                                                                              |
| `packages/db/src/services/storage/deleteUserDirectories.ts`              | The `{userId}/` prefix sweep                                                                                                   |
| `packages/db/src/services/storage/deleteBlobs.ts`                        | Removes named objects, counting a missing one as done                                                                          |
| `packages/db/src/services/resource/purgeResource.ts`                     | The purge each owned resource goes through                                                                                     |
| `apps/web/server/trpc/routers/message/emoji.ts`                          | The emoji router, which applies the same reaction rule                                                                         |
