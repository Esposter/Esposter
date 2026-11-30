DROP INDEX `remindersInUserRunAtIdIndex`;--> statement-breakpoint
DROP INDEX `scheduledMessagesInUserRunAtScheduledIdIndex`;--> statement-breakpoint
DROP INDEX `sentMessagesInUserCreatedAtIndex`;--> statement-breakpoint
DROP INDEX `todoRemindersInUserDueAtIndex`;--> statement-breakpoint
CREATE INDEX `remindersInUser_runAt_id_index` ON `remindersInUser` (`runAt`,`id`);--> statement-breakpoint
CREATE INDEX `scheduledMessagesInUser_runAt_scheduledId_index` ON `scheduledMessagesInUser` (`runAt`,`scheduledId`);--> statement-breakpoint
CREATE INDEX `sentMessagesInUser_createdAt_roomId_messageId_index` ON `sentMessagesInUser` (`createdAt`,`roomId`,`messageId`);--> statement-breakpoint
CREATE INDEX `todoRemindersInUser_dueAt_index` ON `todoRemindersInUser` (`dueAt`);