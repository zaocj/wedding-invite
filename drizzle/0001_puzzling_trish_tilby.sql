-- 去重：建唯一索引前，同一请帖同名的回执只保留最新一条（手动加的，drizzle-kit 不会生成这句）
DELETE FROM `rsvps` WHERE `id` NOT IN (SELECT MAX(`id`) FROM `rsvps` GROUP BY `invitation_id`, `name`);--> statement-breakpoint
CREATE UNIQUE INDEX `rsvps_invitation_name_unique` ON `rsvps` (`invitation_id`,`name`);