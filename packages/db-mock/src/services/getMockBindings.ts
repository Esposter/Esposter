import type { MiniflareBinding } from "miniflare";

import { CORE_DATABASE_ID } from "#src/services/constants";
import { createR2Bindings } from "#src/services/createR2Bindings";
import { CORE_BINDING } from "@esposter/configuration/constants";
import { QueueJob, StorageBucket } from "@esposter/db-schema";

// One R2 bucket per storage bucket and one Queue per job, each bound under its own name, so a test reaches one by its
// Enum value. A D1 database is keyed by its id, the key a dev server's local file is named by, so a persisted run
// Reopens the same file
export const getMockBindings = (): Record<string, MiniflareBinding> => ({
  [CORE_BINDING]: { id: CORE_DATABASE_ID, type: "d1" },
  ...createR2Bindings(Object.values(StorageBucket)),
  ...Object.fromEntries(Object.values(QueueJob).map((job) => [job, { name: job, type: "queue" as const }])),
});
