import { computeLastDailyReset } from "#src/services/time/computeLastDailyReset";
import { GAME_TIME_ZONE } from "#src/services/time/constants";
import { describe } from "vitest";

// The epoch fell on a Thursday in the server's zone, so the resets three, four and five days after it open a
// Sunday, a Monday and a Tuesday
const EPOCH = Temporal.Instant.fromEpochMilliseconds(0);
const RESET_ZONED = computeLastDailyReset(EPOCH).toZonedDateTimeISO(GAME_TIME_ZONE);
export const SUNDAY = RESET_ZONED.add({ days: 3 }).toInstant();
export const MONDAY = RESET_ZONED.add({ days: 4 }).toInstant();
export const TUESDAY = RESET_ZONED.add({ days: 5 }).toInstant();

describe.todo("constants");
