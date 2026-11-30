import type * as cloudflare from "@pulumi/cloudflare";

import { createQueue } from "#src/cloudflare/services/createQueue";
import { CloudflareAssetType, CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

export const devDlqEsposterDeleteOrphanedProfileImage: cloudflare.Queue = createQueue(
  CloudflareEnvironment.Development,
  QueueJob.DeleteOrphanedProfileImage,
  CloudflareAssetType.DeadLetterQueue,
);
