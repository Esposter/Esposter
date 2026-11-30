import type * as cloudflare from "@pulumi/cloudflare";

import { createQueue } from "#src/cloudflare/services/createQueue";
import { CloudflareAssetType, CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

export const prodDlqEsposterProcessBlobDeletion: cloudflare.Queue = createQueue(
  CloudflareEnvironment.Production,
  QueueJob.ProcessBlobDeletion,
  CloudflareAssetType.DeadLetterQueue,
);
