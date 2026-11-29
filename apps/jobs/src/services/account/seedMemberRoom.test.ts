import type { Database, RoomInMessage } from "@esposter/db-schema";

import { roomsInMessage, usersToRoomsInMessage } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { describe } from "vitest";

// The room another person owns with the account a member of it, and a room the account is not in with another person
export const seedMemberRoom = async (
  mockDb: Database,
  { name, otherUserId, userId }: { name: string; otherUserId: string; userId: string },
): Promise<RoomInMessage> => {
  const memberRoom = takeOne(await mockDb.insert(roomsInMessage).values({ name, userId: otherUserId }).returning());
  await mockDb.insert(roomsInMessage).values({ name, userId: otherUserId });
  await mockDb.insert(usersToRoomsInMessage).values([
    { roomId: memberRoom.id, userId },
    { roomId: memberRoom.id, userId: otherUserId },
  ]);
  return memberRoom;
};

describe.todo("seedMemberRoom");
