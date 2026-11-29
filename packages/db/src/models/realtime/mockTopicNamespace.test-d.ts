import type { ObjectNamespace } from "#src/models/realtime/ObjectNamespace";
import type { Topic, TopicObjectRpc } from "@esposter/db-schema";

import { mockTopicNamespace } from "@esposter/db-mock";
import { describe, expect, expectTypeOf, test } from "vitest";

describe("mockTopicNamespace type", () => {
  // The fake is typed structurally in db-mock, which cannot import this package, so this is where it is held to the
  // Binding a publish reads
  test("the db-mock fake is a topic namespace", () => {
    expect.hasAssertions();

    expectTypeOf(mockTopicNamespace).toExtend<ObjectNamespace<Pick<TopicObjectRpc, "publish">, Topic>>();
  });
});
