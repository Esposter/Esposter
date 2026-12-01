import type { UserDataArchive } from "#src/models/user/UserDataArchive";
import type { RoomInMessage } from "@esposter/db-schema";

import { getBucket } from "#src/services/storage/getBucket";
import { writeBlobEntry } from "#src/services/user/writeBlobEntry";
import { getRoomEmojiBlobName, StorageBucket } from "@esposter/db-schema";

// The emoji blobs of a room, one at a time, each under the room's emoji directory
export const writeRoomEmojiEntries = async (
  archive: UserDataArchive,
  roomId: RoomInMessage["id"],
  roomEmojis: { id: string }[],
): Promise<void> => {
  const bucket = getBucket(StorageBucket.MessageAssets);
  for (const { id } of roomEmojis) {
    const roomEmojiBlobName = getRoomEmojiBlobName(roomId, id);
    /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Bounded concurrency: one emoji at a time, streamed
       as it is read */
    await writeBlobEntry(archive, `rooms/${roomId}/emoji/${id}`, bucket, roomEmojiBlobName);
  }
};
