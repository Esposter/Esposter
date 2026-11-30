import type * as cloudflare from "@pulumi/cloudflare";

import { createQueue } from "#src/cloudflare/services/createQueue";
import { CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

export const devQEsposterReconcileStorageLedgerEntry: cloudflare.Queue = createQueue(
  CloudflareEnvironment.Development,
  QueueJob.ReconcileStorageLedgerEntry,
);
