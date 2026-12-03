/**
 * 公共曲库：编辑器「背景音乐」里可以直接选的歌，所有请帖共用。
 * 文件放在 COS 的 `music/library/` 下，只由管理员维护（规则见 AGENTS.md「图片 / 音乐 / 字体存储」）。
 * 曲库清单写在这里（歌名、顺序要人工定）：往 COS 传一首歌，就在下面加一行，再发布。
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

// 注意「瓦格纳婚礼合唱」在 COS 上的文件名开头多了一个空格，键里要照抄
export const MUSIC_LIBRARY: LibrarySong[] = [
	{ key: 'music/library/jintianwoyaojiageini-96k.mp3', title: '今天你要嫁给我', artist: '陶喆 / 蔡依林' },
	{ key: 'music/library/门德尔松婚礼进行曲.mp3', title: '门德尔松婚礼进行曲' },
	{ key: 'music/library/ 瓦格纳婚礼合唱（钢琴版）.mp3', title: '瓦格纳婚礼合唱（钢琴版）' },
	{ key: 'music/library/D大调.mp3', title: 'D大调' },
	{ key: 'music/library/月光 Clair de Lune.mp3', title: '月光 Clair de Lune' },
	{ key: 'music/library/你是我的星辰.mp3', title: '你是我的星辰' },
	{ key: 'music/library/在你身旁.mp3', title: '在你身旁' },
	{ key: 'music/library/雨停在你的名字里.mp3', title: '雨停在你的名字里' },
	{ key: 'music/library/你终于表白了吗.mp3', title: '你终于表白了吗' },
	{ key: 'music/library/我对你的爱，一样.mp3', title: '我对你的爱，一样' },
	{ key: 'music/library/There Is Romance.mp3', title: 'There Is Romance' },
	{ key: 'music/library/Engagement Songs.mp3', title: 'Engagement Songs' },
	{ key: 'music/library/Heartwarming.mp3', title: 'Heartwarming' },
	{ key: 'music/library/Carefree.mp3', title: 'Carefree' },
	{ key: 'music/library/Easy Lemon.mp3', title: 'Easy Lemon' },
	{ key: 'music/library/Dream Culture.mp3', title: 'Dream Culture' },
	{ key: 'music/library/Crazy Glue.mp3', title: 'Crazy Glue' }
];

export const isLibraryKey = (key: string) => MUSIC_LIBRARY.some((s) => s.key === key);
