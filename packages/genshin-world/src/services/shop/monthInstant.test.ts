import { GAME_TIME_ZONE } from "#src/services/time/constants";
import { describe } from "vitest";

// The middle of a game-time month, in each of the twelve months of one year
export const monthInstant = (month: number): Temporal.Instant =>
  Temporal.ZonedDateTime.from({ day: 15, month, timeZone: GAME_TIME_ZONE, year: 2026 }).toInstant();

describe.todo("monthInstant");
