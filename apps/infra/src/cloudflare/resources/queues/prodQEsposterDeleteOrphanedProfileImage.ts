import type * as cloudflare from "@pulumi/cloudflare";

import { createQueue } from "#src/cloudflare/services/createQueue";
import { CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

export const prodQEsposterDeleteOrphanedProfileImage: cloudflare.Queue = createQueue(
  CloudflareEnvironment.Production,
  QueueJob.DeleteOrphanedProfileImage,
);
