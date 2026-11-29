import type { MockDatabase } from "@esposter/db-mock";

import { createMockDb } from "@esposter/db-mock";
import { afterAll, afterEach, beforeAll, describe } from "vitest";

// The suite's mock database, made before its tests, reset after each one and disposed after them. These hooks run
// Ahead of the suite's own before-hooks and behind its after-hooks, so a suite's hooks still reach the database
export const setupMockDatabase = (): { getMockDatabase: () => MockDatabase } => {
  let mockDatabase: MockDatabase;

  beforeAll(async () => {
    mockDatabase = await createMockDb();
  });

  afterEach(async () => {
    await mockDatabase.reset();
  });

  afterAll(async () => {
    await mockDatabase.dispose();
  });

  return { getMockDatabase: () => mockDatabase };
};

// Fixtures only: a suite here would run again in every file that imports them
describe.todo("setupMockDatabase");
