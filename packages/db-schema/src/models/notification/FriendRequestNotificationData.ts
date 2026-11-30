import type { ItemEntityType } from "@esposter/shared";

import { AppNotificationType } from "#src/models/notification/AppNotificationType";
import { selectUserInAuthSchema } from "#src/schema/auth/usersInAuth";
import { z } from "zod";

export interface FriendRequestNotificationData extends ItemEntityType<typeof AppNotificationType.FriendRequest> {
  receiverId: string;
  senderId: string;
}

export const friendRequestNotificationDataSchema = z.object({
  receiverId: selectUserInAuthSchema.shape.id,
  senderId: selectUserInAuthSchema.shape.id,
  type: z.literal(AppNotificationType.FriendRequest).readonly(),
}) satisfies z.ZodType<FriendRequestNotificationData>;
