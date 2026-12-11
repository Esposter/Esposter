# Test ResizeObserver stub

Decides whether the two `ResizeObserver` stand-ins in `apps/web` stay apart or become one helper. The question and the two options are in the [proposal](proposal.md).

## Why the decision is open

The two classes are not the same stand-in, so merging them is a contract change rather than a deletion:

- `stubResizeObserver` calls `observe(callback)` in its constructor, and its instance `observe()` is empty. A test gets the callback from the spy's `mock.calls` and reports a box by calling it itself.
- `stubGridWidth` keeps the callback on the instance, and its `observe(target)` builds an entry with the given width and the observed `target`, then calls the callback on a microtask. The grid's suites never see the callback.

A merged helper must hand the spy the target, because `stubGridWidth` needs the element to build its entry. That changes what `stubResizeObserver`'s spy receives, and the suites that read `mock.calls` depend on its current shape.

## Decisions

- **Pending.** The first task decides between keeping both helpers and merging them, with the rejected option recorded below.
  - **Keeping both is the default if the merge cannot keep `stubResizeObserver`'s spy shape.** Its consumers read `mock.calls[0][0]` as the callback. A merge that keeps that index for the callback and adds the target as a second argument changes nothing for them, so the merge is the cheaper path when it is possible.
  - **Merging the two loses if it forces a rewrite of the consumers.** A helper that changes the callback's position would move every suite that reads it, for no behaviour gained.

## Key files

| Path                                                         | Role                                                             |
| :----------------------------------------------------------- | :--------------------------------------------------------------- |
| `apps/web/app/services/shared/stubResizeObserver.test.ts`    | Spy-based stand-in: the callback goes to the spy on construction |
| `apps/web/app/services/dashboard/grid/stubGridWidth.test.ts` | Width stand-in: feeds a width to the callback on observe         |
