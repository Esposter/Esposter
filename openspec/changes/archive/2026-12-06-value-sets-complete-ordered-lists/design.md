# Complete ordered lists of value sets — design

## Context

Lint's `sorting/sort-objects` keeps the keys of an object alphabetical. Where a set's display order was its declaration order, that order moved into a hand-written array beside the object, so the set is declared twice: once as its members and once as their sequence. Nothing ties the array to the object, so a member added to the object and missed by the array typechecks, lints and tests green, and disappears from the screen, the schema or the store that reads the array.

A scan of the tree for array literals whose elements are all members of one `as const` set finds about two dozen that list every member of their set. They fall into three kinds, and only two are orderings of the whole set:

- **An authored order**: a sequence nobody can compute from the members, such as a nav, a picker, a swatch row, or the order the game lays a screen out in.
- **An order computed from the values**: the bits of a permission set, the widths of the breakpoints, the prices of the clicker's buildings and upgrades. The array restates a sort the values already imply, and the clicker's upgrade suites test that it still matches.
- **A chosen subset** that names some members for one purpose (`ResolvedThemeModes`, `CreatableResourceTypes`, `JOIN_PUBLISH_SOURCES`). A subset is a different construct, and it stays a list even when it happens to name every member today.

## Goals

- Every ordering of a whole set is declared once, so there is nothing to drift.
- The order each list encodes today stays as it is.
- One mechanism for authored orders and one for computed orders, each usable in every package.

## Decisions

### An authored order is the set's own declaration order

A set whose members have an order declares them in that order, and the sorting rule leaves it alone. The object carries a marker type, which is how a reader and the rule both know that the order is meaningful:

```ts
export const UserSettingsType = {
  Account: "My Account",
  Appearance: "Appearance",
  Voice: "Voice & Video",
  Notifications: "Notifications",
  Keybinds: "Keybinds",
} as const satisfies OrderedValueSet;
export type UserSettingsType = (typeof UserSettingsType)[keyof typeof UserSettingsType];
export const UserSettingsTypes = Object.values(UserSettingsType);
```

`OrderedValueSet` lives in `packages/shared/src/util/types/` beside `MergeObjectsStrict`. It is a record of string or number values that refuses an integer-like key. JavaScript enumerates integer-like keys first, in ascending order, whatever order they were written in, so such a key would silently reorder the set. A prototype confirmed that `{ Account: "a", "1": "b" }` enumerates `"1"` first and that the marker turns it into a type error. `Object.values` and `Object.entries` then read the set in its declared order, and `Object.values` is typed as the set's own union. A list of names (`SkinTone`, whose untoned member's value is the empty string) reads the keys through `getKeys`. That is a new helper in `packages/shared/src/util/object/` holding the one cast `Object.keys` needs, since the platform types every key as a plain string.

`sorting/sort-objects` already has a scope for objects whose order is their meaning: `checkIsUnsortedObject` exempts a `defineCommand` call's objects and an `…Args` object, because a command reads its arguments in declaration order. An object held `as const satisfies OrderedValueSet` joins that scope. This is the repair the lint design's ladder prescribes: a scope for the construct the rule misreads, never a directive at each site. The key-casing selector reads through `satisfies OrderedValueSet` too, so a marked set's keys are still held to PascalCase. It reads through that marker alone: `as const satisfies` with another type is how the tree types a configuration object (a Phaser text style, a link item), and a whole-tree run of the selector widened to every `satisfies` reported dozens of such keys. The numeric-set check, which sorts a numeric set by value, does not read through the marker, so a marked set keeps its written order even when its values are numbers.

**Rejected — a second list checked for completeness by a `CompleteOrder` type, the direction this change first took.** That form keeps two declarations, writes every member twice, and fails only on an omission. It also does not work as written: a `satisfies` clause cannot name the type of the expression it checks, so the check would need a curried generic function at every list. **Rejected — a runtime test per list:** it pins the list it was written against and fails for a later member only if someone also writes that member's test. **Rejected — a sort key on each member (`order: 3`):** it moves the sequence into the members, so inserting one renumbers the rest. **Rejected — turning sorting off for every value set:** alphabetical order is the right default for a set with no order, since it gives a new member one place to go. The marker keeps that default and names each exception where it is declared.

### A computed order is derived, never listed

An order the values imply is computed from them. The breakpoints are sorted by width, the room permissions by bit, the buildings by base price, and each upgrade family by price:

```ts
export const BREAKPOINT_ORDER = getKeys(BREAKPOINTS).toSorted((left, right) => BREAKPOINTS[left] - BREAKPOINTS[right]);
```

The suites that check a hand-kept order still matches the prices (`CursorUpgradeMap.test.ts` and `GrandmaUpgradeMap.test.ts`) are deleted with the lists, since a derived order cannot fail them. `UPGRADE_ORDER` stays the cursor family followed by the grandma family, each sorted on its own. **Rejected — marking these sets ordered and declaring them in value order:** the values already carry the order, so writing it a second time as key order is the duplication this change removes, and a permission bit or a price that moved would silently disagree with its position.

### A list that is one consumer's rows becomes the rows

The profile card's `profileCardRowTitles` lists the keys of `profileCardRows`, a computed record that only the template reads, and only through that list. The rows become an array in display order, so the template iterates it and no key list exists. A record no one reads by key does not need to be a record.

### A subset stays a list

`ResolvedThemeModes`, `CreatableResourceTypes`, `UnparameterizedAdminActionTypes`, `JOIN_PUBLISH_SOURCES` and the other partial lists choose members for one purpose. A new member of their set is not owed a place in them, so a completeness check would be wrong, and none is added.

### No enforcer against a new hand-written list

A lint rule cannot tell that an array lists every member of a set declared in another file without type information, and the lint design refuses a type-aware rule of our own. A typecheck cannot see an omission either, because the omission is exactly what a hand list allows. The convention is written into the value-sets skill page, and the review's quality lane reads a restated list as a duplicate declaration.

## The families

| Set                                                                         | Kind     | Becomes                                                                                     |
| :-------------------------------------------------------------------------- | :------- | :------------------------------------------------------------------------------------------ |
| `SkinTone` (`apps/web/app/models/message/emoji/SkinTone.ts`)                | authored | marked set; `SkinToneEntries` and `SkinTones` read it through `getKeys`                     |
| `UserSettingsType`                                                          | authored | marked set; `UserSettingsTypes` is `Object.values`                                          |
| `UserSettingsPageSection`                                                   | authored | marked set; `UserSettingsPageSections` is `Object.values`                                   |
| `AccountSettingsSection`                                                    | authored | marked set; `AccountSettingsSections` is `Object.values`                                    |
| `CallVirtualBackground`                                                     | authored | marked set; `CallVirtualBackgrounds` is `Object.values`                                     |
| `UiCalendarView` (`apps/web/app/models/ui/UiCalendarView.ts`)               | authored | marked set; `UiCalendarViews` is `Object.values`                                            |
| `SocialProvider` (`apps/web/shared/models/auth/SocialProvider.ts`)          | authored | marked set; `SocialProviders` is `Object.values`                                            |
| `DateFormat`                                                                | authored | marked set, its group comments kept on the keys; `dateFormatSchema` reads the set itself    |
| `StyleBreakpoint` (`apps/web/shared/models/pageBuilder/StyleBreakpoint.ts`) | authored | marked set; `StyleBreakpoints` (which replaces `STYLE_BREAKPOINT_ORDER`) is `Object.values` |
| `FilterType`, `FilterTypeHas` (`packages/db-schema`)                        | authored | marked sets; `FilterTypes` and `FilterTypeHases` are `Object.values`                        |
| `BannerKind`, `CharacterMenuTab`, `ItemCategory` (`genshin-interface`)      | authored | marked sets; their plural lists are `Object.values`                                         |
| `Element`, `LunarReactionType` (`genshin-world`)                            | authored | marked sets in the game's and gcsim's order; `Elements` and the gravity tie-break read them |
| `ComputeKind` (`scripts/src/models/fleet/ComputeKind.ts`)                   | authored | marked set; `ComputeKinds` is `Object.values`                                               |
| `BREAKPOINTS` (`apps/web/configuration/breakpoints.ts`)                     | computed | `BREAKPOINT_ORDER` sorted by width                                                          |
| `RoomPermission` (`packages/db-schema`)                                     | computed | `RoomPermissionNames` sorted by bit                                                         |
| `BuildingMap`, `CursorUpgradeMap`, `GrandmaUpgradeMap` (clicker)            | computed | the order lists sorted by price                                                             |
| `profileCardRows` (`apps/web/app/components/User/ProfileCard/Index.vue`)    | rows     | an array in display order                                                                   |

## Sources

- ECMAScript, [OrdinaryOwnPropertyKeys](https://tc39.es/ecma262/#sec-ordinaryownpropertykeys): an object's own keys enumerate integer indices first in ascending order, then string keys in creation order. This is why a declaration order holds and why the marker refuses an integer-like key.
- TypeScript 4.9 release notes, [The `satisfies` Operator](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html): a `satisfies` clause checks an expression without widening it, so the marked set keeps its literal types.

## Key files

| Path                                                                           | Role                                                              |
| :----------------------------------------------------------------------------- | :---------------------------------------------------------------- |
| `packages/shared/src/util/types/`                                              | where `OrderedValueSet` is declared, beside `MergeObjectsStrict`  |
| `packages/shared/src/util/object/`                                             | where `getKeys` is declared                                       |
| `scripts/src/services/oxlint/sorting/checkIsUnsortedObject.ts`                 | the sorting rule's scope for objects whose order is their meaning |
| `scripts/src/services/oxlint/selectorBan/syntaxes/scriptRestrictedSyntaxes.ts` | the key-casing selector, which reaches a marked set               |
| `openspec/specs/architecture/value-sets/design.md`                             | the set form this change extends                                  |
| `.agents/skills/typescript/references/value-sets.md`                           | the set conventions, which gain the ordered set                   |

## Notes

- A set's declared order becomes meaningful only once it carries the marker. An unmarked set is still sorted, so whether order matters is read from its declaration and not from the comment beside it.
