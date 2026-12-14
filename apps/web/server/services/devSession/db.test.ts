import { createMockDb } from "@esposter/db-mock";
import { describe } from "vitest";

export const { db } = await createMockDb();

describe.todo("db");
