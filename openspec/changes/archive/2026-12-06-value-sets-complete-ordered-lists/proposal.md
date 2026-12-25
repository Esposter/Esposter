# Complete ordered lists of value sets

## Why

Review 032cb39a9a86..c13b0b5c50d1 (issue #3644) found that when lint forced the `as const` objects into alphabetical key order (`sorting/sort-objects`), the display order of many sets moved into a second, hand-written array beside the object. Nothing ties such an array to its object. A member added to the object but not to the array typechecks, lints and tests green, then silently disappears from the screen, the schema or the store that reads the array. The [value-sets](../../../specs/architecture/value-sets/design.md) design already refuses a second declaration of a set. An ordered list is one more, and the design does not cover it.

## What Changes

- A set whose order is authored declares its members in that order and carries a marker type, `OrderedValueSet`. The sorting rule leaves a marked set alone, and its list is read off the set.
- An order the values imply (bits, widths, prices) is sorted from the values, and its hand-kept list and the suites guarding it are deleted.
- The one list that restates a component's own rows becomes the rows.
- Every whole-set list in the tree is moved, not only the ones the review named. Section "The families" of `design.md` lists each one.

## Capabilities

No spec delta: this is a refactor of how existing lists are declared, and no behaviour a user observes changes. The value-sets design is the record the change amends (`skip_specs`).

## Out of scope

- Changing any display order. The order each list encodes stays as it is.
- A subset of a set's members chosen for one purpose, which stays a list.
- The `genshin-world` boundary question the same review raised, which is task 4.1 of the [genshin data publishes](../2026-12-25-genshin-data-publishes/tasks.md) change, beside the level coefficient records it concerns.
