import type { TRPCRouter } from "#server/trpc/routers/index";
import type { TodoListResource } from "#shared/models/resource/todoList/TodoListResource";
import type { DecorateRouterRecord } from "@trpc/server/unstable-core-do-not-import";

import { createMcpServer } from "#server/services/mcp/createMcpServer";
import { createSavedResource } from "#server/trpc/routers/createSavedResource.test";
import { setupResourceSuite } from "#server/trpc/routers/setupResourceSuite.test";
import { todoListRouter } from "#server/trpc/routers/todoList";
import { RecurrenceUnit } from "#shared/models/resource/todoList/RecurrenceUnit";
import { TodoListItem } from "#shared/models/resource/todoList/TodoListItem";
import { McpScope, ResourceType } from "@esposter/db-schema";
import { jsonDateParse, NotFoundError, takeOne } from "@esposter/shared";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { v7 } from "uuid";
import { afterEach, assert, beforeAll, beforeEach, describe, expect, onTestFinished, test, vi } from "vitest";

describe("todoListRouter", () => {
  const { getCaller, getMockContext } = setupResourceSuite(todoListRouter);
  let caller: DecorateRouterRecord<TRPCRouter["todoList"]>;
  const name = "name";
  const repository = "a/a";
  const otherRepository = "a/b";
  const timeZone = "UTC";
  // A Claude Code session id, which the CLI mints as a v4 UUID: `ZERO_UUID`'s form with the version digit 4, since the
  // Field refuses a v7
  const sessionId = "00000000-0000-4000-8000-000000000000";

  beforeAll(() => {
    caller = getCaller();
  });

  // A follow-up's timestamps are the server's clock, pinned so each is the epoch
  beforeEach(() => {
    vi.useFakeTimers({ now: 0, toFake: ["Date"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test("saves and reads content", async () => {
    expect.hasAssertions();

    const newResource = await caller.createResource({ name });

    expect(newResource.resourceType).toBe(ResourceType.TodoList);

    const todoListResource: TodoListResource = {
      items: [new TodoListItem({ name, steps: [{ completedAt: new Date(0), id: v7(), name }] })],
    };
    await caller.saveResourceContent({
      content: todoListResource,
      contentVersion: newResource.contentVersion,
      id: newResource.id,
    });
    const content = await caller.readResourceContent({ id: newResource.id });

    expect(content).toStrictEqual(jsonDateParse(JSON.stringify(todoListResource)));
  });

  test("adds a follow-up at the foot with its notes escaped, and reads it back for its repository alone", async () => {
    expect.hasAssertions();

    const { id, item: ownerItem } = await createOwnerTodo(new TodoListItem({ name }));

    const itemId = await caller.addFollowUp({ id, name, notes: "<", repository, sessionId });
    const content = await caller.readResourceContent({ id });

    expect(content?.items.map(({ id: contentItemId }) => contentItemId)).toStrictEqual([ownerItem.id, itemId]);
    await expect(caller.readFollowUps({ id, repository })).resolves.toStrictEqual([
      {
        createdAt: new Date(0),
        id: itemId,
        name,
        notes: "<p>&lt;</p>",
        origin: { repository, sessionId },
        updatedAt: new Date(0),
      },
    ]);
    await expect(caller.readFollowUps({ id, repository: otherRepository })).resolves.toStrictEqual([]);
  });

  test("a follow-up whose notes are only spaces adds no paragraph", async () => {
    expect.hasAssertions();

    const { id } = await createOwnerTodo(new TodoListItem({ name }));

    await caller.addFollowUp({ id, name, notes: " ", repository, sessionId });
    const content = await caller.readResourceContent({ id });

    assert.exists(content);

    expect(takeOne(content.items, 1).notes).toBe("");
  });

  test("completes a follow-up with its summary, and refuses a todo the owner wrote", async () => {
    expect.hasAssertions();

    const { id, item: ownerItem } = await createOwnerTodo(new TodoListItem({ name }));
    const itemId = await caller.addFollowUp({ id, name, notes: "", repository, sessionId });

    await caller.completeFollowUp({ id, itemId, summary: " ", timeZone });
    const content = await caller.readResourceContent({ id });

    assert.exists(content);

    expect(takeOne(content.items, 1)).toStrictEqual({
      completedAt: new Date(0),
      createdAt: new Date(0),
      id: itemId,
      name,
      notes: "<p> </p>",
      origin: { repository, sessionId },
      updatedAt: new Date(0),
    });
    await expect(caller.readFollowUps({ id, repository })).resolves.toStrictEqual([]);
    await expect(
      caller.completeFollowUp({ id, itemId: ownerItem.id, summary: " ", timeZone }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[TRPCError: ${new NotFoundError("FollowUp", ownerItem.id).message}]`);
  });

  test("hands a follow-up back, out of the drain's reach", async () => {
    expect.hasAssertions();

    const { id } = await caller.createResource({ name });
    const itemId = await caller.addFollowUp({ id, name, notes: "", repository, sessionId });

    await caller.handBackFollowUp({ id, itemId, reason: " " });
    const content = await caller.readResourceContent({ id });

    assert.exists(content);

    expect(takeOne(content.items, 0).origin).toStrictEqual({ handedBackAt: new Date(0), repository, sessionId });
    await expect(caller.readFollowUps({ id, repository })).resolves.toStrictEqual([]);
    await expect(caller.handBackFollowUp({ id, itemId, reason: " " })).rejects.toThrowErrorMatchingInlineSnapshot(
      `[TRPCError: ${new NotFoundError("FollowUp", itemId).message}]`,
    );
  });

  // A todo the owner wrote as the resource's only item
  const createOwnerTodo = async (item: TodoListItem) => {
    const { id } = await createSavedResource(caller, name, { items: [item] });
    return { id, item };
  };
  // A repeating todo the owner wrote, due on the epoch and repeating daily, for a tick to roll
  const createRepeatingTodo = () =>
    createOwnerTodo(
      new TodoListItem({
        dueAt: new Date(0),
        name,
        recurrence: { interval: 1, startsAt: new Date(0), unit: RecurrenceUnit.Day },
      }),
    );

  test("the checkbox ticks a repeating todo", async () => {
    expect.hasAssertions();

    const { id, item } = await createRepeatingTodo();

    await caller.toggleTodoCompleted({ id, itemId: item.id, timeZone });
    const content = await caller.readResourceContent({ id });

    assert.exists(content);

    expect(takeOne(content.items, 0).dueAt).toStrictEqual(new Date(Date.UTC(1970, 0, 2)));
    expect(takeOne(content.items, 0).completedAt).toBeUndefined();
  });

  // A follow-ups key holds the FollowUps scope alone, so the tick is refused as a tool it does not have
  test("a follow-ups key cannot tick a todo the owner wrote", async () => {
    expect.hasAssertions();

    const { id, item } = await createRepeatingTodo();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: "", version: "" });
    await createMcpServer(todoListRouter, getMockContext(), [McpScope.FollowUps]).connect(serverTransport);
    await client.connect(clientTransport);
    onTestFinished(() => client.close());

    await expect(
      client.callTool({ arguments: { id, itemId: item.id, timeZone }, name: "toggleTodoCompleted" }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[McpError: MCP error -32602: MCP error -32602: Unknown tool: toggleTodoCompleted]`,
    );

    const content = await caller.readResourceContent({ id });

    assert.exists(content);

    expect(takeOne(content.items, 0).dueAt).toStrictEqual(new Date(0));
  });
});
