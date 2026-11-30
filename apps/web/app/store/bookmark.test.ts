// @vitest-environment nuxt
import type { ReadBookmark } from "#shared/models/db/bookmark/ReadBookmark";
import type { BookmarkInApp } from "@esposter/db-schema";

import { PageMarkType } from "#shared/models/app/PageMarkType";
import { setupSession } from "#src/services/auth/setupSession.test";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useBookmarkStore } from "#src/store/bookmark";
import { ResourceType } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(useBookmarkStore, () => {
  const { trpcMsw } = setupMswTrpc();
  const userId = v7();
  const path = "/";
  const title = "title";
  const epoch = new Date(0);

  // The clock starts at the epoch, so a removal dated the epoch is still inside the tombstone retention
  beforeEach(() => {
    vi.useFakeTimers({ now: 0, toFake: ["Date"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  setupSession(userId);
  // A bookmark row as the server answers it, at the version its write left it
  const createBookmarkRow = (version: number, deletedAt: Date | null = null): BookmarkInApp => ({
    createdAt: epoch,
    deletedAt,
    path,
    resourceId: null,
    roomId: null,
    title,
    updatedAt: epoch,
    userId,
    version,
  });
  // A bookmark as a read answers it: its row, with the fields the read joins in from other tables
  const createReadBookmark = (version: number, deletedAt: Date | null = null): ReadBookmark => ({
    ...createBookmarkRow(version, deletedAt),
    isAvailable: true,
  });

  // A second tab bookmarked the page first, so this tab's optimistic flip bookmarks it while the server's removal
  // Answers the row as a tombstone
  test("takes the server's post-toggle state over the optimistic flip", async () => {
    expect.hasAssertions();

    trpcMsw.bookmark.toggleBookmark.mutation(() => createBookmarkRow(1, epoch));
    const bookmarkStore = useBookmarkStore();
    const { displayBookmarks } = storeToRefs(bookmarkStore);
    const { toggleBookmark } = bookmarkStore;
    toggleBookmark({ path, title });
    await flushPromises();

    expect(displayBookmarks.value).toStrictEqual([]);
  });

  test("keeps the state the toggle ahead of a refused one stored", async () => {
    expect.hasAssertions();

    let isFailing = false;
    trpcMsw.bookmark.toggleBookmark.mutation(() => {
      if (isFailing) throw TEST_TRPC_ERROR;

      isFailing = true;
      return createBookmarkRow(0);
    });
    const bookmarkStore = useBookmarkStore();
    const { displayBookmarks } = storeToRefs(bookmarkStore);
    const { toggleBookmark } = bookmarkStore;
    toggleBookmark({ path, title });
    toggleBookmark({ path, title });
    await flushPromises();

    expect(displayBookmarks.value).toStrictEqual([{ isAvailable: true, path, title }]);
  });

  test("draws a bookmark made here with the mark it names", async () => {
    expect.hasAssertions();

    const mark = { id: v7(), resourceType: ResourceType.Note, type: PageMarkType.Resource } as const;
    trpcMsw.bookmark.toggleBookmark.mutation(() => ({ ...createBookmarkRow(0), resourceId: mark.id }));
    const bookmarkStore = useBookmarkStore();
    const { displayBookmarks } = storeToRefs(bookmarkStore);
    const { toggleBookmark } = bookmarkStore;
    toggleBookmark({ mark, path, title });
    await flushPromises();

    expect(displayBookmarks.value).toStrictEqual([{ isAvailable: true, mark, path, title }]);
  });

  // A read issued before the bookmark was added and removed answers the page as it stood then, so the answer lands on
  // A list that already took the removal and must not bring the bookmark back
  test("does not restore a bookmark a read answers after it was added and removed", async () => {
    expect.hasAssertions();

    const { promise: readResponse, resolve: completeRead } = Promise.withResolvers<ReadBookmark[]>();
    trpcMsw.bookmark.readBookmarks.query(async () => ({ items: await readResponse, nextCursor: "" }));
    let toggleCount = 0;
    trpcMsw.bookmark.toggleBookmark.mutation(() => {
      toggleCount += 1;
      return toggleCount === 1 ? createBookmarkRow(0) : createBookmarkRow(1, epoch);
    });
    const bookmarkStore = useBookmarkStore();
    const { displayBookmarks } = storeToRefs(bookmarkStore);
    const { readBookmarks, toggleBookmark } = bookmarkStore;
    const inFlightRead = readBookmarks();
    toggleBookmark({ path, title });
    await flushPromises();
    toggleBookmark({ path, title });
    await flushPromises();
    completeRead([createReadBookmark(0)]);
    await inFlightRead;

    expect(displayBookmarks.value).toStrictEqual([]);
  });

  // A read answers a removed bookmark as a tombstone, and the list leaves it out
  test("does not list a bookmark a read answers as removed", async () => {
    expect.hasAssertions();

    trpcMsw.bookmark.readBookmarks.query(() => ({ items: [createReadBookmark(1, epoch)], nextCursor: "" }));
    const bookmarkStore = useBookmarkStore();
    const { displayBookmarks } = storeToRefs(bookmarkStore);
    const { readBookmarks } = bookmarkStore;
    await readBookmarks();

    expect(displayBookmarks.value).toStrictEqual([]);
  });

  // The link fields a read joins in are drawn beside the row, so a page the reader cannot reach stays listed,
  // Unavailable
  test("draws a bookmark a read answers unavailable with the link fields the read joined in", async () => {
    expect.hasAssertions();

    trpcMsw.bookmark.readBookmarks.query(() => ({
      items: [{ ...createReadBookmark(0), isAvailable: false }],
      nextCursor: "",
    }));
    const bookmarkStore = useBookmarkStore();
    const { displayBookmarks } = storeToRefs(bookmarkStore);
    const { readBookmarks } = bookmarkStore;
    await readBookmarks();

    expect(displayBookmarks.value).toStrictEqual([{ isAvailable: false, path, title }]);
  });
});
