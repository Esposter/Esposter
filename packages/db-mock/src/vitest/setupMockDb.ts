import type { MockDatabase } from "#src/models/MockDatabase";

import { createMockDb } from "#src/services/createMockDb";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { afterAll, afterEach, beforeAll } from "vitest";

// One migrated database for a suite, made before its tests, emptied after each of them and disposed after the last.
// Called at `describe` scope, so its before-hook runs ahead of the suite's own and its after-hooks behind them. A setup
// That failed made none, so the after-hooks dispose only what was made, and the setup's own error is the one reported
export const setupMockDb = (): { getMockDatabase: () => MockDatabase } => {
  let mockDatabase: MockDatabase | undefined;

  beforeAll(async () => {
    mockDatabase = await createMockDb();
  });

  afterEach(async () => {
    await mockDatabase?.reset();
  });

  afterAll(async () => {
    await mockDatabase?.dispose();
  });

  return {
    getMockDatabase: () => {
      if (!mockDatabase)
        throw new InvalidOperationError(Operation.Read, setupMockDb.name, "the suite's hooks have not made it yet");
      return mockDatabase;
    },
  };
};
