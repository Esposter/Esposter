import type * as cloudflare from "@pulumi/cloudflare";

import { createDeadLetterQueue } from "#src/cloudflare/services/createDeadLetterQueue";
import { CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

export const prodDlqEsposterReconcileDerivedCount: cloudflare.Queue = createDeadLetterQueue(
  CloudflareEnvironment.Production,
  QueueJob.ReconcileDerivedCount,
);
