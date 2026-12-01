import type { GameDataKey } from "#src/generated/gameDataKeys";

// Whether a lock key is one region's daily tasks
export const checkIsCommissionKey = (key: string): key is Extract<GameDataKey, `commissions/${string}`> =>
  key.startsWith("commissions/");
