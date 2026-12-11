# Test ResizeObserver stub

Decides whether the two `ResizeObserver` stand-ins in `apps/web` stay apart or become one helper. The question and the two options are in the [proposal](proposal.md).

## Decision: one helper

`stubResizeObserver` is the only stand-in. Its spy receives the callback as the first argument of every call, the constructor's call first, and each observed target as the second argument of the calls made by `observe(target)`. `stubGridWidth` is a thin call that gives that spy an implementation: an observed element is handed an entry with a width on a microtask, and the constructor's call, which has no target, is ignored.

The merge keeps the callback at `mock.calls[n][0]`, which is the only index a consumer reads. The two suites that read it, `Dashboard/Grid/Tile.test.ts` and `Editor/Toolbar.test.ts`, read the same callback afterwards, and the eight suites that call `stubGridWidth` keep its signature, so no consumer is rewritten. What is removed is the second copy of the constructor, `disconnect` and `unobserve`.

The spy also records each observed target, so `mock.calls` holds more entries per instance. Readers take the callback from index 0 of each entry, so the extra entries are not read.

## Rejected: keep both helpers

Keeping both stays the default only when the merge cannot keep the spy's callback position. It can, and the merge forces no rewrite of a consumer, so the merge is the cheaper path and keeping both lost. Two classes that stub the same global with the same constructor and no-op methods would stay for no behaviour the merged helper lacks.

## Key files

| Path                                                         | Role                                                                                          |
| :----------------------------------------------------------- | :-------------------------------------------------------------------------------------------- |
| `apps/web/app/services/shared/stubResizeObserver.test.ts`    | The one stand-in: the callback and each observed target go to the spy                         |
| `apps/web/app/services/dashboard/grid/stubGridWidth.test.ts` | Width stand-in: gives the spy an implementation that feeds a width to the callback on observe |
