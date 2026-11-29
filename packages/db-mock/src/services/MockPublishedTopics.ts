import type { ColumnTopic } from "@esposter/db-schema";

// Every topic a write published, with the columns each publish named, in publish order. It stands in for the Topic
// Objects, which only exist inside the Workers runtime, so a test reads what a write told its readers
export const MockPublishedTopics: ColumnTopic[] = [];
