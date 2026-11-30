import type * as cloudflare from "@pulumi/cloudflare";

import { createDeadLetterQueue } from "#src/cloudflare/services/createDeadLetterQueue";
import { CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

export const prodDlqEsposterDeleteOrphanedProfileImage: cloudflare.Queue = createDeadLetterQueue(
  CloudflareEnvironment.Production,
  QueueJob.DeleteOrphanedProfileImage,
);
