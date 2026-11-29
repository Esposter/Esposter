# Batched Refresh

A value the server derives from many rows is re-read, and the client moves it only for the viewer's own vote, whose effect it holds exactly and the re-read replaces. A re-read is cheap to batch, and a batch read through one owner cannot race itself, so the primitive that does it is one: `createBatchedRefresh` in `apps/web/app/services/shared/createBatchedRefresh.ts`. Its owner passes a function that re-reads a list of keys, and gets back a function that marks keys as changed and runs the re-read.

## The contract

```mermaid
flowchart TD
  Mark["mark(keys)"] --> Dirty["keys added to the dirty set"]
  Dirty --> InFlight{"a run in flight?"}
  InFlight -- "no" --> Run["run: take the dirty keys, read them"]
  InFlight -- "yes" --> Owed["the run owed after the flight takes them"]
  Run --> Result{"read succeeded?"}
  Result -- "yes" --> Done["reset the failure count"]
  Result -- "no" --> Back["keys go back to the dirty set, error logged"]
  Back --> Retry["one more run scheduled and tracked for the drain, paced by the backoff, up to five times"]
```

A run takes every key marked before it starts, so a batch is one read, or one read per chunk for a reader that caps its list (post counts, at `MAX_DERIVED_FIELDS_KEYS_PER_READ`). Runs do not overlap: a mark made during a run is read by the run owed after it, and the run that finishes last is always the newest. A run with no dirty keys makes no read.

The caller that starts a flight awaits the run owed after it, and so does every call made while the flight is in progress: they all join that one run, so each settles only once the newest value is in. A mark made during a run is never answered with a value the run owed after it has not read.

## Failure

A run that fails puts its keys back in the dirty set and logs the error, so the next mark reads them again. It also schedules one more run without a mark, paced by the backoff from [retry and backoff](../retry-and-backoff/design.md). A success resets the count. After five retries in a row the keys stay dirty until the next mark, so a server that stays down is not asked forever. The wait does not reset when the retries stop: the next mark's read runs only after the backoff's last wait, the thirty-second maximum, so a server that recovered is read within that window rather than at once.

The primitive never rejects. Its callers do not need to wrap a call in a result, because the failure is already logged and retried.

The retry is fire-and-forget, so it runs through `getSynchronizedFunction`, tracked from the moment the failed run schedules it: `waitForSynchronizedFunctions()` waits for every retry a failure leaves owed, through each backoff, rather than ending in the gap before the retry's timer fires. The retry starts a timer boundary later, once the failed flight has cleared, so the call that failed settles on its own and never waits for its retries. A test that leaves a refresh failing therefore waits the whole backoff, and under fake timers waits until it advances them, so a test answers every read its code makes; the client test harness fails one that does not (`.agents/skills/testing/references/client-trpc-calls.md`).

## Owners

- **Post counts.** `usePostCountStore` is the one owner of the post counts the server keeps. A comment write that changes a count, a reply, a removal or an edit's response, reads the counts back through it, and a vote's answer carries the counts it moved, which it sets through the same setter. The read is held once, by post id and version-gated (`setPostCounts`), and every copy of a post reads its counts from there, so one read reaches the feed and the thread.
- **Room member totals.** `useMemberStore` owns the member count and the per-role groups of each room, and re-reads them on every role-membership write and every join or leave.

A new owner is a new store with its own `createBatchedRefresh`, and it is the decision of the surface that holds the copies. Two owners of the same copies would order their reads against each other, so a value with copies in more than one store has one owner, and the owner applies the read through a hook.

## Write paths that bring a copy back

A write that brings a copy from the server's response takes its counts from a read, not from the response, because a response is as old as the moment the server answered it. A rejected delete restores the copy it removed, and the restored copy reads its count back, because a count that moved while it was out of the list reached no copy.
