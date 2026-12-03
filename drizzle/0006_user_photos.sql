CREATE TABLE `user_photos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` text NOT NULL,
	`key` text NOT NULL,
	`hash` text,
	`width` integer,
	`height` integer,
	`size` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_photos_user_key_unique` ON `user_photos` (`user_id`,`key`);--> statement-breakpoint
CREATE UNIQUE INDEX `user_photos_user_hash_unique` ON `user_photos` (`user_id`,`hash`);--> statement-breakpoint
-- 老请帖用到的照片登记进主人的「我的照片」：只加记录，COS 上的文件不动。先登记相册（带宽高），再登记封面、头像等单张照片
INSERT OR IGNORE INTO `user_photos` (`user_id`, `key`, `width`, `height`, `created_at`)
SELECT i.`user_id`, json_extract(g.value, '$.url'), json_extract(g.value, '$.width'), json_extract(g.value, '$.height'), i.`created_at`
FROM `invitations` i, json_each(i.`data`, '$.gallery') g
WHERE json_type(g.value, '$.url') = 'text' AND json_extract(g.value, '$.url') <> ''
	AND json_extract(g.value, '$.url') NOT LIKE 'http%' AND json_extract(g.value, '$.url') NOT LIKE '/%' AND json_extract(g.value, '$.url') NOT LIKE 'data:%';--> statement-breakpoint
INSERT OR IGNORE INTO `user_photos` (`user_id`, `key`, `created_at`)
SELECT `user_id`, k, `created_at` FROM (
	SELECT `user_id`, `created_at`, json_extract(`data`, '$.coverPhoto') AS k FROM `invitations`
	UNION ALL SELECT `user_id`, `created_at`, json_extract(`data`, '$.endPhoto') FROM `invitations`
	UNION ALL SELECT `user_id`, `created_at`, json_extract(`data`, '$.groomAvatar') FROM `invitations`
	UNION ALL SELECT `user_id`, `created_at`, json_extract(`data`, '$.brideAvatar') FROM `invitations`
	UNION ALL SELECT `user_id`, `created_at`, json_extract(`data`, '$.shareImage') FROM `invitations`
)
WHERE typeof(k) = 'text' AND k <> '' AND k NOT LIKE 'http%' AND k NOT LIKE '/%' AND k NOT LIKE 'data:%';
