import type { Context } from "#server/trpc/context";

import { blocksInSocial, friendRequestsInSocial, friendsInSocial } from "@esposter/db-schema";
import { afterEach, describe } from "vitest";

// Social-suite fixture: the standard cleanup of the block, friend and friend request rows after every test. The suite
// Passes its context in, since the context is made in its own `beforeAll`
export const setupSocialSuite = (getMockContext: () => Context) => {
  afterEach(async () => {
    const { db } = getMockContext();
    await db.delete(blocksInSocial);
    await db.delete(friendsInSocial);
    await db.delete(friendRequestsInSocial);
  });
};

describe.todo("setupSocialSuite");
