import type { UserDataArchive } from "#src/models/user/UserDataArchive";
import type { RoomReaction, UserInAuth } from "@esposter/db-schema";

import { ArchiveLikeKind } from "#src/models/user/ArchiveLikeKind";
import { getRoomObject } from "#src/services/room/getRoomObject";
import { OBJECT_READ_PAGE_LIMIT } from "#src/services/shared/constants";
import { getDb } from "#src/services/shared/getDb";
import { readPagesToEnd } from "#src/services/shared/readPagesToEnd";
import { getMemberRoomIds } from "@esposter/db";

// The person's likes and dislikes of posts, and their emoji reactions in the rooms they are a member of.
// Each entry names its target and carries no counts, and no other person's reaction is listed.
// A post like carries the time it was made.
// A reaction carries none: its row is shared by its reactors, so its time is the first reactor's
export const writeLikeEntries = async (archive: UserDataArchive, userId: UserInAuth["id"]): Promise<void> => {
  const [likes, roomIds] = await Promise.all([
    getDb().query.likesInPost.findMany({
      columns: { createdAt: true, postId: true, value: true },
      where: { deletedAt: { isNull: true }, userId: { eq: userId } },
    }),
    getMemberRoomIds(getDb(), userId),
  ]);
  const emojiReactions: { emojiTag: string; kind: ArchiveLikeKind; roomId: string; targetId: number }[] = [];
  for (const roomId of roomIds)
    /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Bounded concurrency: one room at a time, and one
       page of its reactions at a time */
    await readPagesToEnd(
      (after, limit) => getRoomObject(roomId).exportUserReactions({ after, limit, userId }),
      ({ emojiTag, messageId }: RoomReaction) => ({ emojiTag, messageId }),
      OBJECT_READ_PAGE_LIMIT,
      (reactions) => {
        emojiReactions.push(
          ...reactions.map(({ emojiTag, messageId }) => ({
            emojiTag,
            kind: ArchiveLikeKind.Emoji,
            roomId,
            targetId: messageId,
          })),
        );
      },
    );
  await archive.addJsonEntry("likes.json", [
    ...likes.map(({ createdAt, postId, value }) => ({
      createdAt,
      kind: ArchiveLikeKind.Post,
      targetId: postId,
      value,
    })),
    ...emojiReactions,
  ]);
};
