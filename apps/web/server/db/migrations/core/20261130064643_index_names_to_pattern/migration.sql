DROP INDEX `posts_firstAncestorId_index`;--> statement-breakpoint
DROP INDEX `resourceLinks_target_index`;--> statement-breakpoint
CREATE INDEX `posts_ancestorIds_index` ON `post_posts` (json_extract("ancestorIds", '$[0]'));--> statement-breakpoint
CREATE INDEX `resourceLinks_targetId_resourceLinkType_index` ON `resource_resourceLinks` (`targetId`,`resourceLinkType`);