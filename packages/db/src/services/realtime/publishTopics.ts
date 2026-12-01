import type { ObjectNamespace } from "#src/models/realtime/ObjectNamespace";
import type { ColumnTopic, TopicObjectRpc } from "@esposter/db-schema";

import { mergeColumnTopics } from "@esposter/db-schema";

// Each changed topic's object hears of the write once, however many times the write named it, with the columns the
// Write changed on it. A row-set change publishes no columns, so every watch of the topic hears of it
export const publishTopics = async <TId>(
  topicNamespace: ObjectNamespace<Pick<TopicObjectRpc, "publish">, TId>,
  topics: ColumnTopic[],
): Promise<void> => {
  await Promise.all(
    mergeColumnTopics(topics).map(({ columns, topic }) =>
      /* oxlint-disable-next-line selector-ban/no-restricted-syntax -- runtime: a topic is named to its Topic object,
         which takes publishes; no object's invoke answers one */
      topicNamespace.get(topicNamespace.idFromName(topic)).publish(columns),
    ),
  );
};
