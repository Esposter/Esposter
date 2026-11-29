import type { StorageBucket } from "@esposter/db-schema";

import { clearMockBuckets, disposeMockBuckets, openMockBuckets } from "@esposter/db-mock/workers";
import { afterAll, afterEach, beforeAll, describe, vi } from "vitest";

// The bucket lifecycle the account suites share. The buckets open once for the suite,
// Each test's objects and mocks are cleared, and the buckets are disposed at its end. A suite's own hooks stay in it.
export const setupBlobBucketsSuite = (storageBuckets: StorageBucket[]): void => {
  beforeAll(async () => {
    await openMockBuckets(storageBuckets);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await clearMockBuckets();
  });

  afterAll(async () => {
    await disposeMockBuckets();
  });
};

describe.todo("setupBlobBucketsSuite");
