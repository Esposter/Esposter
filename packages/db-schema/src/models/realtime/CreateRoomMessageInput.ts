import type { RoomMessage } from "#src/models/realtime/RoomMessage";
import type { FileEntity } from "#src/models/streams/FileEntity";

// The mentions a message names are read from its text by the object, so no sender can write a message whose mentions
// Disagree with its text
export interface CreateRoomMessageInput {
  files?: FileEntity[] | undefined;
  isForward?: boolean;
  linkPreviewResponse?: RoomMessage["linkPreviewResponse"];
  message: string;
  replyToId?: number | undefined;
  type: RoomMessage["type"];
}
