import type { sentMessagesInUser } from "#src/objects/user/schema";

// A message the person sent, as their index holds it
export type SentMessageInUser = typeof sentMessagesInUser.$inferSelect;
