# Test ResizeObserver stub

## Why

Two helpers stub the same `ResizeObserver` global with near-identical classes. `stubResizeObserver` in `apps/web/app/services/shared/stubResizeObserver.test.ts` hands the callback it is constructed with to a returned spy, and the test reads that callback from `mock.calls` to report a box. `stubGridWidth` in `apps/web/app/services/dashboard/grid/stubGridWidth.test.ts` keeps the callback on the instance and, on `observe(target)`, feeds it an entry with a width on a microtask. The review that found it (issue #3856) flagged the duplicate, and deferred the fix because merging the two changes a helper's contract, and it reverses the split that commit `dc69aac488` made.

## What Changes

Decide whether the two stand-ins stay apart or become one helper, then make that decision true in the code. The options are:

- **Keep both helpers.** Each suite keeps the stand-in that matches how it reads the observer: `stubResizeObserver` for suites that report a box by hand, and `stubGridWidth` for suites that need every observed element to report a width. The decision records why the split is kept, so the next review does not reopen it.
- **Merge into one helper that feeds on observe.** `stubResizeObserver` returns a spy that receives the observed target as well as the callback, and `stubGridWidth` becomes a thin call that feeds that spy a width. This makes `stubResizeObserver`'s spy target-aware, but the callback stays the first argument of every call, so the suites that read `mock.calls[n][0]` do not move.

Whichever is chosen, both files keep their `describe.todo` placeholder: a helper-only `.test.ts` has no suite of its own, and the `testing` skill requires the placeholder form.

**Done when** `design.md` records the chosen option and the alternative it rejected, the code matches it, and no two files in `apps/web` stub the `ResizeObserver` global with a class that does the same thing.
