import { GAME_TIME_ZONE } from "#src/services/time/constants";
import { describe } from "vitest";

// The middle of a game-time month, in each of the twelve months of one year
export const monthInstant = (month: number): Temporal.Instant =>
  Temporal.Instant.fromEpochMilliseconds(0).toZonedDateTimeISO(GAME_TIME_ZONE).with({ day: 15, month }).toInstant();

describe.todo("monthInstant");
