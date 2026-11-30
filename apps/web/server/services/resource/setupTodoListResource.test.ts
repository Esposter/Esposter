import type { AuthedContext } from "#server/models/auth/AuthedContext";
import type { Context } from "#server/trpc/context";
import type { ResourceInResource } from "@esposter/db-schema";

import { createMockContext } from "#server/trpc/createMockContext.test";
import { getMockSession } from "#server/trpc/getMockSession.test";
import { resourcesInResource, ResourceType } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { beforeAll, beforeEach, describe, vi } from "vitest";

// The hooks that two TodoList save suites share: a mock context, the identity it acts as and a fresh TodoList
// Resource with the given name, inserted per test under a fake clock. The state is read through the getters
export const setupTodoListResource = (name: string) => {
  let mockContext: Context;
  let authedContext: AuthedContext;
  let resource: ResourceInResource;

  beforeAll(async () => {
    mockContext = await createMockContext();
    authedContext = { ...mockContext, ...getMockSession() };
  });

  beforeEach(async () => {
    vi.useFakeTimers({ now: 0, toFake: ["Date"] });
    resource = takeOne(
      await mockContext.db
        .insert(resourcesInResource)
        .values({ name, resourceType: ResourceType.TodoList, userId: authedContext.user.id })
        .returning(),
    );
  });

  return { getAuthedContext: () => authedContext, getMockContext: () => mockContext, getResource: () => resource };
};

describe.todo("setupTodoListResource");
