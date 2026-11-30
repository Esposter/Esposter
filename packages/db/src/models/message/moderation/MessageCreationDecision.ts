import type { MessageCreationRejection } from "#src/models/message/moderation/MessageCreationRejection";
import type { MessageCreationRejectionType } from "@esposter/db-schema";

// What the shared gate decides: the sender's slowmode clock, which the send's claim guards on, and the rejection when a
// Rule refuses the send. A stranger has no membership row, so there is no clock: `lastMessageAt` is left out rather
// Than set to `null`, which is a member who has never sent
export type MessageCreationDecision =
  | { lastMessageAt: Date | null; rejection?: MessageCreationRejection }
  | { lastMessageAt?: undefined; rejection: { type: typeof MessageCreationRejectionType.NotAMember } };
