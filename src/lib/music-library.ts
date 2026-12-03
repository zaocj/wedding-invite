/**
 * 公共曲库：编辑器「背景音乐」里可以直接选的歌，所有请帖共用。
 * 文件放在 COS 的 `music/library/` 下，只由管理员维护（规则见 AGENTS.md「图片 / 音乐 / 字体存储」）。
 * 存储桶的密钥没有列目录权限，所以曲库清单写在这里：往 COS 传一首歌，就在下面加一行。
 * 纯数据，前后端都能 import；服务端保存草稿时，music 字段只接受这里的 key、本请帖目录下上传的歌，或原值。
 */
export interface LibrarySong {
	/** COS 对象键，必须以 music/library/ 开头 */
	key: string;
	/** 编辑器里显示的歌名 */
	title: string;
	/** 歌手 / 说明，可不填 */
	artist?: string;
}

export const MUSIC_LIBRARY: LibrarySong[] = [
	{ key: 'music/library/jintianwoyaojiageini-96k.mp3', title: '今天你要嫁给我', artist: '陶喆 / 蔡依林' }
];

export const isLibraryKey = (key: string) => MUSIC_LIBRARY.some((s) => s.key === key);
