# Derived fields

Each value the server derives on a row declares its kind once, beside its column. The database, the server's writes and reads, and the client's prediction then each keep that value right by the mechanism its kind names, so a new derived value costs one declaration and no list kept by hand.

## How it works

A derived column is declared where it is defined. A declaration helper wraps the column's builder, so a declaration cannot exist without its column, and the table collects its columns' declarations when it is built. Four consumers read them: the generated set, the row types, the overlay and the trigger template. Each value is then kept right by the mechanism its kind names. An aggregate over rows of the same store is maintained by triggers. A counter or an assigned value is written by a helper inside the write's own batch. A value whose contributing rows sit in another store is repaired by a reconcile. A value over its own row is a stored generated column.

```mermaid
flowchart LR
  D["Column declaration<br/>kind, with the inputs and prediction its kind names"] --> T["Table build<br/>collects declarations"]
  T --> G["Generated set<br/>held to a fresh generation"]
  T --> R["Row types and overlay<br/>derived keys readonly"]
  T --> TR["Trigger template<br/>aggregates in the store"]
  TR --> DB[("Core database")]
  H["Counter and assigned helpers<br/>in the write's batch"] --> DB
  DB --> A["Write answer<br/>read of the rows the batch left"]
  A --> S["Derived store<br/>held value plus pending predictions"]
  P["Predictor<br/>inside the overlay write"] --> S
  S --> U["Displayed value"]
```

The sequence below follows one vote from the press to its settlement, including the refused path.

```mermaid
sequenceDiagram
  participant V as Viewer
  participant O as Overlay write
  participant S as Derived store
  participant W as Server batch
  participant DB as Database
  V->>O: press vote
  O->>S: predict the difference from the held vote
  S-->>V: count shows at once
  O->>W: send the vote write
  W->>DB: insert or update the vote row
  DB-->>W: trigger moves the post's count and version
  W-->>S: answer with the post's values at the new version
  S->>S: settle the prediction
  alt refused
    W-->>S: error
    S->>S: drop the prediction and read the value back
  end
```

A failed mention count write is repaired by a reconcile for its room. The room object keeps one pending mark, so a burst of failures queues one recount.

```mermaid
sequenceDiagram
  participant M as Message write
  participant R as Room object
  participant Q as Reconcile queue
  participant J as Reconcile job
  participant DB as Core database
  M->>DB: write the message's mention counts
  alt the count write fails
    DB-->>M: error
    M->>R: request a reconcile
    alt the pending mark is younger than the window
      R-->>M: nothing queued
    else no mark, or it has expired
      R->>Q: enqueue the room
    end
  end
  Q->>J: deliver the room
  J->>R: reconcileDerivedCounts
  R->>DB: recount the mention counts and last message time from the messages
```

## Declarations

A declaration names the column's kind, and the kind decides what else it names. An aggregate names its contributor, its relation, a value column where its reduction is a sum or a max, and its prediction. A function or an inherited value names its inputs and its prediction. A counter or an assigned value names nothing more: it reads no columns, and its write's own entry carries the step or the value, so there is no prediction for the declaration to name. The five kinds are:

- **Aggregate**, a reduction over the rows that contribute to a target: `Count`, `Sum` or `Max`. Its relation is `Foreign`, where one column names the single target, or `Ancestors`, where a JSON array names every target.
- **Function**, a pure function of columns on the same row.
- **Inherited**, copied from a source row when the row is created and never changed.
- **Counter**, a step its write declares, added under the write's own guard.
- **Assigned**, a value the write determines.

A value is `Predicted` when the client may move it at once and `AnswerOnly` when only the server's answer sets it. A contributor is named by its table's database name, not imported, since the contributing table's foreign key imports the target's table and an import would be a module cycle. An event time, a stamp from the writer's clock such as a send or an unlock, is an input. Only a time reduced over other rows is an aggregate.

## Decisions

- **The declaration sits on the column, not in a map on the table's options.** A map keyed by column name would be a second line to change on a rename, and a stale key would read as a derived value that no longer exists.
- **No registry of derived columns.** A registry is a list kept by hand beside the declarations, and it drifts the first time a declaration lands without its entry. The generated set is derived from the declarations, so it cannot drift.
- **A type-level marker, and a runtime declaration.** A type alone cannot tell the predictor which relation a value moves along, and a runtime property alone cannot make a row type readonly. Both are needed, and each is one declaration.
- **The marker's shape is the one a type test proves.** A plain number stays assignable where the server writes the value through a SQL expression, and becomes readonly where a client reads it. The brand is an optional string-keyed property, `DERIVED_VALUE_KEY`, which `DerivedKeys` reads off a row. A unique-symbol brand fails declaration emit (TS4023) in every schema module that infers a table's type, since the symbol cannot be named from them. The optional brand keeps a plain number assignable, and `derived.test-d.ts` holds both sides of the choice.
- **A patch names a derived key by moving it.** Every patch spreads the held row, so each derived key it carries comes along with the value it already held. Only a key the change gives a different value is named by the patch, and only that key is refused. A spread of an unchanged derived value passes. Presence alone cannot tell a copied key from a named one, which is why the refusal compares values. A change that leaves a derived key out keeps the held value, since the server alone derives it.
- **A write's step or assigned value is an entry, never a patch.** A counter step or an assigned value reaches the overlay as the entry's own declaration, which only its helper applies, so the overlay's refusal of a patch's moved key does not meet it.
- **A max across stores names no relation.** The room object's messages are another store's rows, and the store holds one room, so every contributing row moves the same row. Its only input is the value column.
- **One helper for each counter step, not per-site arithmetic.** A step written at each site is the arithmetic the derived fields replace, and a site that forgets the version raise leaves a stale version for the read to order against.
- **Reconcile over a two-phase commit.** The room's messages and the member rows sit in different databases, so no transaction covers both. A reconcile recounts from the source, which converges whatever order the failure took.
- **Answer-only is the default.** A value is predicted only where its write states the change and the screen showing it is held by the viewer. Each answer-only declaration records why, except a counter or an assigned value, which is answer-only by its kind.
- **The client predicts the same difference the trigger computes, and the answer replaces it.** The predictor is the one in TypeScript beside the overlay, and the server trigger is the one in SQL. The two compute the same difference, and the answer that names the server's value always has the last word.
- **Each write answers with the rows its batch read, not a list built from the declarations.** A vote or a comment names the posts it changed, and the read of those rows at the end of its batch is the answer. The declarations build no answer, so a new write declares the rows it answers with.

## Server maintenance

### Aggregates in the store

`createDerivedTriggerSql` writes, for each contributor and relation, an after-insert trigger, an after-delete trigger, an after-update trigger over the columns the contribution reads, and a before-update trigger that refuses a change to a relation's key column. A contribution is zero when its row is removed, so a removal moves its targets by the difference its removal makes. Each move raises the target's version and leaves its update time alone, since a count is not an edit. The key-column trigger keeps a row from leaving one target without its contribution moving with it.

The derived triggers migration recomputes each count once from its rows. The ranking migration rebuilds the posts table in the keep-aside form, creates each trigger once, and stores the ranking as a generated column over the definition `getPostRanking` states. A test holds the stored ranking to that definition on the rows a random sequence of votes and comments leaves.

### Counters and assigned values in the write's batch

`applyCounterDelta` returns the set entry of a step: the column plus its delta, floored at a declared minimum where one is given. `applyAssignedValue` returns the set entry of a value the write determines. Each entry rides in the write's own update or upsert conflict update, so the statement that moves the value also raises its row's version and no caller names a version. An insert's own values stay in the insert, since the insert creates the row. A write's own precondition stays where it was, and the database's check constraints refuse an out-of-range result, so a refused step fails its batch.

The helpers serve the invite join's step, the achievement counter, the mention counts, the view count, the storage ledger's reconcile and release, the resource's content and publish writes, and the mention reset.

### Values that cross a store

A mention count is a row of the core database, and the contributing messages are rows of the room object's own store. No trigger reaches across that boundary. The write that stores a message updates its members' mention counts through the helper after its own write. When that update fails after the message is written, the write asks the room's object for a reconcile. The room's last message time has the same shape: the room object's clock writes it to the core database.

### Writes and reads that answer

A vote or a comment write keeps its guards and ends its batch with a read of the posts it changed, through `readDerivedFields`. The answer therefore holds the values the batch's statements left, at the versions they now hold, and no later write can change them before the read. A refused write answers with its error and no values. The client applies a write's answer through `takeCounts`, and reads each counted post again in the background, since another viewer's change may have moved it too.

### The guarded read

`derived.readFields` is a public, rate-limited procedure. Its answer is held to a guard:

- It answers only the tables `DERIVED_FIELDS_TABLE_NAMES` lists, and its input enum refuses any other name. The list holds `post_posts` today. Each listed table has an entry in `readDerivedFields`'s column map, which the type check requires.
- It answers a row only while the row is live. A public read of a post, `readPost` and `readPosts`, answers no removed post, so the read answers none either. The write paths that touch a row, including a removal, ask for a removed row with `includeRemoved`, since their answers carry the counts their batches left.
- A table joins the list only when its derived values are as public as the rows its public read returns. Post counts join because the post reads are public and carry each live post's counts.
- A table whose rows are scoped to a caller never joins. A room's mention counts and a user's storage are read by their own guarded procedures, `userToRoom.readMyUsersToRooms` and `storage.readUsage`, which answer only the caller's rows. They reach a client in those reads, on the owner's socket where the server pushes them, or in the answer of a write that changes them.

The read takes at most `MAX_DERIVED_FIELDS_KEYS_PER_READ` keys, and a client reads a larger set in chunks, each awaited before the next.

## Reconcile across stores

The room object keeps one pending mark in memory. A failed mention count write requests a reconcile, which queues a `ReconcileDerivedCount` job for the room and sets the mark, unless the mark is set and younger than `RECONCILE_PENDING_WINDOW_MS`. The window is the queue's retry delay times the job's maximum retries, so a job the queue has given up on stops blocking the room once the window passes, and the next failure queues its own reconcile. An enqueue that fails clears the mark, so the next failure tries again.

The job calls the room object's `reconcileDerivedCounts`. It clears the mark before it reads, then recounts each member's mention count and the room's last message time from the room's messages. A recount writes the values its messages give, so a redelivery writes the same values again.

A reconcile recounts a whole room's mention counts, and reads only the messages a member could still count: those written from the earliest point any live member's count can move from, which is the later of that member's join and last read. Its cost is therefore bounded by the room's unread history rather than its whole history, and a burst of failures costs one recount.

## Client

The derived store, `useDerivedStore`, holds for each table, row and field the value it has and the version that value arrived at. A value arrives only at its version or a later one, so an older read in flight never overwrites a newer value. It also holds, for each write, the predictions the write has not settled. Every display reads the held value plus the predictions still pending for it.

The predictor runs inside the overlay write. For each row the write sets, it compares the row with the one it replaces and emits the difference each declared relation gives each target. `getPredictedAggregates` selects the aggregates the client predicts: the `Predicted` counts and sums on post rows, not a `Max`. A create's before is zero, which is exact because a new row has no contributors yet. An update's or a removal's before is the held row, and a removal predicts a comment's own count from the subtree count it holds, only where that count is held and current. The mention reset is the one counter the client predicts, through the assigned entry its write states. Every other counter, assigned value and inherited copy waits for its answer, and so does a copy from a parent the client does not hold.

An answer applies through `takeCounts` and settles its prediction. A refused write drops its prediction and reads the value back.

When every write issued against a held state has settled, the held values match the server's values at their versions. A read can carry a pending write's effect, so a read of a row with a pending prediction waits and lands as the row's last pending prediction settles, and a write is never counted twice on screen. A write's own answer is the exception: it applies at once, since the write queue orders it behind the writes before it.

A patch to a derived key is refused at runtime by the overlay. The overlay's table reports each table's derived names, and a patch that gives a derived key a value other than the held one is refused, while one that copies the held value passes. Drafts omit the derived keys, and each overlay row type carries them readonly.

## Enforcement by rung

Each rule is held by the highest rung that can carry it.

| Rung         | What holds                                                                                                                                                                                                                                | Where                                                                                                                                                                                                                                                                    |
| :----------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Construction | derived keys are readonly in the row types and absent from the drafts, so a client write to one is a type error                                                                                                                           | `packages/db-schema/src/models/derived/DerivedRow.ts`, `packages/db-schema/src/models/derived/DerivedDraft.ts`, `apps/web/app/models/shared/overlay/ViewRow.ts`, `packages/db-schema/src/services/derived/derived.test-d.ts`                                             |
| Structural   | one store, one predictor, one trigger template, one read procedure, and one helper pair for counters and assigned values                                                                                                                  | `apps/web/app/store/derived/index.ts`, `apps/web/app/services/derived/predictDerivedFields.ts`, `packages/db-schema/src/services/derived/createDerivedTriggerSql.ts`, `apps/web/server/trpc/routers/derived.ts`, `packages/db/src/services/derived/applyCounterDelta.ts` |
| Build        | the generated set is regenerated and held to a fresh generation, and the migrated database holds exactly the triggers the template writes                                                                                                 | `scripts/src/services/derived/checkDerivedColumns.ts`, `packages/db-mock/src/createDerivedTriggerSql.test.ts`                                                                                                                                                            |
| Lint         | an object-literal `.set` naming a count other than a max, the ranking, a counter or an assigned value is refused outside tests, with the names read from the generated set                                                                | `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedDerivedSyntaxes.ts`                                                                                                                                                                                          |
| Test         | a random sequence of votes and comments holds every in-store aggregate and the ranking to recomputation, a removed post is not answered, the reconcile and its pending window are held, and each counter step is held by its write's test | `apps/web/server/trpc/routers/derived.test.ts`, `apps/realtime/src/durableObjects/RoomObject.test.ts`, `apps/jobs/src/handlers/reconcileDerivedCountHandler.test.ts`, `apps/web/server/trpc/routers/invite.test.ts`, `apps/web/app/store/storage.test.ts`                |

A counter and an assigned value are held by the lint rung too: a literal `.set` of one of those columns is refused in production code. Their helpers write a computed key the selector does not read, so the write names the entry the helper returns. Tests seed a fixture's starting value by hand and are outside the rung, so each write is still held by its own test.

## Classification

Every integer, real and timestamp column of the schema is read against its writer. The declared columns are the ones whose writer computes the value from other data, a step, or a copy. Each is listed below with the writer it is read against.

Declared columns, grouped by kind:

| Kind              | Columns                                                                                                                                                                                                                                                              |
| :---------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Aggregate` Count | `posts.commentCount`, over the reply's `ancestorIds`                                                                                                                                                                                                                 |
| `Aggregate` Sum   | `posts.likeCount`, over `likes.value` by `likes.postId`                                                                                                                                                                                                              |
| `Aggregate` Max   | `rooms.lastMessageAt`, over the room object's `messages.createdAt`, with no relation                                                                                                                                                                                 |
| `Function`        | `posts.ranking`, from `createdAt` and `likeCount`                                                                                                                                                                                                                    |
| `Inherited`       | `posts.depth` and `posts.ancestorIds`, from `parentId`; `resourceActivities.publishVersion`, from `resourceId`                                                                                                                                                       |
| `Counter`         | `usersToRooms.mentionCount`, `invites.uses`, `users.storageBytesUsed`, `apiKeys.requestCount`, `apiKeys.remaining`, `resources.contentVersion`, `resources.revisionVersion`, `resourceViews.count`, `resourcePublications.publishVersion`, `userAchievements.amount` |
| `Assigned`        | `resources.contentSize`, `resourcePublications.publishedContentVersion`, `resourceVersions.plaintextBytes`, `resourceVersions.storedBytes`                                                                                                                           |

The writers that confirm them:

- `posts.commentCount` is moved by the triggers on `post_posts`: a reply's insert and a change to its `deletedAt` step each post over the reply's `ancestorIds`.
- `posts.likeCount` is moved by the triggers on `post_likes`, by the vote's value and by the difference of a changed vote, from the same template.
- `rooms.lastMessageAt` is the maximum of the room object's message clock, written to the core database by the room object (`apps/realtime/src/durableObjects/RoomObject.ts`).
- `posts.ranking` is `getPostRanking` of the like count and the post's creation time. The table stores it as a generated column, so no write names it.
- `posts.depth` is the parent's depth plus one, and `posts.ancestorIds` is the parent's ancestors plus the parent, both written at insert.
- `apiKeys.requestCount` and `apiKeys.remaining` are written by the api-key library's guarded rate-limit update, which steps them and resets them from the refill. That writer is a library outside this repository's write path, so the counters are read against its step.
- `resourceActivities.publishVersion` is copied from the publication's version by the publish batch.

Columns the classification reads as inputs rather than derived values, with the reason:

- `callSessions.threadRootId`. Nothing copies it. The caller names the thread when it joins, and `requireThreadRoot` checks that the root exists (`apps/web/server/trpc/routers/call/index.ts`, `apps/web/server/services/message/call/requireThreadRoot.ts`).
- `surveyResponses.modelVersion`. Creation leaves it at its column default, and an update stores the client's stated version plus one under a conditional update (`apps/web/server/trpc/routers/survey.ts`). It is a concurrency token the client states.

Candidates that are inputs, each recording an event or a key:

- `usersToRooms.lastMessageAt` is the slowmode clock, stamped with the send's own time by the send guard (`packages/db/src/services/message/moderation/claimMessageSendSlot.ts`).
- `userAchievements.unlockedAt` is the time the counter crossed its goal, stamped in the same batch (`apps/web/server/trpc/plugins/achievementPlugin.ts`).
- `resourceVersions.version` and `resourceVersionAssets.version` are components of the version's primary key, which the write names (`packages/db-schema/src/schema/resource/resourceVersionsInResource.ts`).

Every other column is a plain input, and its reason is one of these:

- **Metadata.** `createdAt`, `updatedAt`, `deletedAt` and `version` are set by the row builder (`packages/db-schema/src/createMetadataSchema.ts`), and none is a value of other rows.
- **Events and leases.** Timestamps stamped by a writer's clock for an event, or set from a duration: `deletionRequestedAt`, `reconciledAt`, `readyAt`, `revisionTakenAt`, `editedAt`, `connectedAt`, `startedAt`, `lastReadAt`, `timeoutUntil`, `retryAt`, `runAt`, `dueAt`, `bumpDueAt`, the `expiresAt` columns, the rate limiter's `lastRequest` and `lastRefillAt`, and `expirationTime`.
- **Settings, limits and caller state.** The user settings, `roomRoles.position`, `roomCategories.position`, `roomFilters.timeoutDurationMs`, `moderationLogs.durationMs`, `rooms.maxFileSizeBytes`, `rooms.slowmodeMs`, `invites.maxUses`, and the rate limiter's limits. Each is written from the caller's input.
- **Keys and references.** `messageId`, `replyToId`, `threadFollows.threadRootId` and `callSessions.id`.
- **Ledger inputs.** `storageLedger.declaredBytes` and `countedBytes`, which the storage counter reads.
- **The sum's value.** `likes.value`, the vote the sum reads.

## Key files

| File                                                                            | Role                                                                                                      |
| :------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------- |
| `packages/db-schema/src/sqliteTable.ts`                                         | collects each column's declaration onto its table                                                         |
| `packages/db-schema/src/services/derived/derived.ts`                            | the declaration helper, wrapping a column's builder                                                       |
| `packages/db-schema/src/services/derived/constants.ts`                          | the keys the declaration, table and brand are stored under                                                |
| `packages/db-schema/src/services/derived/createDerivedTriggerSql.ts`            | the trigger template each aggregate relation is written from                                              |
| `packages/db-schema/src/models/derived/DerivedRow.ts`                           | a row with each derived key readonly                                                                      |
| `packages/db-schema/src/models/derived/DerivedDraft.ts`                         | a draft without the derived keys                                                                          |
| `packages/db-schema/generated/derived/derivedColumns.json`                      | the generated set                                                                                         |
| `packages/db-schema/src/schema/post/postsInPost.ts`                             | declares the post counts, the ranking and the inherited columns                                           |
| `packages/db-schema/src/schema/message/usersToRoomsInMessage.ts`                | declares the mention count                                                                                |
| `packages/db-schema/src/schema/message/roomsInMessage.ts`                       | declares the last message time, reduced over the room object's messages                                   |
| `packages/db-schema/src/schema/message/invitesInMessage.ts`                     | declares the invite's uses                                                                                |
| `packages/db-schema/src/schema/message/callSessionsInMessage.ts`                | records the thread root as an input, declared by no kind                                                  |
| `packages/db-schema/src/schema/auth/usersInAuth.ts`                             | declares the storage bytes counter                                                                        |
| `packages/db-schema/src/schema/auth/apiKeysInAuth.ts`                           | declares the request count and the remaining budget                                                       |
| `packages/db-schema/src/schema/resource/resourcesInResource.ts`                 | declares the content size and the two content versions                                                    |
| `packages/db-schema/src/schema/resource/resourceViewsInResource.ts`             | declares the view count                                                                                   |
| `packages/db-schema/src/schema/resource/resourcePublicationsInResource.ts`      | declares the published content version and the publish version                                            |
| `packages/db-schema/src/schema/resource/resourceVersionsInResource.ts`          | declares the plaintext and stored bytes                                                                   |
| `packages/db-schema/src/schema/resource/resourceActivitiesInResource.ts`        | declares the publish version as inherited                                                                 |
| `packages/db-schema/src/schema/resource/surveyResponsesInResource.ts`           | records the model version as an input, declared by no kind                                                |
| `packages/db-schema/src/schema/achievement/userAchievementsInAchievement.ts`    | declares the achievement amount                                                                           |
| `packages/shared/src/services/post/getPostRanking.ts`                           | the ranking definition the stored column is held to                                                       |
| `packages/db/src/services/derived/applyCounterDelta.ts`                         | the set entry that steps a counter, floored where declared                                                |
| `packages/db/src/services/derived/applyAssignedValue.ts`                        | the set entry that writes an assigned value                                                               |
| `packages/db/src/services/message/incrementMentionCounts.ts`                    | steps each member's mention count through the counter helper                                              |
| `packages/db/src/services/message/recountMentionCounts.ts`                      | recounts the mention count of each member from the messages of a room                                     |
| `packages/db/src/services/storage/reconcileStorageLedgerEntry.ts`               | repairs a storage ledger entry, its step through the counter helper                                       |
| `apps/web/server/db/migrations/core/20261129062655_derived_triggers`            | the one recompute of each count                                                                           |
| `apps/web/server/db/migrations/core/20261129063529_posts_ranking_stored`        | the derived triggers and the stored ranking, with the keep-aside rebuild                                  |
| `packages/db-mock/src/createDerivedTriggerSql.test.ts`                          | holds the migrated database's triggers to the template                                                    |
| `scripts/src/derived/index.ts`                                                  | the command that writes the generated set, `pnpm -C scripts derived:gen`                                  |
| `scripts/src/services/derived/checkDerivedColumns.ts`                           | names each difference between the committed set and a fresh generation                                    |
| `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedDerivedSyntaxes.ts` | refuses an object-literal `.set` that names a count other than a max, or the ranking                      |
| `apps/web/app/models/shared/overlay/Draft.ts`                                   | the overlay's draft omits each derived key                                                                |
| `apps/web/app/models/shared/overlay/ViewRow.ts`                                 | the overlay's read type, each derived key readonly                                                        |
| `apps/web/app/services/shared/overlay/createTable.ts`                           | reports each table's derived names                                                                        |
| `apps/web/app/services/shared/overlay/getHeldRowEntry.ts`                       | refuses a patch that gives a derived key a value other than the held one                                  |
| `apps/web/app/store/overlay.ts`                                                 | runs the predictor inside each write, and settles or drops its predictions                                |
| `apps/web/app/store/derived/index.ts`                                           | the client's held derived values by table, row and field, with their pending predictions                  |
| `apps/web/app/services/derived/predictDerivedFields.ts`                         | the predictor: the difference each recorded write gives each target                                       |
| `apps/web/app/services/derived/getPredictedAggregates.ts`                       | the aggregates the client predicts, selected from the declarations                                        |
| `apps/web/app/services/derived/predictRemoval.ts`                               | a comment's removal, predicted from its held subtree count                                                |
| `apps/web/app/services/derived/applyPrediction.ts`                              | applies one prediction to the held values                                                                 |
| `apps/web/app/services/message/userToRoom/getUserToRoomAssignedEntry.ts`        | the assigned entry of the mention reset, which the client predicts                                        |
| `apps/web/app/store/post/like.ts`                                               | a vote's write, its prediction and its answer                                                             |
| `apps/web/app/store/post/comment/index.ts`                                      | a comment's write and removal, their predictions and answers                                              |
| `apps/web/app/store/storage.ts`                                                 | the storage usage the owner's row carries, applied at its version                                         |
| `apps/web/app/composables/post/usePostRows.ts`                                  | reads derived fields through the one store                                                                |
| `apps/web/shared/models/db/derived/ReadDerivedFieldsInput.ts`                   | the read's input, its key cap and the table list it accepts                                               |
| `apps/web/server/services/derived/readDerivedFields.ts`                         | the batched read by table and keys, live rows unless a write asks for removed ones                        |
| `apps/web/server/trpc/routers/derived.ts`                                       | the read procedure the client store calls                                                                 |
| `apps/web/server/trpc/routers/like.ts`                                          | the vote writes, each answered by the read at the end of its batch                                        |
| `apps/web/server/trpc/routers/post.ts`                                          | the comment writes, each answered by the read at the end of its batch                                     |
| `apps/web/server/services/post/tombstonePostSubtree.ts`                         | removes a subtree; the triggers move the ancestors of each removed row                                    |
| `apps/web/server/trpc/routers/room/index.ts`                                    | the invite join's step of the invite's uses, through the counter helper                                   |
| `apps/web/server/trpc/routers/userToRoom.ts`                                    | clears the caller's mention count through the assigned helper, and reads the caller's own membership rows |
| `apps/web/server/trpc/routers/storage.ts`                                       | reads the owner's storage row, which the server pushes on each change                                     |
| `apps/web/server/services/message/applyMentionCounts.ts`                        | requests a reconcile when a mention count write fails                                                     |
| `apps/web/server/services/storage/reserveStorageBytes.ts`                       | reserves stored bytes against the owner's quota                                                           |
| `apps/web/server/services/resource/incrementResourceViewCount.ts`               | the view count's step                                                                                     |
| `apps/realtime/src/durableObjects/RoomObject.ts`                                | the room's mention writes, its pending reconcile mark and its recount                                     |
| `apps/realtime/src/services/room/constants.ts`                                  | `RECONCILE_PENDING_WINDOW_MS`, the window a pending mark holds                                            |
| `apps/realtime/src/durableObjects/RoomObject.test.ts`                           | the reconcile's tests, including the pending window                                                       |
| `apps/jobs/src/handlers/reconcileDerivedCountHandler.ts`                        | the reconcile job, which asks the room object to recount                                                  |
| `apps/web/server/trpc/routers/derived.test.ts`                                  | the random sequence held to recomputation, and the removed-post read                                      |

## Notes

- The committed set is read by the check in the `scripts` suite, and by the lint selector that refuses a `.set` naming a derived key. The overlay reads each table's collected declarations instead.
- A declaration names its kind, and a kind's required attributes are checked when the declaration is built. A declaration missing one of them fails the schema build, not a later write.
- The set holds each declaration with its table's database name. `pnpm -C scripts derived:gen` regenerates it, and the check holds the committed file to a fresh generation over every store.
- A counter or an assigned value declares only its kind, spelled at each site as `derived({ kind: DerivedKind.Counter }, …)`. A helper that wrapped the column for them would name the derived key symbol in its inferred type, which declaration emit refuses (TS4023), so no shared declaration object or helper stands in for the spelling.
- A row's inputs are checked when its table is built, against the table's own columns. An aggregate's contributor is a table name, so its inputs are checked by the generation step, which resolves every contributor across the stores and fails naming the missing input.
- The pending mark is held in the room object's memory. An eviction clears it, and the next failed write then queues one more recount, which reads the same messages and writes the same values.
