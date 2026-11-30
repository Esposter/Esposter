import type { CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

import { cloudflareProvider } from "#src/cloudflare/providers/cloudflareProvider";
import { CLOUDFLARE_ACCOUNT_ID, CloudflareAssetType, getCloudflareResourceName } from "@esposter/db-schema";
import * as cloudflare from "@pulumi/cloudflare";

// A job's dead-letter queue, which takes the batches its queue's consumer gives up on
export const createDeadLetterQueue = (environment: CloudflareEnvironment, queueJob: QueueJob): cloudflare.Queue => {
  const deadLetterQueueName = getCloudflareResourceName(environment, CloudflareAssetType.DeadLetterQueue, queueJob);
  return new cloudflare.Queue(
    deadLetterQueueName,
    { accountId: CLOUDFLARE_ACCOUNT_ID, queueName: deadLetterQueueName },
    { protect: true, provider: cloudflareProvider },
  );
};
