ALTER TABLE `invitations` ADD `edit_key` text;--> statement-breakpoint
CREATE UNIQUE INDEX `invitations_edit_key_unique` ON `invitations` (`edit_key`);