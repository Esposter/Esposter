import type { CloudflareEnvironment, QueueJob } from "@esposter/db-schema";

import JobsWorkerScriptNameMap from "#src/cloudflare/constants/JobsWorkerScriptNameMap";
import { cloudflareProvider } from "#src/cloudflare/providers/cloudflareProvider";
import { QueueJobResourcesMap } from "#src/cloudflare/services/QueueJobResourcesMap";
import {
  CLOUDFLARE_ACCOUNT_ID,
  CloudflareAssetType,
  getCloudflareResourceName,
  QUEUE_CONSUMER_RETRY_DELAY_SECONDS,
  QueueJobMaxRetriesMap,
} from "@esposter/db-schema";
import * as cloudflare from "@pulumi/cloudflare";

// A job's queue consumer, which delivers its queue to the jobs Worker and sends a batch that exhausts its retries to
// The dead-letter queue
export const createQueueConsumer = (
  environment: CloudflareEnvironment,
  queueJob: QueueJob,
): cloudflare.QueueConsumer => {
  const { deadLetterQueue, queue } = QueueJobResourcesMap[environment][queueJob];
  const queueName = getCloudflareResourceName(environment, CloudflareAssetType.Queue, queueJob);
  return new cloudflare.QueueConsumer(
    `${queueName}-consumer`,
    {
      accountId: CLOUDFLARE_ACCOUNT_ID,
      deadLetterQueue: deadLetterQueue.queueName,
      queueId: queue.queueId,
      scriptName: JobsWorkerScriptNameMap[environment],
      settings: { maxRetries: QueueJobMaxRetriesMap[queueJob], retryDelay: QUEUE_CONSUMER_RETRY_DELAY_SECONDS },
      type: "worker",
    },
    { parent: queue, protect: true, provider: cloudflareProvider },
  );
};
