# Indexes

Read when a query's filter or order needs an index, or a count runs on a path every render pays for. Constraint and index names are `references/table-constraints.md`.

## A count on a render path gets its own partial index

A composite index built for a list read (`{userId, createdAt DESC}`) answers a **count over a filtered subset**
badly: it is ordered for paging, so counting the matching rows walks the owner's whole history, and a history that
nothing purges only grows. Where that count sits on a path every render pays for — a badge in app chrome, a tab
label — add a partial index whose predicate is the filter, so the index is the size of the answer rather than the
size of the table:

```ts
extraConfig: ({ createdAt, isRead, userId }) => [
  createIndex("foos", [userId, sql`${createdAt} DESC`]),
  createIndex("foos", [userId], { where: sql`${isRead} = false` }),
],
```

**Spell the predicate exactly as the query spells it** (`= false` against an `eq(column, false)` filter, not
`NOT column`): matching a differently-phrased predicate costs the planner an implication proof it may decline,
and a partial index the planner will not use is a write cost with no read benefit. The predicate's column joins
the index name, per the naming rule under "Naming" in `references/table-constraints.md`, which `createIndex`
derives from the `where` it is given.

This is not speculative tuning — it is the read pattern being known and fixed. A count whose subset is unbounded
(no filter, or a filter matching most rows) gets no partial index; it is already the composite index's job.

## An index follows the reads it serves, not the constraint it enforces

A primary key or unique constraint is one index ordered by its own columns, and it answers only a prefix of them. A
room-wide question (`WHERE "roomId" = ?`) over a key led by `userId` has no index at all, and every refresh of it scans
the whole table. The rule, applied to every table a read touches:

- **Lead each composite with the column the hottest reader filters on**, and add an index for any other filter a reader
  uses. `usersToRooms` keeps its primary key on `(userId, roomId)` for "this user's rooms", and gets
  "usersToRooms_roomId_index" for "this room's members".
- **Order the trailing columns by the read's `ORDER BY`**, with the window's partition key first, so the planner needs no sort:
  "usersToRoomRoles_roomId_userId_index" serves the top-role query's `row_number() over (partition by userId ...)`.
- **A foreign key gets no index of its own, and SQLite does not add one.** Index every foreign key whose parent's delete cascades through it, or whose
  children a read filters by: "posts_userId_ranking_id_index" serves an author's feed and the cascade of a user's deletion.
- **A composite that starts with a column another index already leads with is redundant.** Replace the single-column
  index rather than keep both; the composite answers its filter.

Adding a query means checking its filter and its order against the index list of each table it reads, in the same change.

## A table the tombstone purge deletes from gets a partial index on deletedAt

A D1 table under `schema/` gets `createTombstoneIndex(<noun>, deletedAt)` in its `extraConfig`, and that call is what puts it in `OVERLAY_TOMBSTONE_TABLES` (`packages/db-schema/src/generated/schema.ts`, read off the calls by `pnpm registry:gen`), so every listed table has the index from its definition. An object's table calls it too, for its alarm's purge, and is not listed (`references/durable-object-schemas.md`). The purge's `deletedAt IS NOT NULL` predicate is the index's own, so the nightly delete reads only the expired tombstones, never a live row.
