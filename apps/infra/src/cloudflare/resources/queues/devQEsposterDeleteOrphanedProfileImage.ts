import type * as cloudflare from "@pulumi/cloudflare";

import { createQueue } from "#src/cloudflare/services/createQueue";
import { CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

export const devQEsposterDeleteOrphanedProfileImage: cloudflare.Queue = createQueue(
  CloudflareEnvironment.Development,
  QueueJob.DeleteOrphanedProfileImage,
);
