import type { ReactionIdentityInput } from "#shared/models/db/message/reaction/ReactionIdentityInput";

import { ID_SEPARATOR } from "@esposter/shared";

// A reaction is one emoji on one message, so its identity is the room, the message and the emoji, and a press on it is
// Held while its write is out. A message's id is numbered within its room, so the room is part of the key
export const getEmojiKey = ({ emojiTag, messageId, roomId }: ReactionIdentityInput) =>
  `${roomId}${ID_SEPARATOR}${messageId}${ID_SEPARATOR}${emojiTag}`;
