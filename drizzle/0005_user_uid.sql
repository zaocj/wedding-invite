ALTER TABLE `users` ADD `uid` integer;--> statement-breakpoint
CREATE UNIQUE INDEX `users_uid_unique` ON `users` (`uid`);--> statement-breakpoint
-- 老用户补 uid：按注册先后从 100001 开始编号
UPDATE `users` SET `uid` = 100000 + (SELECT count(*) FROM `users` u2 WHERE u2.`created_at` < `users`.`created_at` OR (u2.`created_at` = `users`.`created_at` AND u2.rowid <= `users`.rowid)) WHERE `uid` IS NULL;
