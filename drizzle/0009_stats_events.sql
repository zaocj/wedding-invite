CREATE TABLE `stats_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`type` text NOT NULL,
	`invitation_id` text,
	`template_id` text,
	`source` text,
	`visitor` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `stats_inv_type_idx` ON `stats_events` (`invitation_id`,`type`);--> statement-breakpoint
CREATE INDEX `stats_type_time_idx` ON `stats_events` (`type`,`created_at`);