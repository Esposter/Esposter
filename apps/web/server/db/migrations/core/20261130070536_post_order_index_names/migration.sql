DROP INDEX `posts_parentId_ranking_index`;--> statement-breakpoint
DROP INDEX `posts_parentId_likeCount_index`;--> statement-breakpoint
DROP INDEX `posts_userId_ranking_index`;--> statement-breakpoint
DROP INDEX `posts_userId_likeCount_index`;--> statement-breakpoint
CREATE INDEX `posts_parentId_ranking_id_index` ON `post_posts` (`parentId`,"ranking" DESC,"id" DESC);--> statement-breakpoint
CREATE INDEX `posts_parentId_likeCount_id_index` ON `post_posts` (`parentId`,"likeCount" DESC,"id" DESC);--> statement-breakpoint
CREATE INDEX `posts_userId_ranking_id_index` ON `post_posts` (`userId`,"ranking" DESC,"id" DESC);--> statement-breakpoint
CREATE INDEX `posts_userId_likeCount_id_index` ON `post_posts` (`userId`,"likeCount" DESC,"id" DESC);