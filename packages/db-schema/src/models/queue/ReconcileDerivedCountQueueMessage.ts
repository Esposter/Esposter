import { queueMessageEnvelopeSchema } from "#src/models/queue/QueueMessageEnvelope";
import { roomIdSchema } from "#src/models/shared/RoomId";
import { z } from "zod";

// The one message a room sends when a mention write it owes fails after its message landed. It names the room, whose
// Object recounts the room's counts from its own messages, so the message carries no count of its own
export interface ReconcileDerivedCountQueueMessage {
  roomId: string;
}

export const reconcileDerivedCountQueueMessageSchema = z.object({
  ...queueMessageEnvelopeSchema.shape,
  ...roomIdSchema.shape,
}) satisfies z.ZodType<ReconcileDerivedCountQueueMessage>;
