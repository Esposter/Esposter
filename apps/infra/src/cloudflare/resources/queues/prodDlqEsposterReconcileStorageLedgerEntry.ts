import type * as cloudflare from "@pulumi/cloudflare";

import { createDeadLetterQueue } from "#src/cloudflare/services/createDeadLetterQueue";
import { CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

export const prodDlqEsposterReconcileStorageLedgerEntry: cloudflare.Queue = createDeadLetterQueue(
  CloudflareEnvironment.Production,
  QueueJob.ReconcileStorageLedgerEntry,
);
