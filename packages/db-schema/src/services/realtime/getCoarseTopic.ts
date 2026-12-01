import type { Topic } from "#src/models/realtime/Topic";

import { BLOB_BINDING_NAMES } from "#src/services/realtime/constants";
import { getBlobTopic } from "#src/services/realtime/getBlobTopic";
import { getTableTopic } from "#src/services/realtime/getTableTopic";

// The coarser topic a topic collapses to, which every write that names the topic also publishes, so a read collapsed to
// It wakes for each write it would have woken for. A row topic collapses to its table's table-wide topic. An object's
// Rows name the object's scope and then its table, `room/<id>:messages:col=value`, so they collapse to the table-wide
// Topic of that table, which the object's writes publish. A blob collapses to its bucket's root, the empty key every
// Write to the bucket publishes. A table-wide topic is its own coarser topic, and a kind's topic has none. A kind's id
// And a blob's key may hold an equals sign, so the first segment, a kind's name or a bucket's binding name, is read
// Before the equals sign is looked for
export const getCoarseTopic = (topic: Topic, kindNames: Set<string>): Topic | undefined => {
  const prefix = topic.slice(0, topic.indexOf(":"));
  if (BLOB_BINDING_NAMES.has(prefix)) return getBlobTopic(prefix, "");
  if (kindNames.has(prefix)) return undefined;
  if (!topic.includes("=")) return topic;
  return getTableTopic(topic.slice(0, topic.lastIndexOf(":", topic.indexOf("="))));
};
