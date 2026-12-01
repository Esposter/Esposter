# Complete ordered lists of value sets

## Why

Review 032cb39a9a86..c13b0b5c50d1 (issue #3644) found that when lint forced the `as const` objects into alphabetical key order (`sort-objects`), the display order of many sets moved into a second, hand-written array beside the object. Nothing ties such an array to its object: a member added to the object but not to the array typechecks, lints and tests green, and silently disappears from the screen, the schema or the store that reads the array. The [value-sets](../../specs/architecture/value-sets/design.md) design already refuses a second declaration of a set; an ordered list is one more, and it is not covered.

## What Changes

Every hand-kept ordered list of a set's members gets one completeness check, so a member missing from the list is a type error, and the lists that derive their order from the object keep that derivation. The mechanism is chosen once in the value-sets design and applied to every family the review named.

Section "Restated ordered lists" of `design.md` names each list and its file.

## Capabilities

No spec delta: this is a refactor of how existing lists are checked, with no behaviour a user observes changing. The value-sets design is the record the change amends (`skip_specs`).

## Out of scope

- Changing any display order. The order each list encodes stays as it is.
- The `genshin-world` boundary question in section 5 of `tasks.md` is a validation-placement decision, not an ordered list; it is recorded here so the review's finding has one owner, and it is decided in that section before its code moves.
