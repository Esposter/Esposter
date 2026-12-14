import type { QueueJob, QueueProducer } from "@esposter/db-schema";

import { MockJobQueue } from "#server/services/queue/MockJobQueue.test";
import { describe } from "vitest";

export const getJobQueue = (job: QueueJob): QueueProducer<unknown> => new MockJobQueue(job);

describe.todo("getJobQueue");
