import type { Context } from "#server/trpc/context";

import { describe } from "vitest";

// The storage a user's account is charged for, read back after a write that moves it
export const readStorageBytesUsed = async (db: Context["db"], userId: string) =>
  (await db.query.usersInAuth.findFirst({ columns: { storageBytesUsed: true }, where: { id: { eq: userId } } }))
    ?.storageBytesUsed;

describe.todo("readStorageBytesUsed");
