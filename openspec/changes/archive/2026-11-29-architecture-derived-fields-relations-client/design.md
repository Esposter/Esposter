# Client predictions for derived fields

Built on the [server maintenance change](../2026-11-29-architecture-derived-fields-relations-server/design.md), and third of the four changes in the [derived fields program](../2026-11-30-architecture-derived-fields-program/design.md). This change replaces the post count store with one store for every derived value, adds the predictor that moves a value at once from the row a write replaces, routes every display of a derived value through that store, and retires the count lint selectors whose rule the types now carry.

## How it works

```mermaid
flowchart LR
  W["Overlay write<br/>entry sets a row"] --> V["Recorded view<br/>row and the row it replaces"]
  V --> P["Predictor<br/>differences by declaration"]
  P --> S["Derived field store<br/>pending predictions"]
  S --> D["Displayed value"]
  N["Server answer<br/>values at a version"] --> Z["Settle<br/>replace and drop"]
  Z --> S
```

The overlay runs each write's entry against a view that records every row the entry sets, together with the row the view held before it. The predictor reads the declarations of each recorded table. For each relation a recorded row contributes to, it takes the contribution the row makes after the write, less the contribution of the held row it replaces, and applies that difference to each target. A create's held row is absent, which contributes nothing, so the difference is the new row's own contribution.

The predictions are pending entries in the derived field store, keyed by the write. A value shown to a viewer is the held value plus the pending predictions for it. The answer to a write replaces the held values at the version the answer carries, which settles that write's predictions. A refused write drops them and reads its values back. Every settle also reads the touched rows back, as the count read does today, so another viewer's change reaches the store even when this write did nothing.

A counter's step and an assigned value are not visible in the rows a write sets, so the write states them when it is issued, as the entry's own declaration rather than a patch. The overlay's refusal of a patch to a derived key does not reach them, and the predictor reads them from the entry as it reads a row.

Every display of a derived value reads through the store, so the post rows, the feed card and the post page show the same value. The version check the post rows make today is the store's check.

## Decisions

- **One predictor inside the overlay, not a wrapper at each write.** Every write that sets a contributing row needs the same difference. A wrapper at each call site is a second place to forget one, which is the failure this program removes.
- **The before is the row the view held, not the row the caller passed.** A second vote queued behind the first sees the first vote's effect, since the view already holds it.
- **A removal predicts only when the held subtree count is current.** The comment's own count is the server's count of its live replies, so a held value predicts the subtree exactly. Summing the replies the client has loaded would miss the ones it has not, so that shape is rejected.
- **The version rule is the overlay's rule.** A read and an answer therefore order the same way, and a count held at a newer version is never replaced by an older read.
- **One store, not one per table.** A store per table is the count-only store this program removes.

## Key files

| File                                                                          | Role after this change                                                                                                                                                |
| :---------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web/app/store/post/count.ts`                                            | removed; its held counts and its batched read move to the derived field store                                                                                         |
| `apps/web/app/store/post/count.test.ts`                                       | removed with its store; its read and version tests move to the derived field store's test                                                                             |
| `apps/web/app/models/post/PostCountFields.ts`                                 | removed; the answer's shape comes from the generic answer model                                                                                                       |
| `apps/web/app/store/overlay.ts`                                               | runs the predictor inside each write, and settles or drops its predictions with its answer                                                                            |
| `apps/web/app/store/post/like.ts`                                             | the vote writes stop calling the count store, and rely on the overlay's predictor                                                                                     |
| `apps/web/app/store/post/like.test.ts`                                        | asserts the vote's predicted count, its settle and its refusal                                                                                                        |
| `apps/web/app/store/post/comment/index.ts`                                    | the comment writes stop calling the count store and rely on the predictor for their ancestors; the reply placeholder is a draft that does not compute its ranking     |
| `apps/web/app/store/post/comment/index.test.ts`                               | asserts the reply predictions, the removal predictions and the copy that waits for its answer                                                                         |
| `apps/web/app/composables/post/usePostRows.ts`                                | reads derived fields through the store, replacing its own version check                                                                                               |
| `apps/web/app/services/post/overlay/getSetLikeEntry.ts`                       | the vote create entry the predictor reads the view's before from                                                                                                      |
| `apps/web/app/services/post/overlay/getLikePatchEntry.ts`                     | the vote update and removal entries the predictor reads the view's before from                                                                                        |
| `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedSyntaxes.ts`      | the post count selectors are retired, since the readonly types now refuse the same writes; the room's member count selector stays, since the client never predicts it |
| `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedSyntaxes.test.ts` | its tests for the retired selectors are retired with them                                                                                                             |
| `openspec/specs/architecture/client-data/design.md`                           | its count rules, its anti-patterns and its key files are rewritten as built                                                                                           |
| `openspec/specs/post/likes/design.md`                                         | its vote count rules and key files are rewritten as built                                                                                                             |

The store, the predictor, the recorder and their models are new, and sit beside the code that uses them.

```text
apps/web/app/store/derived/
  index.ts                                   the derived store: held values by table, row and field, pending predictions, reads
apps/web/app/services/derived/
  constants.ts                               the table whose derived values the client holds
  predictDerivedFields.ts                    the predictions a write's recorded rows give, and a removal's
apps/web/app/services/shared/overlay/
  recordWrites.ts                            replays the pending entries, then records the rows an entry sets and the rows the view holds before each
apps/web/app/services/post/overlay/
  getReplyPredictions.ts                     a reply's inherited values, predicted from the parent's chain and depth
apps/web/app/models/derived/
  DerivedFieldPrediction.ts                  one prediction: a difference or a value, by table, row and field
  HeldDerivedRow.ts                          the held values of one row and the version they are held at
  PendingPredictions.ts                      the predictions a write has pending, by its token
  PostDerivedFields.ts                       the post's derived fields
apps/web/app/models/shared/overlay/
  RecordedWrite.ts                           one row an entry sets, with the row the view held before it
```

## Notes

- A count moved by a prediction is still re-read after its write settles. The prediction is what the viewer sees at once, and the read is what catches a change made by another viewer.
- A copy the client cannot take from a held source is not predicted, since a guess at the source's copied values would be shown as fact. The row waits for its answer.
- A value shown while a write is pending may include the effect of a read that already saw the write. That window is the program's accepted convergence window, and it closes when the write settles.
- A reply's placeholder is a draft, so it takes no derived keys. Its counts start at zero, which the predictor states, and its ranking is not computed on the client.
- The predictor and the trigger template compute the same difference, one in TypeScript and one in SQL. No test runs writes through both: the vote's closing check holds the predicted count equal to the answer it settles to (task 2.4), and the SQL side is held by the server suites that read the counts it writes (`apps/web/server/trpc/routers/post.test.ts`, `derived.test.ts`).
- Judgement calls. The client's `DerivedPrediction` is named `DerivedFieldPrediction`, since the database schema already exports the name. A removal is awaited with its predictions, so the delete dialog's contract holds. A reply under a parent not held is written optimistically with a no-op entry, and its answer's row confirms it. A removal predicts only from a held subtree count at the current version. A `memberCount` selector stays in the lint list, since the client never predicts a total. The derived fields' name check is a predicate, not a cast. The batched-refresh and client-data documents rename `usePostCountStore` to `useDerivedStore` by name only, since the rules they state are unchanged. The shared overlay folder is its own sweep unit, since the predictor's recorder took it past the unit cap.
