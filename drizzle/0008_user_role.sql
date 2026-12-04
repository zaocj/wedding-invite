ALTER TABLE `users` ADD `role` text DEFAULT 'user' NOT NULL;--> statement-breakpoint
-- jack 的账号设为管理员（2026-12-04）
UPDATE `users` SET `role` = 'admin' WHERE `username` = 'zhaojie';
