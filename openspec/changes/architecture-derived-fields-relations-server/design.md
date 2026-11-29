# Server maintenance of derived fields

Built on the [declarations](../archive/2026-11-29-architecture-derived-fields-tags/design.md), and second of the four changes in the [derived fields program](../architecture-derived-fields-program/design.md). This change moves the server's counts and the ranking onto the database, answers each vote and comment with the values it changed, and replaces the count read with the generic read. The program sets the kinds and the rules; this page states what the server builds from them.

## How it works

```mermaid
sequenceDiagram
  participant R as Router
  participant B as Write batch
  participant G as Trigger
  participant A as Answer read
  R->>B: statements of the write
  B->>G: row change fires the trigger
  G->>G: move each target by the difference
  B->>A: final statement reads the changed rows
  A-->>R: derived values at the new version
```

Each aggregate relation becomes one trigger per contributing table and per change type: an insert, an update and a removal. The trigger body is generated from the declaration and is the same for every aggregate, so only its table names, its reduction and its relation differ. For each changed row it computes the contribution before and after the change, and applies the difference to each target the relation names. A `WHEN` clause limits it to changes that alter a contribution or a relation, so a target's own update never triggers its aggregate again.

The database raises the target's version inside the trigger. The version column's update function is embedded only in statements Drizzle builds, so a trigger does not raise it on its own, and the trigger increments the column itself. The update time is left alone, since a count is not an edit. Verification item four in the program records that decision and its one reader check.

A trigger also refuses any update that changes a relation's key column, so a row cannot move between targets without its contribution moving with it.

Each vote and comment write keeps its guards, since those are the write's precondition, and drops its arithmetic. The answer is one more statement at the end of the same batch: it reads the derived values of the rows the batch changed. Since a batch runs its statements in order, the answer reads the values the triggers left, and no later write can change them before it is read.

The ranking becomes a value computed from the count and the creation time. If the database computes the same value as the definition, the ranking is a stored generated column, and the separate ranking statement and the account job that recomputes rankings are removed. If it does not, the batch recomputes the ranking from the new count in the same batch, which is the one statement that remains.

The count read is replaced by the generic read. It takes a table and row keys, answers each key with its version and values, and is chunked at one cap. Its one caller, the post count store, moves to it in this change, so the tree compiles at every commit.

## Verification

These checks are the change's gate. Each records its outcome in this section before any server task starts, which is section 0 of the tasks. The program's items 1 to 4 and 7 are here, and the account-erase path follows the cascade outcome.

The D1 probes ran in the Miniflare D1 that `packages/db-mock` runs, from a scratch migration folder of the same shape as `apps/web/server/db/migrations/core`; the snapshot probe ran drizzle-kit and SQLite 3.54.1 directly. Where an outcome is a remote fact, it is recorded from the D1 documentation and says so. The probes were scratch files and are not committed.

- **Triggers on D1 (0.1, item 7).** Outcome: D1 runs `CREATE TRIGGER`, including a trigger body of several statements applied through a migration. Three triggers in one migration were listed in `sqlite_master`. A child insert moved its parent's count from 0 to 5 and its version from 0 to 1, the two-statement body ran both statements (the probe log holds `insert`), an `AFTER UPDATE OF` trigger with a `WHEN` clause moved the count from 5 to 7, and a child delete moved it to 0 and the version to 2. Remote: not run remotely. The D1 documentation for SQL statements (`https://developers.cloudflare.com/d1/sql-api/sql-statements/`) names no trigger restriction and one unsupported statement, `PRAGMA optimize(-1)`.
- **Cascades (0.2, item 1).** Outcome: a foreign-key cascade fires the child's delete trigger. In `packages/db-mock`, `PRAGMA foreign_keys` is `1` (D1 enforces foreign keys by default, per `https://developers.cloudflare.com/d1/sql-api/foreign-keys/`) and `PRAGMA recursive_triggers` is `0`. Deleting a parent with one child removed the child through `ON DELETE CASCADE`, and the child's `AFTER DELETE` trigger ran (the log holds `delete`). The SQLite foreign-key page states that `recursive_triggers` does not affect foreign-key actions. So a cascading writer relies on the triggers, and task 2.3 needs no recompute in its own batch.
- **Ranking (0.3, item 2).** Outcome: the database computes the ranking to the tolerance below, so `ranking` is a stored generated column. Over 680 points (20 likes by 9 creation times, plus 500 pseudo-random pairs) the expression differs from `getPostRanking` by at most `4.44e-16`, with 669 exact matches. The expression is `sign(likes) * log(max(abs(likes), 1)) + max(0, createdAt - 1500000000000) / 45000000.0`, and the stored generated column built from it read back with the same maximum. Two findings shape it. D1 refuses `log10` (`not authorized to use function: log10`) and `sqlite_version`, so the expression uses `log`, which SQLite defines as the base-10 logarithm with one argument. The design named the tolerance but left the number to the parity test, so this change sets it: `1e-9` absolute, about six orders above the measured maximum and far below the error an integer division would make. Task 3.1 uses it.
- **Snapshot (0.4, item 3).** Outcome: drizzle-kit's snapshot does not model triggers. A trigger appended to migration `0000` left its `snapshot.json` with no trigger entry. The generator therefore appends triggers itself, and must append them to every migration that rebuilds their table too. Drizzle-kit's next migration rebuilt `probeParent` (`CREATE TABLE __new_`, copy, `DROP TABLE`, `RENAME`) and carried no trigger. Applied in order to SQLite 3.54.1, the trigger was listed after `0000` and gone after `0001`, since a `DROP TABLE` drops the triggers on its table. The migration test reads the trigger list after the chain, so this is caught.
- **Reading (0.1).** The SQLite trigger and generated-column pages were read before any trigger was written. They settle these cases: a `WHEN` clause limits the body to the rows it passes; `UPDATE OF column` fires only when that column appears in the `SET`; a stored generated column cannot be added with `ALTER TABLE ADD COLUMN`, so the posts rebuild stands; a generated expression may use only the row's own columns and deterministic scalar functions; and `recursive_triggers` is off, so a trigger's own update does not fire it again.
- **Trigger self-firing (item 6).** Not a section 0 check. A count update fires the posts table's triggers, so the `WHEN` clause must reject it, and task 1.2 holds the test that the replies' counts stay unchanged.
- **Update time (0.5, item 4).** Readers that treat `updatedAt` as an edit marker, and the counter that moved one. In `apps/web` they are the resource's save-state indicator (`Resource/SaveStateIndicator.vue`), the list and overview times (`Resource/Home/ListItem.vue`, `Resource/Overview.vue`), the list's Updated At column (`app/services/resource/ResourceHeaders.ts`) and its CSV export (`app/services/resource/list/getResourcesCsv.ts`), the version history's current time (`Resource/VersionHistory/CurrentListItem.vue`), the `updated` sort (`shared/services/resource/ResourceSortNamePageSortMap.ts`), and the `updatedAfter` and `updatedBefore` filter (`server/services/resource/getResourcesWhere.ts`). A count reaches them through one writer: `takeResourceRevision` raises `revisionVersion`, a counter, and Drizzle's update stamp moved `updatedAt` with it. Its update now keeps the column, and the test `leaves the update time of its resource where the last edit left it` holds it, seen failing before the fix. Not readers: the dirty check, which excludes the time (`app/services/shared/getSnapshotJson.ts`); the unread clock, which is `lastMessageAt` (`roomsInMessage.ts`); the revision throttle, which reads `revisionTakenAt` and never the update time (`server/services/resource/saveResourceContent.ts`); the offline progress clock, which the client writes for the clicker (`app/store/clicker/offlineProgress.ts`); the session list's activity time; and the draft sort, which is client-only. `apps/jobs` has no reader of the time: its account export leaves it out of the rows. The counters on the other rows (`posts`, `usersToRooms`, `invites`, `apiKeys`, `resourceViews`, `userAchievements`, `users`) have no reader of their update time, so their batch writes keep Drizzle's stamp until their own change owns them.

## Notes

- The trigger migration lands in the landing that removes the count arithmetic, and not before. A trigger beside the arithmetic counts each move twice, and the arithmetic removed before a trigger exists moves nothing, so the two land together. The triggers of section 1 are applied by the test fixture alone, which keeps the production database as it was until then. The ranking is stored by a migration of its own, since it rebuilds the posts table, and that migration lands with the removal of the ranking writes.
- A migration that stores the ranking as a generated column rebuilds the posts table, since an existing table cannot take a stored generated column. The rebuild copies every row, so the parity query runs before it, and the deploy stops if any stored ranking differs from the expression by more than the parity tolerance.
- Removed with the arithmetic: the ranking update that followed every vote, the account job that recomputed rankings, and the subtree count subquery in the comment delete. The subtree itself is still removed by the existing tombstone statement, and each removed row moves its ancestors through its own trigger.
- A create path that wrote the ranking itself stops doing so, since a generated column cannot be written.
- The lint selector that refuses an update to a derived key outside its helpers is added here, in the change that removes the arithmetic it guards, and it reads the generated set.

## Key files

| File                                                          | Role after this change                                                                                          |
| :------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------- |
| `packages/db-schema/src/schema/post/postsInPost.ts`           | the ranking becomes a generated value, and the count relations are declared for the triggers                    |
| `packages/shared/src/services/post/getPostRanking.ts`         | the definition the stored ranking must equal, kept as the parity test's oracle                                  |
| `apps/web/server/services/post/updateLikeRanking.ts`          | removed; the ranking is no longer a second statement                                                            |
| `apps/web/server/trpc/routers/like.ts`                        | the vote writes lose their count and ranking arithmetic and answer with the derived values                      |
| `apps/web/server/trpc/routers/post.ts`                        | the comment writes lose their ancestor arithmetic, answer with the derived values, and move to the generic read |
| `apps/web/server/services/post/tombstonePostSubtree.ts`       | removes the subtree; the triggers move each ancestor per removed row                                            |
| `apps/web/shared/models/db/post/ReadPostCountsInput.ts`       | replaced by the generic read's input                                                                            |
| `apps/web/app/store/post/count.ts`                            | its one read moves to the generic read, so the store compiles at every commit                                   |
| `packages/db-mock/src/createDerivedTriggerSql.test.ts`        | asserts the trigger behaviour the template writes, against the migrated database                                |
| `apps/web/server/trpc/routers/like.test.ts`                   | asserts the answers and the trigger-moved counts                                                                |
| `apps/web/server/trpc/routers/post.test.ts`                   | asserts the comment counts through the triggers, and the generic read                                           |
| `apps/jobs/src/services/account/computePostRankingUpdates.ts` | removed; the ranking follows its inputs without a job                                                           |
| `apps/jobs/src/handlers/deleteAccountHandler.test.ts`         | asserts the account erase leaves counts and rankings right without the job                                      |

The trigger template, the answer helper and the read procedure are new, and sit beside the code that uses them.

```text
packages/db-schema/src/services/derived/
  createDerivedTriggerSql.ts   the trigger template for one aggregate relation
apps/web/server/services/derived/
  getDerivedAnswer.ts          the derived values of the rows a batch changed
  readDerivedFields.ts         the batched read by table and keys
apps/web/server/trpc/routers/
  derived.ts                   the read procedure
```
