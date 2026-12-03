/**
 * 公共曲库的一首歌（编辑器「婚礼曲库」用）。曲库存在数据库 music_library 表里，
 * 服务端用 src/lib/server/music.ts 读，管理用 scripts/music.js。这里只放前后端共用的类型。
 */
export interface LibrarySong {
	/** COS 对象键，以 music/library/ 开头 */
	key: string;
	/** 编辑器里显示的歌名 */
	title: string;
	/** 歌手 / 署名 */
	artist?: string;
	/** false = 已下架：编辑器里不再显示，已经用了它的请帖照常播放 */
	enabled: boolean;
}
