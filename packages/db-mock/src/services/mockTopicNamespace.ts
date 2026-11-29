import type { Topic, TopicObjectRpc } from "@esposter/db-schema";

import { MockPublishedTopics } from "#src/services/MockPublishedTopics";
import { getColumnTopic, topicSchema } from "@esposter/db-schema";

// The Topic objects' binding, as much of it as a publish reads. It is typed structurally, as `ObjectNamespace` in
// `@esposter/db` is, since that package devDepends on this one and cannot be imported here. Each object's publish
// Records the topic it was named for and the columns it changed, so a publish reaches the same path it does in a Worker
export const mockTopicNamespace = {
  get: (id: Topic): Pick<TopicObjectRpc, "publish"> => ({
    publish: (columns) => {
      MockPublishedTopics.push(getColumnTopic(id, columns));
      return Promise.resolve();
    },
  }),
  idFromName: (name: string): Topic => topicSchema.parse(name),
};
