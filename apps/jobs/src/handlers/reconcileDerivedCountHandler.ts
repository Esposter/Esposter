import { getRoomObject } from "#src/services/room/getRoomObject";
import { reconcileDerivedCountQueueMessageSchema } from "@esposter/db-schema";

// The room's own object holds its messages, so it recounts the room's counts from them and this job reads none. A
// Recount writes the counts its messages give, so a redelivery writes the same values again
export const reconcileDerivedCountHandler = async (body: unknown): Promise<void> => {
  const { roomId } = reconcileDerivedCountQueueMessageSchema.parse(body);
  await getRoomObject(roomId).reconcileDerivedCounts();
};
