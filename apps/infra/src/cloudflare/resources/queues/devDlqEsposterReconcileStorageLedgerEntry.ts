import type * as cloudflare from "@pulumi/cloudflare";

import { createDeadLetterQueue } from "#src/cloudflare/services/createDeadLetterQueue";
import { CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

export const devDlqEsposterReconcileStorageLedgerEntry: cloudflare.Queue = createDeadLetterQueue(
  CloudflareEnvironment.Development,
  QueueJob.ReconcileStorageLedgerEntry,
);
