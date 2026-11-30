import type { MessageCreationRejection } from "#src/models/message/moderation/MessageCreationRejection";

// What the shared gate decides: a refused send carries its rejection, and an allowed one the sender's slowmode clock,
// Which the send's claim guards on (`null` for a member who has never sent)
export type MessageCreationDecision =
  | { lastMessageAt: Date | null; rejection?: undefined }
  | { rejection: MessageCreationRejection };
