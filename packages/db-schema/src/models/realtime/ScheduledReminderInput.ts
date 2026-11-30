import type { ScheduledReminder } from "#src/models/realtime/ScheduledReminder";
import type { Except } from "type-fest";

// What a write names of a reminder: every column but its version, which the database raises, and its tombstone, which
// Only A cancel or a send sets
export type ScheduledReminderInput = Except<ScheduledReminder, "deletedAt" | "version">;
