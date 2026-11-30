ALTER TABLE `resource_resourceActivities` RENAME COLUMN `activityType` TO `resourceActivityType`;--> statement-breakpoint
ALTER TABLE `resource_resourceLinks` RENAME COLUMN `type` TO `resourceLinkType`;--> statement-breakpoint
ALTER TABLE `resource_resources` RENAME COLUMN `type` TO `resourceType`;--> statement-breakpoint
ALTER TABLE `resource_resourceVersionAssets` RENAME COLUMN `channel` TO `snapshotChannel`;--> statement-breakpoint
ALTER TABLE `resource_resourceVersions` RENAME COLUMN `channel` TO `snapshotChannel`;--> statement-breakpoint
ALTER TABLE `resource_resourceVersions` RENAME COLUMN `reason` TO `snapshotReason`;--> statement-breakpoint
ALTER TABLE `resource_surveyResponses` RENAME COLUMN `pageNo` TO `pageNumber`;--> statement-breakpoint
ALTER TABLE `user_dataExports` RENAME COLUMN `status` TO `dataExportStatus`;--> statement-breakpoint
DROP INDEX `resources_userId_type_id_index`;--> statement-breakpoint
DROP INDEX `dataExports_userId_status_unique`;--> statement-breakpoint
CREATE INDEX `resources_userId_resourceType_id_index` ON `resource_resources` (`userId`,`resourceType`,`id`);--> statement-breakpoint
CREATE UNIQUE INDEX `dataExports_userId_dataExportStatus_unique` ON `user_dataExports` (`userId`) WHERE "user_dataExports"."dataExportStatus" IN ('queued', 'building');