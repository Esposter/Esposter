import type { CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

import { cloudflareProvider } from "#src/cloudflare/providers/cloudflareProvider";
import { CLOUDFLARE_ACCOUNT_ID, CloudflareAssetType, getCloudflareResourceName } from "@esposter/db-schema";
import * as cloudflare from "@pulumi/cloudflare";

// A job's queue, which its consumer delivers to the jobs Worker, or its dead-letter queue
// The dead-letter queue takes the batches that consumer gives up on
export const createQueue = (
  environment: CloudflareEnvironment,
  queueJob: QueueJob,
  assetType: CloudflareAssetType = CloudflareAssetType.Queue,
): cloudflare.Queue => {
  const queueName = getCloudflareResourceName(environment, assetType, queueJob);
  return new cloudflare.Queue(
    queueName,
    { accountId: CLOUDFLARE_ACCOUNT_ID, queueName },
    { protect: true, provider: cloudflareProvider },
  );
};
