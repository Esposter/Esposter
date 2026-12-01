import type { ColumnTopic } from "#src/models/realtime/Topic";

import { TopicKinds } from "#src/models/realtime/TopicKind";
import { collapseGroups } from "#src/services/realtime/collapseGroups";
import { getCoarseTopic } from "#src/services/realtime/getCoarseTopic";
import { getKindTopicOf } from "#src/services/realtime/getKindTopicOf";
import { mergeColumnTopics } from "#src/services/realtime/mergeColumnTopics";

// The topics a header names, within `budget`. Past the budget, the topics that have a coarser form collapse to it, the
// Largest group first and then the next, until the count fits. A kind's topic has no coarser form and stays whole, and
// A list still names what it names if every group has collapsed and the count does not fit. The objects' own tables
// Collapse first, and only then, past the budget still, do the objects of a kind collapse to the kind's table topic,
// The last step
export const fitTopicsBudget = (columnTopics: ColumnTopic[], budget: number): ColumnTopic[] => {
  const topics = mergeColumnTopics(columnTopics);
  if (topics.length <= budget) return topics;
  const kindNames = new Set<string>(TopicKinds);
  const collapsedTopics = collapseGroups(topics, (topic) => getCoarseTopic(topic, kindNames), budget);
  if (collapsedTopics.length <= budget) return collapsedTopics;
  return collapseGroups(collapsedTopics, getKindTopicOf, budget);
};
