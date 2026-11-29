# Tasks

## 1. Helpers

- [x] 1.1 Write the counter step helper and the assigned value helper in the shared server package, and route the invite join's step through the counter helper. Write the router test first, holding "A join adds one to the uses of its invite" and "A refused join adds nothing to the uses of its invite", and see the refused case fail before the helper is routed. Verified by `pnpm test server/trpc/routers/invite.test.ts --run` from `apps/web` passing.

  Observed. Both cases passed before the join was routed: the join already refuses a link that is used up, paused, banned or already joined in the statement that would count it, so the refused case guards the routed step rather than failing first. With the join's step set to zero and its admission guard dropped, both fail: the join adds nothing, and the refused join is admitted.

- [x] 1.2 Route every other counter step and assigned value in the server and jobs code through the two helpers, so that no statement adds to a counter column outside them. Verified by a search of the server and jobs code for the step's arithmetic returning no hit outside the helpers and the migrations, with the search output recorded in the change.

  Search. `git grep -nE '\$\{[A-Za-z_.]+\} ?[-+] |-\$\{|[A-Za-z]+: [A-Za-z.]+ [-+] 1[,} )]' -- apps/web/server apps/jobs packages/db/src ':!*.test.ts' ':!*.test-d.ts' ':!*.bench.ts' ':!apps/web/server/db/migrations' ':!packages/db/src/services/derived'` returns 17 lines, each read as one of these: 8 pagination probes (`limit + 1`), 1 queue retry (`attempt + 1`), 5 not a counter (a name suffix, a template string, an array index, an order key), 2 reads of a counter (the quota predicate in `reserveStorageBytes.ts`, the unlock comparison in `achievementPlugin.ts`), and 1 delta handed to the helper (`releaseStorageLedgerEntriesByWhere.ts`). No statement adds to a counter column outside the helpers.

## 2. Mentions

- [x] 2.1 Enqueue a reconcile for a room when its mention count update fails after the message is written, and have the reconcile recount the mention counts and the last message time from the messages. Write the tests first, holding "A failed mention write enqueues a reconcile for its room", "A reconcile recounts the mention count and the last message time from the messages of the room" and "A burst of failed mention writes queues one reconcile for the room", and see them fail before the reconcile exists. Verified by the reconcile handler's test passing under `pnpm -C apps/jobs exec vitest run`.

  Observed. The reconcile's never-delivered case, "A pending reconcile the queue never delivers stops blocking the room", is held by the test "a failed mention write after the queue's retry window queues a reconcile of its own" in `apps/realtime/src/durableObjects/RoomObject.test.ts`. It moves the clock past `RECONCILE_PENDING_WINDOW_MS` after a first failed write, and asserts that the next failure queues a second reconcile.

- [x] 2.2 Clear the reader's mention count to zero when the room is read. The reset is an assigned entry its write states, so the predictor shows zero at once and a refusal restores the held count; it is not a patch, so the overlay's refusal does not apply. Write the store tests first, holding "Opening a room shows its mention count at zero at once" and "A refused clear restores the held mention count", and see them fail first. Verified by `pnpm test app/store/message --run` from `apps/web` passing.

## 3. Answer-only values

- [x] 3.1 Keep the storage counter and the view count answer-only. Each holds its value until its write answers, and shows the value its answer carries once it arrives. Verified by `pnpm test app/store/storage.test.ts --run` from `apps/web` passing, and failing with the answer no longer applied.

  Observed. Each scenario already has an owner, so no test is added for it:
  - "The storage counter holds its value until the reserve answers", held by the declaration: `storageBytesUsed` is declared `AnswerOnly`, and the predictor (`apps/web/app/services/derived/getPredictedAggregates.ts`) moves only `Predicted` values, so nothing moves it before the reserve answers.
  - "A view count holds its value until the view is counted", held by the absence of a client copy: it is not a held value. `readResourceViewCount` sums the view rows on the server, and `Resource/Overview.vue` reads it with `useQuery` and refreshes it on publish, so there is no client value to hold.
  - "A counter shows the value its answer carries", held by `app/store/storage.test.ts`. Its three tests (the first read, a pushed total at its version, and a push landing mid-read) all failed with `storeUpdateStorageUsage`'s `arrive` replaced by a no-op, and all passed with it restored.
