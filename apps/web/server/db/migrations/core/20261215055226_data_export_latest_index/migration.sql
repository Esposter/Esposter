DROP INDEX `dataExports_userId_index`;--> statement-breakpoint
CREATE INDEX `dataExports_userId_requestedAt_index` ON `user_dataExports` (`userId`,"requestedAt" DESC);