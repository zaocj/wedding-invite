CREATE TABLE `music_library` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`key` text NOT NULL,
	`title` text NOT NULL,
	`artist` text,
	`sort` integer DEFAULT 0 NOT NULL,
	`enabled` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `music_library_key_unique` ON `music_library` (`key`);--> statement-breakpoint
-- 原来写在 src/lib/music-library.ts 里的曲库清单
INSERT OR IGNORE INTO `music_library` (`key`, `title`, `artist`, `sort`) VALUES
	('music/library/jintianwoyaojiageini-96k.mp3', '今天你要嫁给我', '陶喆 / 蔡依林', 10),
	('music/library/门德尔松婚礼进行曲.mp3', '门德尔松婚礼进行曲', NULL, 20),
	('music/library/ 瓦格纳婚礼合唱（钢琴版）.mp3', '瓦格纳婚礼合唱（钢琴版）', NULL, 30),
	('music/library/D大调.mp3', 'D大调', NULL, 40),
	('music/library/月光 Clair de Lune.mp3', '月光 Clair de Lune', NULL, 50),
	('music/library/你是我的星辰.mp3', '你是我的星辰', NULL, 60),
	('music/library/在你身旁.mp3', '在你身旁', NULL, 70),
	('music/library/雨停在你的名字里.mp3', '雨停在你的名字里', NULL, 80),
	('music/library/你终于表白了吗.mp3', '你终于表白了吗', NULL, 90),
	('music/library/我对你的爱，一样.mp3', '我对你的爱，一样', NULL, 100),
	('music/library/There Is Romance.mp3', 'There Is Romance', NULL, 110),
	('music/library/Engagement Songs.mp3', 'Engagement Songs', NULL, 120),
	('music/library/Heartwarming.mp3', 'Heartwarming', NULL, 130),
	('music/library/Carefree.mp3', 'Carefree', NULL, 140),
	('music/library/Easy Lemon.mp3', 'Easy Lemon', NULL, 150),
	('music/library/Dream Culture.mp3', 'Dream Culture', NULL, 160),
	('music/library/Crazy Glue.mp3', 'Crazy Glue', NULL, 170);
