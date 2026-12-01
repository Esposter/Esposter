import { computeGameDay } from "#src/services/time/computeGameDay";
import { describe } from "vitest";

// The game day the epoch falls on, its eight in the morning in the game's time zone being the day that began at four
// That morning
export const EPOCH_GAME_DAY = computeGameDay(Temporal.Instant.fromEpochMilliseconds(0));

describe.todo("constants");
