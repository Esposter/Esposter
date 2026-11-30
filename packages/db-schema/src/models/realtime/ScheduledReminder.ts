import type { remindersInUser } from "#src/objects/user/schema";

// A reminder a person set for themselves, held until its alarm sends it. Its deep link is the room it was set in
export type ScheduledReminder = typeof remindersInUser.$inferSelect;
