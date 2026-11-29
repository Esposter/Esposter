import type { Filter } from "@esposter/db-schema";

import { getInFilterRoomIds } from "#server/services/message/getInFilterRoomIds";

// The rooms a search asks: the rooms its `in:` filters name, or else the room it was made in. The `in:` list is the
// Caller's own and is bounded at the router, so the fan-out is bounded by what they asked for. A room's object answers
// The filters that are not `in:`
export const getSearchRoomIds = (filters: Filter[], roomId: string): string[] => {
  const inRoomIds = getInFilterRoomIds(filters);
  return inRoomIds.length > 0 ? inRoomIds : [roomId];
};
