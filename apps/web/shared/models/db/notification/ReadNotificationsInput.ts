import { createPageInputSchema, NOTIFICATION_PAGE_SORT } from "@esposter/db-schema";

export const readNotificationsInputSchema = createPageInputSchema(NOTIFICATION_PAGE_SORT).prefault({});
