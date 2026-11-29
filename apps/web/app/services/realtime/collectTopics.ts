import type { TopicRead } from "@esposter/db-schema";

import { createCollector } from "#src/services/realtime/createCollector";

// The reads the read in flight is collecting, set while a read starts its calls. A tRPC call runs its first link as
// It is made, so the topics link takes this collector then and adds each read its answer names
const topicCollector = createCollector<TopicRead>();

export const readActiveTopicReads = topicCollector.readActive;

// Runs a read and collects the reads every tRPC call it starts synchronously answers with. Each read is kept whole,
// Since its signature covers only its own topics, so the reads are watched one by one rather than merged. A call
// Started after the read's first await is outside the collection, so a read that must be live starts its calls before
// Awaiting anything
export const collectTopics = async <T>(read: () => Promise<T>): Promise<{ reads: TopicRead[]; result: T }> => {
  const { items: reads, result } = await topicCollector.collect(read);
  return { reads, result };
};
