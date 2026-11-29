import type { Context } from "#server/trpc/context";
import type { TRPCRouter } from "#server/trpc/routers/index";
import type { DecorateRouterRecord } from "@trpc/server/unstable-core-do-not-import";

import { createMockAuthSession } from "#server/trpc/createMockAuthSession.test";
import { createMockCaller } from "#server/trpc/createMockCaller.test";
import { createCallerFactory } from "#server/trpc/index";
import { searchHistoryRouter } from "#server/trpc/routers/searchHistory";
import { setupRoomSuite } from "#server/trpc/routers/setupRoomSuite.test";
import { FilterType, FilterTypeHas, searchHistoriesInMessage } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { afterEach, beforeAll, beforeEach, describe, expect, test } from "vitest";

describe("searchHistoryRouter", () => {
  const { createMember, getMockContext, getRoomId } = setupRoomSuite();
  let mockContext: Context;
  let searchHistoryCaller: DecorateRouterRecord<TRPCRouter["searchHistory"]>;
  let roomId: string;
  const query = "query";

  beforeAll(() => {
    mockContext = getMockContext();
    searchHistoryCaller = createCallerFactory(searchHistoryRouter)(mockContext);
  });

  beforeEach(() => {
    roomId = getRoomId();
  });

  afterEach(async () => {
    await mockContext.db.delete(searchHistoriesInMessage);
  });

  test("reads empty search histories", async () => {
    expect.hasAssertions();

    const searchHistories = await searchHistoryCaller.readSearchHistories({ roomId });

    expect(searchHistories).toStrictEqual({ items: [], nextCursor: "" });
  });

  test("reads search histories", async () => {
    expect.hasAssertions();

    const newSearchHistory = await searchHistoryCaller.createSearchHistory({ query, roomId });
    const searchHistories = await searchHistoryCaller.readSearchHistories({ roomId });
    const searchHistory = takeOne(searchHistories.items);

    expect(searchHistories.items).toHaveLength(1);
    expect(searchHistory.id).toBe(newSearchHistory.id);
    expect(searchHistory.roomId).toBe(roomId);
    expect(searchHistory.query).toBe(query);
  });

  test("records a padded search as its trimmed query", async () => {
    expect.hasAssertions();

    const searchHistory = await searchHistoryCaller.createSearchHistory({ query: ` ${query} `, roomId });

    expect(searchHistory.query).toBe(query);
  });

  test("reads the list to its end newest first across a page boundary", async () => {
    expect.hasAssertions();

    const searchHistories = await Promise.all(
      ["first", "second", "third"].map((searchQuery) =>
        searchHistoryCaller.createSearchHistory({ query: searchQuery, roomId }),
      ),
    );
    const firstPage = await searchHistoryCaller.readSearchHistories({ limit: 2, roomId });
    const secondPage = await searchHistoryCaller.readSearchHistories({
      cursor: firstPage.nextCursor,
      limit: 2,
      roomId,
    });

    // Newest first is descending on the id, which the UUIDv7s order by creation
    expect([...firstPage.items, ...secondPage.items].map(({ id }) => id)).toStrictEqual(
      searchHistories.map(({ id }) => id).toSorted((firstId, secondId) => secondId.localeCompare(firstId)),
    );
    expect(secondPage.nextCursor).toBe("");
  });

  test("excludes another member's search histories", async () => {
    expect.hasAssertions();

    const member = await createMember();
    const memberAuthSession = await createMockAuthSession(mockContext.db, member);
    const memberCaller = await createMockCaller(searchHistoryRouter, memberAuthSession);
    await memberCaller.createSearchHistory({ query, roomId });
    const searchHistories = await searchHistoryCaller.readSearchHistories({ roomId });

    expect(searchHistories.items).toHaveLength(0);
  });

  test("fails read search histories with non-existent member", async () => {
    expect.hasAssertions();

    const nonMemberAuthSession = await createMockAuthSession(mockContext.db);
    const nonMemberCaller = await createMockCaller(searchHistoryRouter, nonMemberAuthSession);

    await expect(nonMemberCaller.readSearchHistories({ roomId })).rejects.toThrowErrorMatchingInlineSnapshot(
      `[TRPCError: FORBIDDEN]`,
    );
  });

  test("creates", async () => {
    expect.hasAssertions();

    const newSearchHistory = await searchHistoryCaller.createSearchHistory({ query, roomId });

    expect(newSearchHistory.query).toBe(query);
    expect(newSearchHistory.roomId).toBe(roomId);
  });

  test("creates an identical search once", async () => {
    expect.hasAssertions();

    const newSearchHistory = await searchHistoryCaller.createSearchHistory({ query, roomId });
    const repeatedSearchHistory = await searchHistoryCaller.createSearchHistory({ query, roomId });
    const searchHistories = await searchHistoryCaller.readSearchHistories({ roomId });

    expect(repeatedSearchHistory.id).toBe(newSearchHistory.id);
    expect(searchHistories.items).toHaveLength(1);
  });

  // Two identical searches at the same moment both read before either writes, so the read cannot be what keeps one row:
  // The unique index on a search's identity is
  test("two identical searches at the same moment leave one row", async () => {
    expect.hasAssertions();

    await Promise.all([
      searchHistoryCaller.createSearchHistory({ query, roomId }),
      searchHistoryCaller.createSearchHistory({ query, roomId }),
    ]);
    const searchHistories = await searchHistoryCaller.readSearchHistories({ roomId });

    expect(searchHistories.items).toHaveLength(1);
  });

  test("creates a search with other filters as its own entry", async () => {
    expect.hasAssertions();

    const filters = [{ type: FilterType.Has, value: FilterTypeHas.File }];
    await searchHistoryCaller.createSearchHistory({ query, roomId });
    const filteredSearchHistory = await searchHistoryCaller.createSearchHistory({ filters, query, roomId });
    const searchHistories = await searchHistoryCaller.readSearchHistories({ roomId });

    expect(filteredSearchHistory.filters).toStrictEqual(filters);
    expect(searchHistories.items).toHaveLength(2);
  });
});
