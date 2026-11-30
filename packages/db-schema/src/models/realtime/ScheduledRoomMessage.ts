import type { scheduledMessagesInRoom } from "#src/objects/room/schema";

export type ScheduledRoomMessage = typeof scheduledMessagesInRoom.$inferSelect;
