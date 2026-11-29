import type { TopicNamespace } from "#src/models/realtime/TopicNamespace";
import type { Topic } from "@esposter/db-schema";

import { mockTopicNamespace } from "@esposter/db-mock";
import { describe, expect, expectTypeOf, test } from "vitest";

describe("topicNamespace type", () => {
  // The fake is typed structurally in db-mock, which cannot import this package, so this is where it is held to the
  // Binding a publish reads
  test("the db-mock fake is a topic namespace", () => {
    expect.hasAssertions();

    expectTypeOf(mockTopicNamespace).toExtend<TopicNamespace<Topic>>();
  });
});
