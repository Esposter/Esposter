PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_message_moderationLogs` (
	`createdAt` integer NOT NULL,
	`deletedAt` integer,
	`updatedAt` integer NOT NULL,
	`version` integer DEFAULT 0 NOT NULL,
	`actorUserId` text,
	`durationMs` integer,
	`id` text PRIMARY KEY,
	`roomId` text NOT NULL,
	`targetUserId` text,
	`type` text NOT NULL,
	CONSTRAINT `fk_message_moderationLogs_roomId_message_rooms_id_fk` FOREIGN KEY (`roomId`) REFERENCES `message_rooms`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_message_moderationLogs_targetUserId_auth_users_id_fk` FOREIGN KEY (`targetUserId`) REFERENCES `auth_users`(`id`) ON DELETE SET NULL
);
--> statement-breakpoint
INSERT INTO `__new_message_moderationLogs`(`createdAt`, `deletedAt`, `updatedAt`, `version`, `actorUserId`, `durationMs`, `id`, `roomId`, `targetUserId`, `type`) SELECT `createdAt`, `deletedAt`, `updatedAt`, `version`, `actorUserId`, `durationMs`, `id`, `roomId`, `targetUserId`, `type` FROM `message_moderationLogs`;--> statement-breakpoint
DROP TABLE `message_moderationLogs`;--> statement-breakpoint
ALTER TABLE `__new_message_moderationLogs` RENAME TO `message_moderationLogs`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_message_moderationNotes` (
	`createdAt` integer NOT NULL,
	`deletedAt` integer,
	`updatedAt` integer NOT NULL,
	`version` integer DEFAULT 0 NOT NULL,
	`actorUserId` text,
	`id` text PRIMARY KEY,
	`note` text NOT NULL,
	`roomId` text NOT NULL,
	`targetUserId` text,
	CONSTRAINT `fk_message_moderationNotes_actorUserId_auth_users_id_fk` FOREIGN KEY (`actorUserId`) REFERENCES `auth_users`(`id`) ON DELETE SET NULL,
	CONSTRAINT `fk_message_moderationNotes_roomId_message_rooms_id_fk` FOREIGN KEY (`roomId`) REFERENCES `message_rooms`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_message_moderationNotes_targetUserId_auth_users_id_fk` FOREIGN KEY (`targetUserId`) REFERENCES `auth_users`(`id`) ON DELETE SET NULL
);
--> statement-breakpoint
INSERT INTO `__new_message_moderationNotes`(`createdAt`, `deletedAt`, `updatedAt`, `version`, `actorUserId`, `id`, `note`, `roomId`, `targetUserId`) SELECT `createdAt`, `deletedAt`, `updatedAt`, `version`, `actorUserId`, `id`, `note`, `roomId`, `targetUserId` FROM `message_moderationNotes`;--> statement-breakpoint
DROP TABLE `message_moderationNotes`;--> statement-breakpoint
ALTER TABLE `__new_message_moderationNotes` RENAME TO `message_moderationNotes`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `moderationLogs_roomId_id_index` ON `message_moderationLogs` (`roomId`,`id`);--> statement-breakpoint
CREATE INDEX `moderationLogs_actorUserId_index` ON `message_moderationLogs` (`actorUserId`);--> statement-breakpoint
CREATE INDEX `moderationLogs_targetUserId_index` ON `message_moderationLogs` (`targetUserId`);--> statement-breakpoint
CREATE INDEX `moderationNotes_roomId_targetUserId_id_index` ON `message_moderationNotes` (`roomId`,`targetUserId`,`id`);--> statement-breakpoint
CREATE INDEX `moderationNotes_actorUserId_index` ON `message_moderationNotes` (`actorUserId`);--> statement-breakpoint
CREATE INDEX `moderationNotes_targetUserId_index` ON `message_moderationNotes` (`targetUserId`);