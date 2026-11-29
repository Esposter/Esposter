import { createMockDb } from "@esposter/db-mock";
import { usersInAuth } from "@esposter/db-schema";
import { describe } from "vitest";

// A mock database holding the owner's user row, which every resource case seeds before its own rows
export const createOwnerDatabase = async (ownerId: string) => {
  const { db } = await createMockDb();
  const createdAt = new Date(0);
  await db
    .insert(usersInAuth)
    .values({
      biography: "",
      createdAt,
      email: "email",
      emailVerified: true,
      id: ownerId,
      name: "name",
      updatedAt: createdAt,
    });
  return { createdAt, db };
};

describe.todo("createOwnerDatabase");
