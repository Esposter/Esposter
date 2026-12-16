import type { Database } from "@esposter/db-schema";

import { createUser } from "@esposter/db-mock/workers";
import { roomsInMessage, usersInAuth } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { describe } from "vitest";

// A room another person owns, beside the person whose data a writer reads: both users are inserted first
export const createRoomOwnedByOtherUser = async (
  mockDb: Database,
  name: string,
  userId: string,
  otherUserId: string,
) => {
  await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
  return takeOne(await mockDb.insert(roomsInMessage).values({ name, userId: otherUserId }).returning());
};

describe.todo("createRoomOwnedByOtherUser");
