DROP INDEX `messagesCreatedAtIndex`;--> statement-breakpoint
DROP INDEX `messagesPinnedIdIndex`;--> statement-breakpoint
DROP INDEX `messagesReplyToIdIndex`;--> statement-breakpoint
DROP INDEX `messagesUserIdIndex`;--> statement-breakpoint
DROP INDEX `messagesWebhookDeliveryIdIndex`;--> statement-breakpoint
DROP INDEX `scheduledMessagesRunAtIndex`;--> statement-breakpoint
CREATE INDEX `messages_createdAt_id_index` ON `messages` (`createdAt`,`id`);--> statement-breakpoint
CREATE INDEX `messages_id_deletedAt_isPinned_index` ON `messages` (`id`) WHERE "messages"."deletedAt" IS NULL AND "messages"."isPinned" = 1;--> statement-breakpoint
CREATE INDEX `messages_replyToId_id_index` ON `messages` (`replyToId`,`id`);--> statement-breakpoint
CREATE INDEX `messages_userId_id_index` ON `messages` (`userId`,`id`);--> statement-breakpoint
CREATE UNIQUE INDEX `messages_webhookDeliveryId_unique` ON `messages` (`webhookDeliveryId`);--> statement-breakpoint
CREATE INDEX `scheduledMessages_runAt_index` ON `scheduledMessages` (`runAt`);