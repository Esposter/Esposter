# Derived field declarations

Built as the first of the four changes in the [derived fields program](../2026-11-30-architecture-derived-fields-program/design.md), which sets the kinds, the inventory and the rules every later change follows. This change adds the declaration itself, the generated set that reads the declarations, the types that keep a client from writing a derived value, and the classification of every candidate column the inventory lists.

## How it works

```mermaid
flowchart LR
  C["Column declaration<br/>kind, inputs, prediction"] --> T["Table build<br/>collects declarations"]
  T --> J["Generator<br/>derived set file"]
  T --> Y["Row types<br/>readonly derived keys"]
  T --> O["Overlay table<br/>derived names"]
  O --> R["Runtime refusal<br/>patch to a derived key"]
```

A derived column is declared where it is defined. A declaration helper wraps the column's builder, so the declaration sits on the same line as the column and cannot exist without it. When the table is built, the table collects its columns' declarations onto itself, the same way it already collects its scope, as a property the schema module defines without enumerating it. Nothing else reads the declarations at build time.

Three consumers read the collected declarations:

- **The generator** writes the derived set from every table's declarations into one generated JSON file. Each later change reads that file, and no other file names the set.
- **The types** mark each derived key readonly on the row types the table produces, and leave it out of the draft and patch types. A type-level marker on the declared column's value carries the fact, so the marker is what a type test proves.
- **The overlay** reads the derived names from the table it is given, so a patch that moves one is refused at runtime, for a caller that reaches the overlay without the types.

The classification completes the program's inventory: each candidate column is read against its writer. A column the writer confirms gets its declaration. A column that is a plain input stays undeclared, and its reason is recorded in the classification below and in the program's inventory.

## Decisions

- **The declaration sits on the column, not in a map on the table's options.** A map keyed by column name would be a second line to change on a rename, and a stale key would read as a derived value that no longer exists.
- **No registry of derived columns.** A registry is a list kept by hand beside the declarations, and it drifts the first time a declaration lands without its entry. The generated set is derived from the declarations, so it cannot.
- **A type-level marker, and a runtime declaration.** A type alone cannot tell the predictor which relation a value moves along, and a runtime property alone cannot make a row type readonly. Both are needed, and each is one declaration.
- **The marker's shape is the one a type test proves.** A plain number must stay assignable where the server writes the value through a SQL expression, and must become readonly where a client reads it. The brand is an optional string-keyed property, `DERIVED_VALUE_KEY`, which `DerivedKeys` reads off a row. A unique-symbol brand failed declaration emit (TS4023) in every schema module that infers a table's type, since the symbol cannot be named from them. The optional brand keeps a plain number assignable, and `derived.test-d.ts` holds both sides of the choice.
- **A patch names a derived key by moving it.** Every patch spreads the held row, so each derived key it carries comes along with the value it already held. A key the change gives a different value is the one the patch names, and only that one is refused, so the spread of an unchanged derived value passes.
- **A patch is a draft.** The overlay has no patch type of its own: its patches are written through `Draft`, so the draft type is the one a patch omits its derived keys through, and no separate patch type is declared.
- **A write's step or assigned value is an entry's declaration, never a patch.** The runtime refusal applies to a patch's fields. A counter step or an assigned value reaches the overlay as the entry's own declaration, which only the counter or assigned helper applies, so the refusal does not meet it.
- **A contributor is named by its table's database name, not imported.** The posts table's `likeCount` counts the likes table, whose foreign key imports the posts table, so an imported contributor is a module cycle the lint refuses. Scope columns are named the same way and checked against the schema by a test, which is the pattern the schema already uses. A contributor's name is resolved by the generation step, which reads every store's tables.
- **A max across stores names no relation.** The room object's messages are another store's rows, and the store holds one room, so every contributing row moves the same row. Its only input is the value column.
- **An event time is an input, and a time reduced from stored rows is derived.** A stamp the write takes from its own clock, such as a send, an unlock or a read, records when something happened. Only a time reduced over other rows, such as the room's last message, is an aggregate.

## Key files

| File                                                                         | Role after this change                                                     |
| :--------------------------------------------------------------------------- | :------------------------------------------------------------------------- |
| `packages/db-schema/src/sqliteTable.ts`                                      | collects each column's declaration onto its table                          |
| `packages/db-schema/src/schema/post/postsInPost.ts`                          | declares the post counts, the ranking and the inherited columns            |
| `packages/db-schema/src/schema/message/usersToRoomsInMessage.ts`             | declares the mention count                                                 |
| `packages/db-schema/src/schema/message/roomsInMessage.ts`                    | declares the last message time, reduced over the room object's messages    |
| `packages/db-schema/src/schema/message/invitesInMessage.ts`                  | declares the invite's uses                                                 |
| `packages/db-schema/src/schema/message/callSessionsInMessage.ts`             | records the thread root as an input, declared by no kind                   |
| `packages/db-schema/src/schema/auth/usersInAuth.ts`                          | declares the storage bytes counter                                         |
| `packages/db-schema/src/schema/auth/apiKeysInAuth.ts`                        | declares the request count and the remaining budget                        |
| `packages/db-schema/src/schema/resource/resourcesInResource.ts`              | declares the content size and the two content versions                     |
| `packages/db-schema/src/schema/resource/resourceViewsInResource.ts`          | declares the view count                                                    |
| `packages/db-schema/src/schema/resource/resourcePublicationsInResource.ts`   | declares the published content version and the publish version             |
| `packages/db-schema/src/schema/resource/resourceVersionsInResource.ts`       | declares the plaintext and stored bytes                                    |
| `packages/db-schema/src/schema/resource/resourceActivitiesInResource.ts`     | declares the publish version as inherited                                  |
| `packages/db-schema/src/schema/resource/surveyResponsesInResource.ts`        | records the model version as an input, declared by no kind                 |
| `packages/db-schema/src/schema/achievement/userAchievementsInAchievement.ts` | declares the achievement amount                                            |
| `apps/web/app/models/shared/overlay/Draft.ts`                                | the overlay's draft omits each derived key, typed from `DerivedDraft`      |
| `apps/web/app/services/shared/overlay/createTable.ts`                        | reports each table's derived names, and the overlay refuses a patch to one |
| `apps/web/app/services/shared/overlay/getHeldRowEntry.ts`                    | refuses a patch that gives a derived key a value other than the held one   |

The declaration helper, the kinds, the collector and the generated set are new, and sit in the folders the layout below names, beside the code that reads them.

```text
packages/db-schema/src/services/derived/
  checkIsDerivedBuilder.ts    whether a column builder carries a declaration
  constants.ts                the symbols a declaration and a table's collected list ride on, and the brand key
  derived.ts                  the declaration helper, wrapping a column's builder
  getDerivedInputs.ts         the columns a declaration reads
  listDerivedColumns.ts       collects a table's declarations and checks each row's own inputs
  readDerivedDeclarations.ts  reads a table's collected declarations
packages/db-schema/src/models/derived/
  AggregateDerivedDeclaration.ts   an aggregate: a count, a sum or a max, over its contributor
  AggregateReduction.ts            Count, Sum or Max
  BaseAggregateDerivedDeclaration.ts the fields every aggregate shares
  DerivedColumnDeclaration.ts      a declaration with its column's name and its inputs
  DerivedDeclaration.ts            the declaration, a union by kind
  DerivedKind.ts                   the five kinds
  DerivedPrediction.ts             Predicted or AnswerOnly
  DerivedRelation.ts               Foreign or Ancestors
  DerivedRelationDeclaration.ts    the column a contributing row names its targets by
  RowDerivedDeclaration.ts         a row kind: its own inputs and its prediction
  DerivedDraft.ts                  a draft: a row without its derived keys
  DerivedKeys.ts                   the keys of a row whose value is branded as derived
  DerivedRow.ts                    a row with each derived key readonly
  DerivedValue.ts                  a derived column's value, branded so DerivedKeys finds it
packages/db-schema/generated/derived/
  derivedColumns.json         the generated set
scripts/src/derived/
  index.ts                    the command that writes the set, `pnpm -C scripts derived:gen`
scripts/src/models/derived/
  DerivedColumnEntry.ts       a declaration with the database name of its table
scripts/src/services/derived/
  checkDerivedColumns.ts      names each difference between the committed set and a fresh generation
  checkDerivedContributor.ts  resolves an aggregate's contributor and its inputs by name, across the stores
  constants.ts                the committed set's path
  generateDerivedColumns.ts   writes the set from every table's declarations, sorted
  getDerivedColumnKey.ts      a declared column's identity in the set
  readDerivedTables.ts        every table of every store
  writeDerivedColumns.ts      regenerates the committed set
```

The generated set sits outside `src/generated`, which the registry generator clears on every run, so the two generators cannot delete each other's output.

## Classification

Every integer, real and timestamp column of the schema was read against its writer. The declared columns are the ones whose writer computes the value from other data, a step, or a copy, and each is listed with the writer it was read against.

Declared, twenty-one columns, grouped by kind:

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

- `posts.commentCount` steps `+1` over the reply's ancestors and `-` the removed subtree (`apps/web/server/trpc/routers/post.ts`).
- `posts.likeCount` steps by the vote's value and by the difference of a changed vote (`apps/web/server/trpc/routers/like.ts`).
- `rooms.lastMessageAt` is the maximum of the room object's message clock, written to D1 by the room object (`apps/realtime/src/durableObjects/RoomObject.ts`).
- `posts.ranking` is `getPostRanking` of the like count and the post's creation time, written at insert and by `updateLikeRanking`.
- `posts.depth` is the parent's depth plus one, and `posts.ancestorIds` is the parent's ancestors plus the parent, both written at insert.
- `apiKeys.requestCount` and `apiKeys.remaining` are written by `@better-auth/api-key`'s guarded rate-limit update, which steps them and resets them from the refill. That writer is a library, outside this repository's write path, so the counters change owns how its step is issued.
- `resourceActivities.publishVersion` is copied from the publication's version by the publish batch.

Reclassified from the inventory, so the inventory's row for each is an input:

- `callSessions.threadRootId` was listed as inherited from the message's thread root. Nothing copies it. The caller names the thread when it joins, and `requireThreadRoot` checks that the root exists (`apps/web/server/trpc/routers/call/index.ts`, `apps/web/server/services/message/call/requireThreadRoot.ts`).
- `surveyResponses.modelVersion` was listed as inherited from the resource's model. Creation leaves it at its column default, and an update stores the client's stated version plus one under a conditional update (`apps/web/server/trpc/routers/survey.ts`). It is a concurrency token the client states, so it is an input.

Candidates the inventory did not list, classified as inputs with their reason:

- `usersToRooms.lastMessageAt` is the slowmode clock, stamped with the send's own time by the send guard (`packages/db/src/services/message/moderation/claimMessageSendSlot.ts`). It records an event.
- `userAchievements.unlockedAt` is the time the counter crossed its goal, stamped in the same batch (`apps/web/server/trpc/plugins/achievementPlugin.ts`). It records an event.
- `resourceVersions.version` and `resourceVersionAssets.version` are components of the version's primary key, which the write names (`packages/db-schema/src/schema/resource/resourceVersionsInResource.ts`).

The rest are plain inputs, and each group's reason is one of these:

- **Metadata.** `createdAt`, `updatedAt`, `deletedAt` and `version` are set by the row builder (`packages/db-schema/src/createMetadataSchema.ts`), and none is a value of other rows.
- **Events and leases.** Timestamps stamped by a writer's clock for an event, or set from a duration: `deletionRequestedAt`, `reconciledAt`, `readyAt`, `revisionTakenAt`, `editedAt`, `connectedAt`, `startedAt`, `lastReadAt`, `timeoutUntil`, `retryAt`, `runAt`, `dueAt`, `bumpDueAt`, the `expiresAt` columns, the rate limiter's `lastRequest` and `lastRefillAt`, and `expirationTime`.
- **Settings, limits and caller state.** The user settings, `roomRoles.position`, `roomCategories.position`, `roomFilters.timeoutDurationMs`, `moderationLogs.durationMs`, `rooms.maxFileSizeBytes`, `rooms.slowmodeMs`, `invites.maxUses`, the rate limiter's limits. Each is written from the caller's input.
- **Keys and references.** `messageId`, `replyToId`, `threadFollows.threadRootId` and `callSessions.id`.
- **Ledger inputs.** `storageLedger.declaredBytes` and `countedBytes`, which the storage counter reads.
- **The sum's value.** `likes.value`, the vote the sum reads.

## Notes

- The generated set is read by the lint selector the relations-server change adds, and by the read procedure's table list. A set that lacks a declaration lets a write to that key pass the selector until the set is regenerated, and the generation check fails in CI until it is, so that check is what keeps the set whole. A set that holds a removed column refuses a valid write until it is regenerated.
- A declaration names its kind, and a kind's required attributes are checked when the declaration is built. A declaration missing one of them fails the schema build, not a later write.
- The set holds each declaration with its table's database name. `pnpm -C scripts derived:gen` regenerates it, and the check in the `scripts` suite holds the committed file to a fresh generation over every store, so a set edited by hand, or a declaration never regenerated, fails the suite.
- A row's inputs are checked when its table is built, against the table's own columns. An aggregate's contributor is a table name, so its inputs are checked by the generation step, which resolves every contributor across the stores. The generation fails and names the missing input there.
