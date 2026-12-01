# Tasks

## 1. The completeness type

- [ ] 1.1 Declare `CompleteOrder<Members, Order>` in `packages/shared/src/util/types/`, resolving to the order's type when it covers every key and to a named error otherwise. Verify: a type test in the package, written first and seen failing, shows an order missing one member is an error and a full order is not.

## 2. The families in `apps/web`

- [ ] 2.1 Apply `CompleteOrder` to `SKIN_TONE_NAMES`, `UserSettingsTypes`, `UserSettingsPageSections`, `CallVirtualBackgrounds`, `AccountSettingsSections`, `SocialProviders` and `DateFormats`. Verify: the app's typecheck fails on a member removed from each list, then passes as written.
- [ ] 2.2 Apply it to `profileCardRowTitles` and to `BREAKPOINT_ORDER`. The breakpoint regex in `templates.test.ts` already reads that list (line 185), so it needs no change. Verify: the typecheck and the templates test pass; a breakpoint added to `BREAKPOINTS` alone fails the typecheck.
- [ ] 2.3 Apply it to `BUILDING_ORDER`, `CURSOR_UPGRADE_ORDER` and `GRANDMA_UPGRADE_ORDER` against their maps. Verify: a map key removed from the order fails the typecheck, and the clicker's price-sort test still passes.

## 3. The families in `packages` and `apps/web` services

- [ ] 3.1 Apply it to `RoomPermissionNames` in `packages/db-schema`, replacing its `satisfies`, and to `FilterTypes` and `FilterTypeHases`. Verify: `packages/db-schema` typecheck fails on a bit or member omitted from each list; `RoomPermissionCategoryItems.ts` still lists every permission.

## 4. Documentation

- [ ] 4.1 Update `openspec/specs/architecture/value-sets/design.md` with the decision in this change's design, the rejected alternatives and the key file, in the change that ships it. Verify: the design names `CompleteOrder` and the rejected alternatives.

## 5. The genshin-world raw tables boundary

- [ ] 5.1 Decide where `levelCoefficientTables` is validated: in `readStatTables.ts`, as now, with `RawStatTables.levelCoefficientTables` kept as `unknown` like its siblings and `parseStatTables` validating it too, or with the typed field left as is and the type's comment saying the field is validated before the record is built. Verify: the decision is written into `openspec/specs/genshin` (the owning design for the stat tables) before the code moves.
- [ ] 5.2 Apply the decision: the type and the parse agree, so `RawStatTables` is uniform. Verify: the `genshin-world` tests for `readStatTables` pass, and a test feeding an invalid coefficient table through `parseStatTables` fails with the schema's error.
