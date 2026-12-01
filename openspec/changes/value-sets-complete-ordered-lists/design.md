# Complete ordered lists of value sets — design

## Context

Lint's `sort-objects` rule keeps the keys of an `as const` set alphabetical. Where the display order of a set was its declaration order, that order moved into an explicit array beside the object, so the set is now declared twice: once as its members and once as their sequence. The array has no type-level tie to the object, so the two drift without a failure. The families and their files, as the review read them:

| List                                                                                              | Object it restates                                           |
| :------------------------------------------------------------------------------------------------ | :----------------------------------------------------------- |
| `SKIN_TONE_NAMES` (`apps/web/app/models/message/emoji/SkinTone.ts`)                               | `SkinTone`, read by `SkinTones` and `SkinToneEntries`        |
| `UserSettingsTypes` (`apps/web/app/models/message/user/UserSettingsType.ts`)                      | `UserSettingsType`, the LeftSideBar nav                      |
| `UserSettingsPageSections` (`apps/web/app/models/user/UserSettingsPageSection.ts`)                | `UserSettingsPageSection`, scrollspy, sidebar, settings page |
| `CallVirtualBackgrounds` (`apps/web/app/models/message/room/call/CallVirtualBackground.ts`)       | `CallVirtualBackground`, the picker                          |
| `AccountSettingsSections` (`apps/web/app/models/message/user/settings/AccountSettingsSection.ts`) | `AccountSettingsSection`, the Account page                   |
| `profileCardRowTitles` (`apps/web/app/components/User/ProfileCard/Index.vue`)                     | `profileCardRows`, the card's rows                           |
| `RoomPermissionNames` (`packages/db-schema/src/models/message/RoomPermission.ts`)                 | `RoomPermission`, the role permission list                   |
| `BREAKPOINT_ORDER` (`apps/web/configuration/breakpoints.ts`)                                      | `BREAKPOINTS`, `UNOCSS_BREAKPOINTS`                          |
| `BUILDING_ORDER` (`apps/web/shared/assets/clicker/data/BuildingMap.ts`)                           | `BuildingMap`, `Buildings`                                   |
| `CURSOR_UPGRADE_ORDER` (`apps/web/shared/assets/clicker/data/upgrades/CursorUpgradeMap.ts`)       | `CursorUpgradeMap`, `UPGRADE_ORDER`                          |
| `GRANDMA_UPGRADE_ORDER` (`apps/web/shared/assets/clicker/data/upgrades/GrandmaUpgradeMap.ts`)     | `GrandmaUpgradeMap`, `UPGRADE_ORDER`                         |
| `DateFormats` (`apps/web/shared/models/resource/sheet/column/DateFormat.ts`)                      | `DateFormat`, `dateFormatSchema`                             |
| `SocialProviders` (`apps/web/shared/models/auth/SocialProvider.ts`)                               | `SocialProvider`, `LoginButtonItems`                         |
| `FilterTypes` (`packages/db-schema/src/models/message/filter/FilterType.ts`)                      | `FilterType`, `filterTypeSchema`, the search menu            |
| `FilterTypeHases` (`packages/db-schema/src/models/message/filter/FilterTypeHas.ts`)               | `FilterTypeHas`                                              |

## Goals

- A member missing from an ordered list is a compile error, in the file that declares the list.
- One mechanism for every family, not one per list.
- The order each list encodes stays as written.

## Decisions

### An ordered list is checked against its object by one type

Each list keeps its explicit order and is declared `satisfies` a shared type, `CompleteOrder<Members, Order>`, which resolves to the list's own type when its elements cover every key of the object and to an error naming the missing keys otherwise. The check is a type, so the compiler, not a test, refuses the omission, and it runs wherever the list is declared (the enforcement ladder's first rung, `openspec/specs/architecture/enforcement-ladder/design.md`). The helper lives in `packages/shared` beside the other types, and is imported the way `MergeObjectsStrict` is.

**Rejected — derive the order from the object's key order and keep the keys in declaration order:** lint's `sort-objects` forbids the declaration order a derivation needs, and a directive to keep it would be the second kind of suppression the lint-directives design refuses. **Rejected — a runtime test per list:** a test pins the list it was written against and cannot fail for a member added later unless someone also writes that member's test; the type fails the build on the first omission. **Rejected — a sort key on each member (`order: 3`):** it moves the sequence into the members, so every member carries a number that reorders the screen when another is inserted.

### A list that is only a subset is refused, not widened

`z.enum(DateFormats) satisfies z.ZodType<DateFormat>` and `RoomPermissionNames`' `satisfies readonly (keyof typeof RoomPermission)[]` both accept a subset, which is the gap. Both take `CompleteOrder` in place of their current `satisfies`, so the schema's options and the permission list are the full set by construction.

### The clicker's maps keep their own completeness

`BuildingMap`, `CursorUpgradeMap` and `GrandmaUpgradeMap` already check every key through `satisfies Record<…>`. Their order lists take `CompleteOrder` against the same map, so an upgrade added to a map and missed by its order list is refused at the list, not silently dropped from the store.

### Ordering stays a value, not a comment

The comments reading "the order the list shows" stay where they say which order a list encodes and why. They are not the check.

## Restated ordered lists — handling

Each family above is in `tasks.md` section 1 to 4. The decision for every one is the same mechanism, so no family is left to a later choice.

## Sources

- TypeScript handbook, [Type-level utilities — `satisfies`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html): a `satisfies` clause checks an expression against a type without widening it, which is what the list needs.
- Zod, [Enums](https://zod.dev/api#enums): `z.enum` takes the list as its value, so a complete list is also the complete schema.

## Key files

| Path                                                       | Role                                                           |
| :--------------------------------------------------------- | :------------------------------------------------------------- |
| `packages/shared/src/util/types/`                          | where `CompleteOrder` is declared, beside `MergeObjectsStrict` |
| `openspec/specs/architecture/value-sets/design.md`         | the set form this change extends                               |
| `openspec/specs/architecture/enforcement-ladder/design.md` | why a type is the first enforcer                               |
| `packages/db-schema/src/models/message/RoomPermission.ts`  | one of the lists, and its existing `satisfies`                 |
