// @vitest-environment nuxt
import type { useCursorPaginationOperationData } from "#src/services/data/pagination/cursor/useCursorPaginationOperationData";

import { createPendingQuery } from "#src/composables/data/pagination/createPendingQuery.test";
import { goOnline } from "#src/composables/shared/goOnline.test";
import { createEmptyPage } from "@esposter/db-schema";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(useCursorPaginationDataMap, () => {
  const key = "key";
  const otherKey = "otherKey";
  const item = "item";
  let currentId: Ref<string>;
  let items: ReturnType<typeof useCursorPaginationDataMap<string>>["items"];
  let readItems: ReturnType<typeof useCursorPaginationOperationData<string>>["readItems"];
  let readMoreItems: ReturnType<typeof useCursorPaginationOperationData<string>>["readMoreItems"];
  let resetCursorPaginationData: ReturnType<typeof useCursorPaginationDataMap<string>>["resetCursorPaginationData"];

  const mountDataMap = async () => {
    await mountSuspended(
      defineComponent({
        render: () => h("div"),
        setup: () => {
          currentId = ref(key);
          ({ items, readItems, readMoreItems, resetCursorPaginationData } =
            useCursorPaginationDataMap<string>(currentId));
        },
      }),
    );
    await flushPromises();
  };
  const createPendingRead = () => {
    const data = createEmptyPage<string>();
    data.items = [item];
    return createPendingQuery(data);
  };

  beforeEach(() => {
    goOnline();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("files a slow read under the key it was issued for, not the key that is current when it lands", async () => {
    expect.hasAssertions();

    await mountDataMap();
    const { query, resolveQuery } = createPendingRead();
    const pendingRead = readItems(query);
    // The target switches while the read for the original key is still in flight
    currentId.value = otherKey;
    await flushPromises();
    resolveQuery();
    await pendingRead;

    expect(items.value).toStrictEqual([]);

    currentId.value = key;
    await flushPromises();

    expect(items.value).toStrictEqual([item]);
  });

  test("appends a slow page to the key it was issued for", async () => {
    expect.hasAssertions();

    await mountDataMap();
    const { query, resolveQuery } = createPendingRead();
    const pendingRead = readMoreItems(query);
    currentId.value = otherKey;
    await flushPromises();
    resolveQuery();
    await pendingRead;

    expect(items.value).toStrictEqual([]);

    currentId.value = key;
    await flushPromises();

    expect(items.value).toStrictEqual([item]);
  });

  test("drops a slow first page that lands after its partition was reset", async () => {
    expect.hasAssertions();

    await mountDataMap();
    const { query, resolveQuery } = createPendingRead();
    const pendingRead = readItems(query);
    resetCursorPaginationData();
    resolveQuery();
    await pendingRead;

    expect(items.value).toStrictEqual([]);
  });

  test("drops a slow later page that lands after its partition was reset", async () => {
    expect.hasAssertions();

    await mountDataMap();
    const { query, resolveQuery } = createPendingRead();
    const pendingRead = readMoreItems(query);
    resetCursorPaginationData();
    resolveQuery();
    await pendingRead;

    expect(items.value).toStrictEqual([]);
  });
});
