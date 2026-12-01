import type { Topic } from "#src/models/realtime/Topic";

import { getKindTableTopic } from "#src/services/realtime/getKindTableTopic";

// An object's own topic, `<kind>/<id>:<table>:<rest>`, where the rest is the table's topic or one of its rows,
// Collapses to the kind's table topic for that table. An object publishes that topic for each table its own writes
// Change, so the collapse is sound for the tables the objects of the kind write, and a shared topic, which has no kind
// In front of its table, has no such form
export const getKindTopicOf = (topic: Topic): Topic | undefined => {
  const kindEnd = topic.indexOf("/");
  const scopeEnd = topic.indexOf(":");
  if (kindEnd === -1 || kindEnd > scopeEnd) return undefined;
  const tableEnd = topic.indexOf(":", scopeEnd + 1);
  if (tableEnd === -1) return undefined;
  return getKindTableTopic(topic.slice(0, kindEnd), topic.slice(scopeEnd + 1, tableEnd));
};
