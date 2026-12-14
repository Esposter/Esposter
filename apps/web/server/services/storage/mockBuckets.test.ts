import type { R2Bucket } from "@cloudflare/workers-types";
import type { StorageBucket } from "@esposter/db-schema";

import { describe } from "vitest";

// The buckets a test has made, by storage bucket. A suite that touches one makes it in its own beforeAll
// With createMockBucket and records it here, because the binding it stands in for is read synchronously
export const mockBuckets: Partial<Record<StorageBucket, R2Bucket>> = {};

describe.todo("mockBuckets");
