import type { ReadBookmark } from "#shared/models/db/bookmark/ReadBookmark";
import type { BookmarkInApp, Page } from "@esposter/db-schema";

import { getInsertSelectMetadata } from "#server/services/db/getInsertSelectMetadata";
import { getPublicationWhere } from "#server/services/resource/getPublicationWhere";
import { requireMutation } from "#server/trpc/guards/requireMutation";
import { router } from "#server/trpc/index";
import { standardAuthedProcedure } from "#server/trpc/procedure/standardAuthedProcedure";
import { PageMarkType } from "#shared/models/app/PageMarkType";
import { readBookmarksInputSchema } from "#shared/models/db/bookmark/ReadBookmarksInput";
import { toggleBookmarkInputSchema } from "#shared/models/db/bookmark/ToggleBookmarkInput";
import { BOOKMARK_PAGE_SORT } from "#shared/services/bookmark/constants";
import { getBookmarkTarget } from "#shared/services/bookmark/getBookmarkTarget";
import { createPageSort, getPageOrderBy, getPageWhere, toPage } from "@esposter/db";
import {
  bookmarksInApp,
  DatabaseEntityType,
  getLiveRowWhere,
  MAX_BOOKMARKS,
  resourcesInResource,
  usersInAuth,
  usersToRoomsInMessage,
} from "@esposter/db-schema";
import { Operation } from "@esposter/shared";
import { and, eq, getTableColumns, isNotNull, isNull, sql } from "drizzle-orm";

export const bookmarkRouter = router({
  // A page of every bookmark the reader holds, a removed one included as its tombstone, with the fields the read joins
  // in. Each one says whether its page is reachable, and carries the mark that names it.
  // A resource in the recycle bin is unreachable until it is restored.
  // Its bookmark is still answered, so it is drawn unavailable rather than left out.
  readBookmarks: standardAuthedProcedure
    .input(readBookmarksInputSchema)
    .query<Page<ReadBookmark>>(async ({ ctx, input: { cursor, limit } }) => {
      const userId = ctx.user.id;
      const boundSort = createPageSort({ path: bookmarksInApp.path }, BOOKMARK_PAGE_SORT);
      const userBookmarks = await ctx.db
        .select({
          ...getTableColumns(bookmarksInApp),
          isPublished: sql<boolean>`${getPublicationWhere(ctx.db, bookmarksInApp.resourceId, true)}`.mapWith(Boolean),
          resourceDeletedAt: resourcesInResource.deletedAt,
          resourceOwnerId: resourcesInResource.userId,
          resourceType: resourcesInResource.type,
          roomMemberId: usersToRoomsInMessage.roomId,
        })
        .from(bookmarksInApp)
        .leftJoin(resourcesInResource, eq(resourcesInResource.id, bookmarksInApp.resourceId))
        .leftJoin(
          usersToRoomsInMessage,
          and(
            eq(usersToRoomsInMessage.roomId, bookmarksInApp.roomId),
            eq(usersToRoomsInMessage.userId, userId),
            getLiveRowWhere(usersToRoomsInMessage),
          ),
        )
        .where(and(eq(bookmarksInApp.userId, userId), getPageWhere(boundSort, cursor)))
        .orderBy(...getPageOrderBy(boundSort, cursor))
        .limit(limit + 1);
      const page = toPage(userBookmarks, BOOKMARK_PAGE_SORT, cursor, limit);
      // A resource is reached by its owner or once published, and a room by its members. A target the reader cannot reach
      // Carries no mark, so the type of a resource they cannot read is not sent to them
      return {
        ...page,
        items: page.items.map(
          ({
            isPublished,
            resourceDeletedAt,
            resourceOwnerId,
            resourceType,
            roomMemberId,
            ...bookmark
          }): ReadBookmark => {
            if (bookmark.resourceId !== null) {
              const isAvailable = resourceDeletedAt === null && (resourceOwnerId === userId || isPublished);
              return isAvailable && resourceType !== null
                ? {
                    ...bookmark,
                    isAvailable,
                    mark: { id: bookmark.resourceId, resourceType, type: PageMarkType.Resource },
                  }
                : { ...bookmark, isAvailable };
            }
            if (bookmark.roomId !== null) {
              const isAvailable = roomMemberId !== null;
              return isAvailable
                ? { ...bookmark, isAvailable, mark: { id: bookmark.roomId, type: PageMarkType.Room } }
                : { ...bookmark, isAvailable };
            }
            return { ...bookmark, isAvailable: true };
          },
        ),
      };
    }),
  // Answers the row as it now stands.
  // It is a live one when the page is bookmarked, or its tombstone when the removal just left it.
  toggleBookmark: standardAuthedProcedure
    .input(toggleBookmarkInputSchema)
    .mutation<BookmarkInApp>(async ({ ctx, input }) => {
      const userId = ctx.user.id;
      const livePageBookmarkWhere = and(
        eq(bookmarksInApp.userId, userId),
        eq(bookmarksInApp.path, input.path),
        isNull(bookmarksInApp.deletedAt),
      );
      // A removal leaves the row as a tombstone, so its version rises and a read that lands later loses to it. Only a
      // Page That is not bookmarked live falls through to the insert
      const [removedBookmark] = await ctx.db
        .update(bookmarksInApp)
        .set({ deletedAt: new Date() })
        .where(livePageBookmarkWhere)
        .returning();
      if (removedBookmark) return removedBookmark;

      // The cap counts the live rows, so a tombstone revived under it is one more. The insert is only selected while
      // The User is under the cap, and it revives this page's tombstone rather than conflicting with it. The batch
      // Reads the live Row back, which tells a page another device just bookmarked (kept) from a full list (refused),
      // With no read ahead of the write
      const target = getBookmarkTarget(input.mark);
      const [, bookmarkRows] = await ctx.db.batch([
        ctx.db
          .insert(bookmarksInApp)
          .select(
            ctx.db
              .select({
                ...getInsertSelectMetadata(bookmarksInApp),
                path: sql`${input.path}`.as("path"),
                resourceId: sql`${target.resourceId}`.as("resourceId"),
                roomId: sql`${target.roomId}`.as("roomId"),
                title: sql`${input.title}`.as("title"),
                userId: sql`${userId}`.as("userId"),
              })
              .from(usersInAuth)
              .where(
                and(
                  eq(usersInAuth.id, userId),
                  sql`(select count(*) from ${bookmarksInApp} where ${and(eq(bookmarksInApp.userId, userId), isNull(bookmarksInApp.deletedAt))}) < ${MAX_BOOKMARKS}`,
                ),
              ),
          )
          .onConflictDoUpdate({
            set: { deletedAt: null, resourceId: target.resourceId, roomId: target.roomId, title: input.title },
            setWhere: isNotNull(bookmarksInApp.deletedAt),
            target: [bookmarksInApp.userId, bookmarksInApp.path],
          }),
        ctx.db.select().from(bookmarksInApp).where(livePageBookmarkWhere),
      ]);
      return requireMutation(bookmarkRows[0], Operation.Create, DatabaseEntityType.Bookmark, input.path);
    }),
});
