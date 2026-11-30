import type { scheduledMessagesInUser } from "#src/objects/user/schema";

// A scheduled message the person's index names: its id is the scheduled message's, and its body is read from its room
export type ScheduledMessageInUser = { id: string } & Pick<
  typeof scheduledMessagesInUser.$inferSelect,
  "roomId" | "runAt"
>;
