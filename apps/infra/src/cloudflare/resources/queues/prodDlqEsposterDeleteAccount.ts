import type * as cloudflare from "@pulumi/cloudflare";

import { createDeadLetterQueue } from "#src/cloudflare/services/createDeadLetterQueue";
import { CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

export const prodDlqEsposterDeleteAccount: cloudflare.Queue = createDeadLetterQueue(
  CloudflareEnvironment.Production,
  QueueJob.DeleteAccount,
);
