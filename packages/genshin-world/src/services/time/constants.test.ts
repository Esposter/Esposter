import { GAME_DAY_START_HOUR } from "#src/services/time/constants";
import { describe } from "vitest";

// The epoch is eight in the morning in the server's zone, four hours past that day's 04:00 reset
export const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);
export const DAILY_RESET = EPOCH.subtract({ hours: GAME_DAY_START_HOUR });
// The epoch is a Thursday, so the Monday that starts its week is four days on, at the server's 04:00 reset
export const weeklyReset = EPOCH.add({ hours: 24 * 4 - GAME_DAY_START_HOUR });
export const now = weeklyReset.add({ hours: 24 * 2 });

describe.todo("constants");
