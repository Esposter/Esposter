CREATE TABLE `__keep_resource_resourceVersionAssets` AS SELECT * FROM `resource_resourceVersionAssets`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_resource_resourceVersions` (
	`createdAt` integer NOT NULL,
	`deletedAt` integer,
	`updatedAt` integer NOT NULL,
	`version` integer NOT NULL,
	`baseHash` text DEFAULT '' NOT NULL,
	`hash` text NOT NULL,
	`plaintextBytes` integer NOT NULL,
	`resourceId` text NOT NULL,
	`snapshotChannel` text NOT NULL,
	`snapshotReason` text,
	`storedBytes` integer NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	CONSTRAINT `resource_resourceVersions_pk` PRIMARY KEY(`resourceId`, `snapshotChannel`, `version`),
	CONSTRAINT `fk_resource_resourceVersions_resourceId_resource_resources_id_fk` FOREIGN KEY (`resourceId`) REFERENCES `resource_resources`(`id`) ON DELETE CASCADE,
	CONSTRAINT "resourceVersions_baseHash_check" CHECK("baseHash" = '' OR (LENGTH("baseHash") = 64 AND "baseHash" NOT GLOB '*[^0-9a-f]*')),
	CONSTRAINT "resourceVersions_hash_check" CHECK(LENGTH("hash") = 64 AND "hash" NOT GLOB '*[^0-9a-f]*'),
	CONSTRAINT "resourceVersions_plaintextBytes_check" CHECK("plaintextBytes" >= 0),
	CONSTRAINT "resourceVersions_storedBytes_check" CHECK("storedBytes" >= 0)
);
--> statement-breakpoint
INSERT INTO `__new_resource_resourceVersions`(`createdAt`, `deletedAt`, `updatedAt`, `version`, `baseHash`, `hash`, `plaintextBytes`, `resourceId`, `snapshotChannel`, `snapshotReason`, `storedBytes`, `summary`) SELECT `createdAt`, `deletedAt`, `updatedAt`, `version`, `baseHash`, `hash`, `plaintextBytes`, `resourceId`, `snapshotChannel`, `snapshotReason`, `storedBytes`, `summary` FROM `resource_resourceVersions`;--> statement-breakpoint
DROP TABLE `resource_resourceVersions`;--> statement-breakpoint
ALTER TABLE `__new_resource_resourceVersions` RENAME TO `resource_resourceVersions`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
INSERT INTO `resource_resourceVersionAssets` SELECT * FROM `__keep_resource_resourceVersionAssets`;--> statement-breakpoint
DROP TABLE `__keep_resource_resourceVersionAssets`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_resource_resourcePublications` (
	`createdAt` integer NOT NULL,
	`deletedAt` integer,
	`updatedAt` integer NOT NULL,
	`version` integer DEFAULT 0 NOT NULL,
	`publishedAt` integer NOT NULL,
	`publishedContentVersion` integer NOT NULL,
	`publishVersion` integer DEFAULT 1 NOT NULL,
	`resourceId` text PRIMARY KEY,
	CONSTRAINT `fk_resource_resourcePublications_resourceId_resource_resources_id_fk` FOREIGN KEY (`resourceId`) REFERENCES `resource_resources`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_resource_resourcePublications`(`createdAt`, `deletedAt`, `updatedAt`, `version`, `publishedAt`, `publishedContentVersion`, `publishVersion`, `resourceId`) SELECT `createdAt`, `deletedAt`, `updatedAt`, `version`, `publishedAt`, `publishedContentVersion`, `publishVersion`, `resourceId` FROM `resource_resourcePublications`;--> statement-breakpoint
DROP TABLE `resource_resourcePublications`;--> statement-breakpoint
ALTER TABLE `__new_resource_resourcePublications` RENAME TO `resource_resourcePublications`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `resourcePublications_deletedAt_index` ON `resource_resourcePublications` (`deletedAt`) WHERE "resource_resourcePublications"."deletedAt" IS NOT NULL;