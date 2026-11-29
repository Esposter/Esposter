PRAGMA foreign_keys=OFF;
--> statement-breakpoint
CREATE TABLE `__ranking_parity` (`ok` integer NOT NULL CHECK(`ok` = 1));
--> statement-breakpoint
INSERT INTO `__ranking_parity` (`ok`) SELECT count(*) = 0 FROM `post_posts` WHERE abs(`ranking` - (sign("likeCount") * log(max(abs("likeCount"), 1)) + max(0, "createdAt" - 1500000000000) / 45000000.0)) > 1e-9;
--> statement-breakpoint
DROP TABLE `__ranking_parity`;
--> statement-breakpoint
CREATE TABLE `__keep_post_posts` AS SELECT * FROM `post_posts`;
--> statement-breakpoint
ALTER TABLE `__keep_post_posts` DROP COLUMN `ranking`;
--> statement-breakpoint
CREATE TABLE `__keep_post_likes` AS SELECT * FROM `post_likes`;
--> statement-breakpoint
DROP TRIGGER `post_posts_commentCount_insert`;
--> statement-breakpoint
DROP TRIGGER `post_posts_commentCount_delete`;
--> statement-breakpoint
DROP TRIGGER `post_posts_commentCount_update`;
--> statement-breakpoint
DROP TRIGGER `post_posts_ancestorIds_key`;
--> statement-breakpoint
DROP TRIGGER `post_likes_likeCount_insert`;
--> statement-breakpoint
DROP TRIGGER `post_likes_likeCount_delete`;
--> statement-breakpoint
DROP TRIGGER `post_likes_likeCount_update`;
--> statement-breakpoint
DROP TRIGGER `post_likes_postId_key`;
--> statement-breakpoint
DROP TABLE `post_likes`;
--> statement-breakpoint
DROP TABLE `post_posts`;
--> statement-breakpoint
CREATE TABLE `__new_post_posts` (
	`createdAt` integer NOT NULL,
	`deletedAt` integer,
	`updatedAt` integer NOT NULL,
	`ancestorIds` text DEFAULT '[]' NOT NULL,
	`commentCount` integer DEFAULT 0 NOT NULL,
	`depth` integer DEFAULT 0 NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`id` text PRIMARY KEY,
	`likeCount` integer DEFAULT 0 NOT NULL,
	`parentId` text,
	`ranking` real GENERATED ALWAYS AS (sign("likeCount") * log(max(abs("likeCount"), 1)) + max(0, "createdAt" - 1500000000000) / 45000000.0) STORED NOT NULL,
	`title` text DEFAULT '' NOT NULL,
	`userId` text NOT NULL, `version` integer DEFAULT 0 NOT NULL,
	CONSTRAINT `fk_post_posts_parentId_post_posts_id_fk` FOREIGN KEY (`parentId`) REFERENCES `post_posts`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_post_posts_userId_auth_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `auth_users`(`id`) ON DELETE CASCADE,
	CONSTRAINT "posts_title_length_check" CHECK(LENGTH("title") <= 300),
	CONSTRAINT "posts_description_length_check" CHECK(LENGTH("description") <= 1000),
	CONSTRAINT "posts_commentCount_check" CHECK("commentCount" >= 0)
);
--> statement-breakpoint
ALTER TABLE `__new_post_posts` RENAME TO `post_posts`;
--> statement-breakpoint
CREATE TABLE `post_likes` (
	`createdAt` integer NOT NULL,
	`deletedAt` integer,
	`updatedAt` integer NOT NULL,
	`postId` text NOT NULL,
	`userId` text NOT NULL,
	`value` integer NOT NULL, `version` integer DEFAULT 0 NOT NULL,
	CONSTRAINT `post_likes_pk` PRIMARY KEY(`userId`, `postId`),
	CONSTRAINT `fk_post_likes_postId_post_posts_id_fk` FOREIGN KEY (`postId`) REFERENCES `post_posts`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_post_likes_userId_auth_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `auth_users`(`id`) ON DELETE CASCADE,
	CONSTRAINT "likes_value_check" CHECK("value" = 1 OR "value" = -1)
);
--> statement-breakpoint
INSERT INTO `post_posts` SELECT * FROM `__keep_post_posts` ORDER BY json_array_length(`ancestorIds`);
--> statement-breakpoint
INSERT INTO `post_likes` SELECT * FROM `__keep_post_likes`;
--> statement-breakpoint
DROP TABLE `__keep_post_likes`;
--> statement-breakpoint
DROP TABLE `__keep_post_posts`;
--> statement-breakpoint
CREATE INDEX `likes_deletedAt_index` ON `post_likes` (`deletedAt`) WHERE "post_likes"."deletedAt" IS NOT NULL;
--> statement-breakpoint
CREATE INDEX `likes_postId_index` ON `post_likes` (`postId`);
--> statement-breakpoint
CREATE INDEX `posts_deletedAt_index` ON `post_posts` (`deletedAt`) WHERE "post_posts"."deletedAt" IS NOT NULL;
--> statement-breakpoint
CREATE INDEX `posts_firstAncestorId_index` ON `post_posts` (json_extract("ancestorIds", '$[0]'));
--> statement-breakpoint
CREATE INDEX `posts_parentId_id_index` ON `post_posts` (`parentId`,"id" DESC);
--> statement-breakpoint
CREATE INDEX `posts_parentId_likeCount_index` ON `post_posts` (`parentId`,"likeCount" DESC,"id" DESC);
--> statement-breakpoint
CREATE INDEX `posts_parentId_ranking_index` ON `post_posts` (`parentId`,"ranking" DESC,"id" DESC);
--> statement-breakpoint
CREATE INDEX `posts_userId_id_index` ON `post_posts` (`userId`,"id" DESC);
--> statement-breakpoint
CREATE INDEX `posts_userId_likeCount_index` ON `post_posts` (`userId`,"likeCount" DESC,"id" DESC);
--> statement-breakpoint
CREATE INDEX `posts_userId_ranking_index` ON `post_posts` (`userId`,"ranking" DESC,"id" DESC);
--> statement-breakpoint
CREATE TRIGGER "post_posts_commentCount_insert" AFTER INSERT ON "post_posts" WHEN CASE WHEN NEW."deletedAt" IS NULL THEN 1 ELSE 0 END <> 0 BEGIN UPDATE "post_posts" SET "commentCount" = "commentCount" + (CASE WHEN NEW."deletedAt" IS NULL THEN 1 ELSE 0 END), "version" = "version" + 1 WHERE "id" IN (SELECT value FROM json_each(NEW."ancestorIds")); END;
--> statement-breakpoint
CREATE TRIGGER "post_posts_commentCount_delete" AFTER DELETE ON "post_posts" WHEN CASE WHEN OLD."deletedAt" IS NULL THEN 1 ELSE 0 END <> 0 BEGIN UPDATE "post_posts" SET "commentCount" = "commentCount" + (-(CASE WHEN OLD."deletedAt" IS NULL THEN 1 ELSE 0 END)), "version" = "version" + 1 WHERE "id" IN (SELECT value FROM json_each(OLD."ancestorIds")); END;
--> statement-breakpoint
CREATE TRIGGER "post_posts_commentCount_update" AFTER UPDATE OF "deletedAt" ON "post_posts" WHEN CASE WHEN OLD."deletedAt" IS NULL THEN 1 ELSE 0 END <> CASE WHEN NEW."deletedAt" IS NULL THEN 1 ELSE 0 END BEGIN UPDATE "post_posts" SET "commentCount" = "commentCount" + (CASE WHEN NEW."deletedAt" IS NULL THEN 1 ELSE 0 END - CASE WHEN OLD."deletedAt" IS NULL THEN 1 ELSE 0 END), "version" = "version" + 1 WHERE "id" IN (SELECT value FROM json_each(NEW."ancestorIds")); END;
--> statement-breakpoint
CREATE TRIGGER "post_posts_ancestorIds_key" BEFORE UPDATE OF "ancestorIds" ON "post_posts" WHEN OLD."ancestorIds" IS NOT NEW."ancestorIds" BEGIN SELECT RAISE(ABORT, 'post_posts.ancestorIds is a relation key and cannot change'); END;
--> statement-breakpoint
CREATE TRIGGER "post_likes_likeCount_insert" AFTER INSERT ON "post_likes" WHEN CASE WHEN NEW."deletedAt" IS NULL THEN NEW."value" ELSE 0 END <> 0 BEGIN UPDATE "post_posts" SET "likeCount" = "likeCount" + (CASE WHEN NEW."deletedAt" IS NULL THEN NEW."value" ELSE 0 END), "version" = "version" + 1 WHERE "id" = NEW."postId"; END;
--> statement-breakpoint
CREATE TRIGGER "post_likes_likeCount_delete" AFTER DELETE ON "post_likes" WHEN CASE WHEN OLD."deletedAt" IS NULL THEN OLD."value" ELSE 0 END <> 0 BEGIN UPDATE "post_posts" SET "likeCount" = "likeCount" + (-(CASE WHEN OLD."deletedAt" IS NULL THEN OLD."value" ELSE 0 END)), "version" = "version" + 1 WHERE "id" = OLD."postId"; END;
--> statement-breakpoint
CREATE TRIGGER "post_likes_likeCount_update" AFTER UPDATE OF "deletedAt", "value" ON "post_likes" WHEN CASE WHEN OLD."deletedAt" IS NULL THEN OLD."value" ELSE 0 END <> CASE WHEN NEW."deletedAt" IS NULL THEN NEW."value" ELSE 0 END BEGIN UPDATE "post_posts" SET "likeCount" = "likeCount" + (CASE WHEN NEW."deletedAt" IS NULL THEN NEW."value" ELSE 0 END - CASE WHEN OLD."deletedAt" IS NULL THEN OLD."value" ELSE 0 END), "version" = "version" + 1 WHERE "id" = NEW."postId"; END;
--> statement-breakpoint
CREATE TRIGGER "post_likes_postId_key" BEFORE UPDATE OF "postId" ON "post_likes" WHEN OLD."postId" IS NOT NEW."postId" BEGIN SELECT RAISE(ABORT, 'post_likes.postId is a relation key and cannot change'); END;
--> statement-breakpoint
PRAGMA foreign_keys=ON;
