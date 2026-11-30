import type { ItemEntityType } from "@esposter/shared";

import { AppNotificationType } from "#src/models/notification/AppNotificationType";
import { userIdSchema } from "#src/models/shared/UserId";
import { z } from "zod";

export interface TodoReminderNotificationData extends ItemEntityType<typeof AppNotificationType.TodoReminder> {
  itemName: string;
  resourceId: string;
  userId: string;
}

export const todoReminderNotificationDataSchema = z.object({
  ...userIdSchema.shape,
  itemName: z.string(),
  resourceId: z.string(),
  type: z.literal(AppNotificationType.TodoReminder).readonly(),
}) satisfies z.ZodType<TodoReminderNotificationData>;
