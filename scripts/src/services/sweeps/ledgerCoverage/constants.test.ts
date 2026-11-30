import { describe } from "vitest";

// The calendar date one day after the epoch, for a trailer or a pass that comes later
export const DAY_AFTER_EPOCH_DATE: string = new Date(Temporal.Duration.from({ days: 1 }).total("milliseconds"))
  .toISOString()
  .slice(0, 10);

describe.todo("constants");
