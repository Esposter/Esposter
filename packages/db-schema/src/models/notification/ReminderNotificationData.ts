import type { ItemEntityType } from "@esposter/shared";

import { AppNotificationType } from "#src/models/notification/AppNotificationType";
import { roomIdSchema } from "#src/models/shared/RoomId";
import { userIdSchema } from "#src/models/shared/UserId";
import { z } from "zod";

// A /remind reminder, self-addressed: the recipient is the member who set it, and the deep link is the room it
// Was set in.
export interface ReminderNotificationData extends ItemEntityType<typeof AppNotificationType.Reminder> {
  roomId: string;
  text: string;
  userId: string;
}

export const reminderNotificationDataSchema = z.object({
  ...roomIdSchema.shape,
  ...userIdSchema.shape,
  text: z.string(),
  type: z.literal(AppNotificationType.Reminder).readonly(),
}) satisfies z.ZodType<ReminderNotificationData>;
