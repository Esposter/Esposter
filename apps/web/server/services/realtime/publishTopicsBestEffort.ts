import type { ColumnTopic } from "@esposter/db-schema";

import { publishTopicsBestEffort as basePublishTopicsBestEffort } from "@esposter/db";
import { env } from "cloudflare:workers";

// Publishes the topics readTopics returns to the realtime Worker's Topic objects, through this Worker's own binding.
export const publishTopicsBestEffort = (
  readTopics: () => ColumnTopic[] | Promise<ColumnTopic[]>,
  failure: string,
): Promise<void> => basePublishTopicsBestEffort(env.TOPIC, readTopics, failure);
