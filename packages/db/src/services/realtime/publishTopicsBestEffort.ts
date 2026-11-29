import type { ObjectNamespace } from "#src/models/realtime/ObjectNamespace";
import type { ColumnTopic, TopicObjectRpc } from "@esposter/db-schema";

import { publishTopics } from "#src/services/realtime/publishTopics";
import { getResultAsync, noop } from "@esposter/shared";

// A publish behind a write that has already landed is best-effort: a failed one costs readers a refresh, never the
// Write, so the failure is logged under the caller's message and not thrown. The topics are read inside that boundary
// Too, so a throw from reading them, or a write set read from the statements a request awaited, is logged the same way
export const publishTopicsBestEffort = <TId>(
  topicNamespace: ObjectNamespace<Pick<TopicObjectRpc, "publish">, TId>,
  readTopics: () => ColumnTopic[] | Promise<ColumnTopic[]>,
  failure: string,
): Promise<void> =>
  getResultAsync(async () => publishTopics(topicNamespace, await readTopics())).match(noop, (error) => {
    console.error(failure, error);
  });
