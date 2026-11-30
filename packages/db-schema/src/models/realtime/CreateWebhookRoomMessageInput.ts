import type { FileEntity } from "#src/models/streams/FileEntity";

export interface CreateWebhookRoomMessageInput {
  appUserId: string;
  // The avatar the push names. The message keeps it in place of its identity's own image when a push names one
  // The incoming webhook's avatar override, or "" for the identity's own image
  appUserImage: string;
  // The id the push was accepted under. A delivery can be made more than once, and every one of them writes this
  // Message
  deliveryId: string;
  files?: FileEntity[];
  message: string;
  replyToId?: number;
  senderName?: string | undefined;
}
