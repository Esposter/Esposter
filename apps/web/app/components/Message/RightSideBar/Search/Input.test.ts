// @vitest-environment nuxt
import type { searchMessagesInputSchema } from "#shared/models/db/message/SearchMessagesInput";
import type { z } from "zod";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageRightSideBarSearchInput from "#src/components/Message/RightSideBar/Search/Input.vue";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useSearchMessageStore } from "#src/store/message/search/index";
import { setRouteId } from "#src/util/router/setRouteId.test";
import { DEFAULT_PAGE_LIMIT, FilterType } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";

// A pending chip opens its picker, whose chunk and reads land after the environment is torn down.
// No test here asserts on the picker. The cast is the one a stub cannot avoid.
// The real type is the picker's own instance type.
vi.mock(import("#src/services/message/filter/FilterTypeComponentMap"), async (importOriginal) => {
  const { FilterTypeComponentMap } = await importOriginal();
  const { FilterType: MockFilterType } = await import("@esposter/db-schema");
  return {
    FilterTypeComponentMap: {
      ...FilterTypeComponentMap,
      [MockFilterType.From]: defineComponent({
        render: () => h("div"),
      }) as (typeof FilterTypeComponentMap)[typeof MockFilterType.From],
    },
  };
});

describe("messageRightSideBarSearchInput", () => {
  const { trpcMsw } = setupMswTrpc();
  const roomId = v7();
  const query = "a";
  let searchMessages: ReturnType<typeof vi.fn<(input: z.input<typeof searchMessagesInputSchema>) => void>>;
  // A fresh search writes its history entry after its results land, so a test reading the search awaits the entry
  let isSearchHistoryCreated: Promise<void>;

  // The field as the user drives it: the mount first, because it resets the route.
  // The store keys every field by the room in it, so the text is typed in after that
  const type = async (text: string) => {
    searchMessages = vi.fn<(input: z.input<typeof searchMessagesInputSchema>) => void>();
    trpcMsw.message.searchMessages.query(({ input }) => {
      searchMessages(input);
      return { count: 0, items: [], nextCursor: "" };
    });
    const { promise, resolve: onSearchHistoryCreated } = Promise.withResolvers<void>();
    isSearchHistoryCreated = promise;
    trpcMsw.searchHistory.createSearchHistory.mutation(({ input }) => {
      onSearchHistoryCreated();
      return {
        version: 0,
        ...input,
        createdAt: new Date(0),
        deletedAt: null,
        filters: input.filters ?? [],
        id: v7(),
        updatedAt: new Date(0),
        userId: v7(),
      };
    });
    const component = await mountSuspendedInHost(MessageRightSideBarSearchInput);
    setRouteId(roomId);
    const searchMessageStore = useSearchMessageStore();
    const { searchQuery, selectedFilters } = storeToRefs(searchMessageStore);
    searchQuery.value = "";
    selectedFilters.value = [];
    const input = component.get('input[aria-label="Search"]');
    await input.setValue(text);
    await flushPromises();
    return { input, searchMessageStore };
  };

  const search = async (text: string) => {
    const { input, searchMessageStore } = await type(text);
    await input.trigger("keydown", { key: "Enter" });
    await flushPromises();
    return searchMessageStore;
  };

  test("sends the typed text as the query", async () => {
    expect.hasAssertions();

    await search(query);
    await isSearchHistoryCreated;
    await flushPromises();

    expect(searchMessages).toHaveBeenCalledExactlyOnceWith({
      cursor: { isBackward: false, values: [] },
      filters: [],
      limit: DEFAULT_PAGE_LIMIT,
      query,
      roomId,
    });
  });

  // The colon is what converts, so the chip is added mid-typing and Enter has nothing left to search on
  test(`${FilterType.From}: the keyword and its colon become a chip instead of a search`, async () => {
    expect.hasAssertions();

    const { searchQuery, selectedFilters } = storeToRefs(await search(`${FilterType.From.toLowerCase()}:`));

    expect(selectedFilters.value).toStrictEqual([{ type: FilterType.From, value: "" }]);
    expect(searchQuery.value).toBe("");
    expect(searchMessages).not.toHaveBeenCalled();
  });

  // A word that ends in a colon but names no filter type is search text, colon and all
  test("a word that is not a keyword is searched for verbatim", async () => {
    expect.hasAssertions();

    const colonQuery = `${query}:`;
    const { selectedFilters } = storeToRefs(await search(colonQuery));
    await isSearchHistoryCreated;
    await flushPromises();

    expect(selectedFilters.value).toStrictEqual([]);
    expect(searchMessages).toHaveBeenCalledExactlyOnceWith({
      cursor: { isBackward: false, values: [] },
      filters: [],
      limit: DEFAULT_PAGE_LIMIT,
      query: colonQuery,
      roomId,
    });
  });
});
