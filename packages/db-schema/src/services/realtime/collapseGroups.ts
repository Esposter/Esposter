import type { ColumnTopic, Topic } from "#src/models/realtime/Topic";

import { mergeColumnTopics } from "#src/services/realtime/mergeColumnTopics";

// Collapses the topics `getCoarse` gives a coarser form, a group at a time, the largest group first and then the next,
// Until the count fits. A group's topics merge into their coarser topic, which carries the columns of the topics it
// Replaces
export const collapseGroups = (
  topics: ColumnTopic[],
  getCoarse: (topic: Topic) => Topic | undefined,
  budget: number,
): ColumnTopic[] => {
  const coarseTopicOf = new Map<Topic, Topic>();
  const groupSizes = new Map<Topic, number>();
  for (const { topic } of topics) {
    const coarseTopic = getCoarse(topic);
    if (coarseTopic === undefined) continue;
    coarseTopicOf.set(topic, coarseTopic);
    groupSizes.set(coarseTopic, (groupSizes.get(coarseTopic) ?? 0) + 1);
  }
  // A group of one gains nothing from collapsing, so only a larger group is taken: the largest first, then by name
  const groupsToCollapse = [...groupSizes]
    .filter(([, groupSize]) => groupSize > 1)
    .toSorted(
      ([firstTopic, firstSize], [secondTopic, secondSize]) =>
        secondSize - firstSize || (firstTopic < secondTopic ? -1 : 1),
    );
  // A group of n topics collapses to one, so taking it removes n - 1 topics, and the groups are taken until the count
  // Fits
  const collapsed = new Set<Topic>();
  let fittedCount = topics.length;
  for (const [coarseTopic, groupSize] of groupsToCollapse) {
    if (fittedCount <= budget) break;
    collapsed.add(coarseTopic);
    fittedCount -= groupSize - 1;
  }
  return mergeColumnTopics(
    topics.map(({ columns, topic }) => {
      const coarseTopic = coarseTopicOf.get(topic);
      return coarseTopic !== undefined && collapsed.has(coarseTopic)
        ? { columns, topic: coarseTopic }
        : { columns, topic };
    }),
  );
};
