import type * as cloudflare from "@pulumi/cloudflare";

import { createQueue } from "#src/cloudflare/services/createQueue";
import { CloudflareAssetType, CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

export const prodDlqEsposterDeleteOrphanedProfileImage: cloudflare.Queue = createQueue(
  CloudflareEnvironment.Production,
  QueueJob.DeleteOrphanedProfileImage,
  CloudflareAssetType.DeadLetterQueue,
);
