import { CURSOR_UPGRADE_ORDER, CursorUpgradeMap } from "#shared/assets/clicker/data/upgrades/CursorUpgradeMap";
import { GRANDMA_UPGRADE_ORDER, GrandmaUpgradeMap } from "#shared/assets/clicker/data/upgrades/GrandmaUpgradeMap";
import { mergeObjectsStrict } from "@esposter/shared";

// The cursor upgrades, then the grandma upgrades, in the order the store lists them in
export const UPGRADE_ORDER = [...CURSOR_UPGRADE_ORDER, ...GRANDMA_UPGRADE_ORDER] as const;
export const UpgradeMap = mergeObjectsStrict(CursorUpgradeMap, GrandmaUpgradeMap);
