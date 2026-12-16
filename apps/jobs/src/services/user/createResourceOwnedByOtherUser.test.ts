import type { Database } from "@esposter/db-schema";

import { createUser } from "@esposter/db-mock/workers";
import { resourcesInResource, ResourceType, usersInAuth } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { describe } from "vitest";

// A resource another person owns, beside the person whose data a writer reads: both users are inserted first
export const createResourceOwnedByOtherUser = async (
  mockDb: Database,
  name: string,
  userId: string,
  otherUserId: string,
) => {
  await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
  return takeOne(
    await mockDb
      .insert(resourcesInResource)
      .values({ name, resourceType: ResourceType.Blueprint, userId: otherUserId })
      .returning(),
  );
};

describe.todo("createResourceOwnedByOtherUser");
