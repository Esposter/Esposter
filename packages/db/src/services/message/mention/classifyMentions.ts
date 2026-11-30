import type { ClassifiedMentions } from "#src/models/message/ClassifiedMentions";

import { checkIsBroadcastMentionId } from "#src/services/message/mention/checkIsBroadcastMentionId";
import { getMentions, MENTION_ID_ATTRIBUTE, MENTION_ITEM_TYPE_ATTRIBUTE, MentionType } from "@esposter/shared";

export const classifyMentions = (message: string): ClassifiedMentions => {
  const mentions = getMentions(message).flatMap((mention) => {
    const id = mention.getAttribute(MENTION_ID_ATTRIBUTE);
    const type = mention.getAttribute(MENTION_ITEM_TYPE_ATTRIBUTE);
    return id ? [{ id, type }] : [];
  });
  return {
    broadcastIds: mentions.filter(({ id }) => checkIsBroadcastMentionId(id)).map(({ id }) => id),
    regularUserIds: mentions
      .filter(({ id, type }) => !checkIsBroadcastMentionId(id) && type !== MentionType.Role)
      .map(({ id }) => id),
    roleIds: mentions.filter(({ type }) => type === MentionType.Role).map(({ id }) => id),
  };
};
