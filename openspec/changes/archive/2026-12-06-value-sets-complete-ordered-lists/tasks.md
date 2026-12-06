# Tasks

## 1. The primitives

- [x] 1.1 Declare `OrderedValueSet` in `packages/shared/src/util/types/`: a record of string or number values that refuses an integer-like key, written as records so `typescript/consistent-indexed-object-style` holds. Verify: a type test written first and seen failing shows an integer-like key is an error, and a marked set keeps its literal member types.
- [x] 1.2 Declare `getKeys` in `packages/shared/src/util/object/`, the set's keys in their own order and typed as its keys. Verify: a unit test reads a marked set's keys in declaration order.
- [x] 1.3 Exempt an object held `as const satisfies OrderedValueSet` in `checkIsUnsortedObject`, and make the value-set key-casing selector read through `satisfies OrderedValueSet` and no other `satisfies`. Verify: `sortObjects.test.ts` gains a marked set and a marked numeric set written out of order with no report and an object satisfying another type that still reports, and the casing selector's suite gains a marked set with a lowercase key that reports and a configuration object satisfying another type that does not.

## 2. The authored orders

- [x] 2.1 Mark and reorder `SkinTone`, `UserSettingsType`, `UserSettingsPageSection`, `AccountSettingsSection`, `CallVirtualBackground`, `UiCalendarView`, `SocialProvider`, `DateFormat` and `StyleBreakpoint` in `apps/web`. Each list becomes `Object.values` (or `getKeys` for the skin tone names), and `dateFormatSchema` reads `DateFormat` itself. Verify: every list reads in the order it had before, compared by the app's typecheck and the touched suites.
- [x] 2.2 Mark and reorder `FilterType` and `FilterTypeHas` in `packages/db-schema`, and derive `FilterTypes` and `FilterTypeHases`. Verify: the search menu's filter order is unchanged and the package's suites pass.
- [x] 2.3 Mark and reorder `BannerKind`, `CharacterMenuTab` and `ItemCategory` in `packages/genshin-interface`, `Element` and `LunarReactionType` in `packages/genshin-world`, and `ComputeKind` in `scripts`, deriving each list; the gravity tie-break reads `LunarReactionType` in gcsim's order. Verify: the packages' suites pass, the Columbina kit's gravity suite included.

## 3. The computed orders and the rows

- [x] 3.1 Derive `BREAKPOINT_ORDER` by width and `RoomPermissionNames` by bit. Verify: `templates.test.ts` reads the derived breakpoint order unchanged, and `RoomPermissionCategoryItems.ts` still lists every permission in bit order.
- [x] 3.2 Derive `BUILDING_ORDER`, `CURSOR_UPGRADE_ORDER` and `GRANDMA_UPGRADE_ORDER` by price, and delete the price-order suites the derivation makes vacuous. Verify: the clicker store lists the buildings and upgrades in the order it did before.
- [x] 3.3 Make the profile card's rows an array in display order and delete `profileCardRowTitles`. Verify: the card's suite reads the rows in order.

## 4. Documentation

- [x] 4.1 Write the ordered set and the derived order into `openspec/specs/architecture/value-sets/design.md` with the rejected alternatives and key files, and into `.agents/skills/typescript/references/value-sets.md`, in the change that ships them. Verify: both name `OrderedValueSet` and refuse a hand-written list of a whole set.
