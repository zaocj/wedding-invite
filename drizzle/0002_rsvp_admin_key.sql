ALTER TABLE `invitations` ADD `admin_key` text;--> statement-breakpoint
CREATE UNIQUE INDEX `invitations_admin_key_unique` ON `invitations` (`admin_key`);