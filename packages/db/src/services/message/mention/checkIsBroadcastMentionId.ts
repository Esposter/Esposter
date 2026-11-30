import { MentionIdBroadcastConditionMap } from "#src/services/message/mention/getBroadcastNotificationCondition";

// A mention of everyone or here, which reaches a room's members by a condition rather than by their ids
export const checkIsBroadcastMentionId = (id: string): boolean => Object.hasOwn(MentionIdBroadcastConditionMap, id);
