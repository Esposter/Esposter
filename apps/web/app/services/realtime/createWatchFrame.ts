import type { TopicRead, UserClientFrame } from "@esposter/db-schema";

// The frame a read's watch sends up the user socket: the read's time, its signature and its topics, as the server
// Signed them
export const createWatchFrame = ({ readAt, signature, topics }: TopicRead): UserClientFrame => ({
  data: { readAt, signature, topics },
  type: "watch",
});
