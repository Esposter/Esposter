import type { UndeletableR2Bucket } from "@esposter/db";
import type { ListBlobNamesOptions } from "@esposter/db";
import type { RoomInMessage } from "@esposter/db-schema";

import { getRoomProfileImageBlobPrefix } from "#server/services/room/getRoomProfileImageBlobPrefix";
import { listBlobNames } from "@esposter/db";

export const listRoomProfileImageBlobNames = (
  bucket: UndeletableR2Bucket,
  roomId: RoomInMessage["id"],
  { createdBefore }: ListBlobNamesOptions = {},
): Promise<string[]> => listBlobNames(bucket, getRoomProfileImageBlobPrefix(roomId), { createdBefore });
