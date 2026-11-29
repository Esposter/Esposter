import type { Topic } from "@esposter/db-schema";

import { MockPublishedTopics } from "#src/services/MockPublishedTopics";

// The names of the topics published, for a test that asks only which topics a write reached
export const getMockPublishedTopics = (): Topic[] => MockPublishedTopics.map(({ topic }) => topic);
