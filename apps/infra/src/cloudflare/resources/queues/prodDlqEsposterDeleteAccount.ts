import type * as cloudflare from "@pulumi/cloudflare";

import { createQueue } from "#src/cloudflare/services/createQueue";
import { CloudflareAssetType, CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

export const prodDlqEsposterDeleteAccount: cloudflare.Queue = createQueue(
  CloudflareEnvironment.Production,
  QueueJob.DeleteAccount,
  CloudflareAssetType.DeadLetterQueue,
);
