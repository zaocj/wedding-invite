/**
 * 所有模板共用的数据结构 —— 存在 invitations.data（JSON）里。
 * 新增字段时：保持可选（?），并在 normalize() 里给默认值，老数据就不用迁移。
 */
export interface Photo {
	/** COS 对象键（如 inv/<请帖id>/photos/a.webp）；旧数据可能是完整网址；空字符串 = 还没上传，模板显示占位色块 */
	url: string;
	/** 照片说明；时间轴、卡片堆叠、滚动视差会显示，轮播看模板 */
	caption?: string;
	/** 时间轴故事的小标题，如 '初见' */
	title?: string;
	/** 这张照片的日期，按原样显示，如 '2019.05.20'、'2021 年秋'；时间轴故事用 */
	date?: string;
	/** 原图宽高（导入/上传时读出来），页面可以提前占位 */
	width?: number;
	height?: number;
}

/**
 * 相册交互样式：
 *   carousel  横向轮播（默认，各模板原来的样式）
 *   timeline  时间轴故事：竖向时间线，配日期、小标题和说明
 *   stack     卡片堆叠：照片叠成一摞，左右滑走一张露出下一张
 *   parallax  滚动视差：大图随页面滚动错位移动
 *   masonry   瀑布流：两三列错落拼贴，点开看大图（灯箱）
 *   filmstrip 胶片条：底片边框的横向长条，缓慢自动滚动，可手动滑
 */
export const ALBUM_STYLES = ['carousel', 'timeline', 'stack', 'parallax', 'masonry', 'filmstrip'] as const;
export type AlbumStyle = (typeof ALBUM_STYLES)[number];

/** 照片最多显示多少张（新样式的上限；轮播仍以模板自带的张数为上限） */
export const ALBUM_MAX = 30;

/**
 * 请帖 JSON 里的 `album` 字段，全部可选。不写 = 各模板原来的轮播，行为不变。
 * 例：{ "style": "stack", "autoplay": 3000, "loop": true }
 */
export interface AlbumConfig {
	/** 交互样式，默认 'carousel' */
	style?: AlbumStyle;
	/** 最多显示几张（按 gallery 顺序取前 N 张），默认用模板上限；轮播不会超过模板上限，其它样式最多 30 */
	max?: number;
	/** 自动播放（轮播、卡片堆叠）：true = 默认间隔（轮播 1500ms、堆叠 3000ms），false = 关闭，数字 = 间隔毫秒（800–20000）；胶片条写 false 停止自动滚动 */
	autoplay?: boolean | number;
	/** 卡片堆叠：滑完最后一张后是否叠回去继续，默认 true；false 时显示「再看一遍」 */
	loop?: boolean;
	/** 是否显示照片的 date / title / caption，默认 true */
	captions?: boolean;
	/** 滚动视差强度 0–0.6（图片相对框位移的比例），默认 0.25；0 = 关闭视差 */
	parallax?: number;
	/** 瀑布流列数 2 或 3，默认 2 */
	columns?: number;
	/** 点照片全屏看大图（可左右滑）。瀑布流、胶片条默认 true；时间轴、视差默认 false；轮播、堆叠不支持 */
	lightbox?: boolean;
	/** 胶片条自动滚动速度（px/秒，10–120），默认 30；autoplay: false 时不自动滚动 */
	speed?: number;
	/** 是否显示相册下方的操作提示（「轻触照片，查看大图」「左右滑动胶片」「左右滑动，翻看下一张」），默认 true */
	hint?: boolean;
}

/** albumOptions() 算好的相册参数，模板和 Album.svelte 直接用 */
export interface AlbumOptions {
	style: AlbumStyle;
	max: number;
	/** 自动播放间隔毫秒，0 = 不自动播放 */
	autoplay: number;
	loop: boolean;
	captions: boolean;
	parallax: number;
	columns: number;
	lightbox: boolean;
	/** 胶片条自动滚动速度 px/秒，0 = 不自动滚动 */
	speed: number;
	hint: boolean;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * 根据请帖 data.album 和模板自带的照片上限，算出最终的相册参数。
 * 默认值保证老请帖（没有 album 字段）和以前完全一样：轮播、1500ms 自动播放、模板上限张数。
 */
export function albumOptions(a: AlbumConfig | undefined, templateMax: number): AlbumOptions {
	const style: AlbumStyle = a?.style && ALBUM_STYLES.includes(a.style) ? a.style : 'carousel';
	const cap = style === 'carousel' ? templateMax : ALBUM_MAX;
	const max = typeof a?.max === 'number' && a.max >= 1 ? Math.min(Math.floor(a.max), cap) : templateMax;
	const defaultDelay = style === 'carousel' ? 1500 : style === 'stack' ? 3000 : 0;
	const ap = a?.autoplay;
	const autoplay =
		ap === false ? 0 : typeof ap === 'number' && Number.isFinite(ap) && ap > 0 ? clamp(ap, 800, 20000) : defaultDelay;
	return {
		style,
		max,
		autoplay: style === 'carousel' || style === 'stack' ? autoplay : 0,
		loop: a?.loop ?? true,
		captions: a?.captions ?? true,
		parallax: typeof a?.parallax === 'number' && Number.isFinite(a.parallax) ? clamp(a.parallax, 0, 0.6) : 0.25,
		columns: a?.columns === 3 ? 3 : 2,
		lightbox:
			style === 'carousel' || style === 'stack'
				? false
				: (a?.lightbox ?? (style === 'masonry' || style === 'filmstrip')),
		speed:
			style !== 'filmstrip' || ap === false
				? 0
				: typeof a?.speed === 'number' && Number.isFinite(a.speed) && a.speed > 0
					? clamp(a.speed, 10, 120)
					: 30,
		hint: a?.hint ?? true
	};
}

export interface ScheduleItem {
	time: string; // '16:30'
	title: string; // '迎宾签到'
	/** 这一项下面的小字说明，如 '花茶与迎宾小点'（水彩花园、森系自然、信封甜心会显示） */
	note?: string;
}

/** 谁发出的请帖：新人自己，或男方/女方父母（父母版模板用） */
export type Audience = 'couple' | 'groom-parents' | 'bride-parents';

/** 署名的长辈，如 { label: '父亲', name: '林建国' } */
export interface Host {
	label: string;
	name: string;
}

export interface InvitationData {
	groom: string;
	bride: string;
	/** 婚礼开始时间，ISO 8601 且必须带时区，例如 '2027-05-01T17:18:00+08:00' */
	date: string;
	/** 城市，如 '杭州'（花园模板首屏/页脚会用到；中式红模板用于高德导航） */
	city?: string;
	venue: string;
	address: string;
	phoneGroom?: string;
	phoneBride?: string;
	/** 背景音乐的 COS 对象键。媒体字段都存对象键，渲染时用 $lib/media 的 withMedia() 换成网址 */
	music?: string;
	/** 自己上传的背景音乐的歌名（编辑器显示用，取自文件名）；曲库的歌名在数据库 music_library 表里 */
	musicTitle?: string;
	/** 信封模板蜡封上的字，建议两人姓名首字母，如 'Z&N'；不填用两人名字首字 */
	seal?: string;
	/** 邀请信正文，按行写；不填用模板自带文案 */
	letter?: string[];
	/** 首屏/开屏大图 */
	coverPhoto?: string;
	/** 结尾照片 */
	endPhoto?: string;
	/** 照片墙。拍立得用前 6 张，信封用前 4 张，花园用前 6 张，中式红用前 12 张，水彩 / 信封甜心 / 森系用前 6 张，水墨用前 8 张，杂志用前 9 张 */
	gallery: Photo[];
	/** 照片墙交互样式和参数（轮播 / 时间轴故事 / 卡片堆叠 / 滚动视差），不填 = 模板原来的轮播 */
	album?: AlbumConfig;
	/** 当天流程 */
	schedule: ScheduleItem[];

	// ---- 以下字段由中式红模板（couple-classic / parents-classic）使用 ----
	/** 发请帖的人，默认 'couple'；父母版模板据此决定称呼（儿子/儿媳 或 女儿/女婿） */
	audience?: Audience;
	/** 父母版署名的长辈；女方父母版按惯例不公开父母姓名，可以留空 */
	hosts?: Host[];
	/** 农历日期文案，如 '农历四月十五' */
	lunar?: string;
	/** 迎宾时间 'HH:MM'；不填就只显示开席时间（= date 里的时间） */
	receptionTime?: string;
	/** 新郎、新娘头像（新人版的人物卡片） */
	groomAvatar?: string;
	brideAvatar?: string;
	/** 首屏标语，如 '佳期已定 · 敬候佳音' */
	tagline?: string;
	/** 父母版开屏信封称呼副标题，如 '爱子囍儿媳新婚之喜'；不填按 audience 自动兜底 */
	coverSubtitle?: string;
	/** 宣告语，每行一句；不填用模板自带文案 */
	announcement?: string[];
	/** 结尾致谢标题和正文（正文可含换行） */
	thanksTitle?: string;
	thanksText?: string;
	/** 微信分享图的 COS 对象键（分享卡片在上线阶段接入） */
	shareImage?: string;
	/** 分享标题，不填 = 「新郎 & 新娘 · 婚礼请柬」（父母版按视角排先后） */
	shareTitle?: string;
	/** 分享描述，不填按视角自动生成，如「我们结婚啦！A与B诚邀您于2027年1月1日莅临某酒店，09:30迎宾，12:00开席。」 */
	shareDescription?: string;
	/** 是否开启页面自动滚动，默认 true（80 px/秒）；写 false 取消滚动，写正数可自定义速度（px/秒） */
	autoScroll?: boolean | number;
	/** 是否显示出席回执表单，默认 true；写 false 隐藏并关闭回执提交 */
	rsvp?: boolean;
	/** 底部是否显示网站署名「请帖由 M · 喜帖 制作 · 我也做一份 →」（点了去模板广场），默认 true；写 false 关掉。
	 *  只能改 JSON / 数据库，编辑器不提供开关（applyEdits 不接受这个字段） */
	credit?: boolean;
}

/** 模板组件统一的 props */
export interface TemplateProps {
	data: InvitationData;
	/** 回执要关联的请帖 id；编辑器预览时可不传 */
	invitationId?: string;
	/** 编辑器里实时预览：不渲染开屏和音乐按钮，内容直接可见 */
	preview?: boolean;
}

/** 给缺省字段补默认值，模板里就不用到处判空 */
export function normalize(d: Partial<InvitationData>): InvitationData {
	return {
		groom: d.groom ?? '',
		bride: d.bride ?? '',
		date: d.date ?? '',
		city: d.city ?? '',
		venue: d.venue ?? '',
		address: d.address ?? '',
		phoneGroom: d.phoneGroom ?? '',
		phoneBride: d.phoneBride ?? '',
		music: d.music ?? '',
		seal: d.seal ?? '',
		letter: d.letter?.filter((l) => l.trim()) ?? [],
		coverPhoto: d.coverPhoto ?? '',
		endPhoto: d.endPhoto ?? '',
		gallery: d.gallery ?? [],
		album: d.album ?? {},
		schedule: d.schedule ?? [],
		audience: d.audience ?? 'couple',
		hosts: d.hosts?.filter((h) => h.name.trim()) ?? [],
		lunar: d.lunar ?? '',
		receptionTime: d.receptionTime ?? '',
		groomAvatar: d.groomAvatar ?? '',
		brideAvatar: d.brideAvatar ?? '',
		tagline: d.tagline ?? '',
		coverSubtitle: d.coverSubtitle ?? '',
		announcement: d.announcement?.filter((l) => l.trim()) ?? [],
		thanksTitle: d.thanksTitle ?? '',
		thanksText: d.thanksText ?? '',
		shareImage: d.shareImage ?? '',
		shareTitle: d.shareTitle ?? '',
		shareDescription: d.shareDescription ?? '',
		autoScroll: d.autoScroll ?? true,
		rsvp: d.rsvp ?? true,
		credit: d.credit ?? true
	};
}

/** 供模板挂到根节点 data-autoscroll 上：默认开启（80 px/s），autoScroll 为 false 或编辑器预览时返回 undefined */
export function autoScrollAttr(v: InvitationData['autoScroll'], preview: boolean): string | undefined {
	if (preview || v === false) return undefined;
	if (v === undefined || v === true) return '80';
	return typeof v === 'number' && Number.isFinite(v) && v > 0 ? String(v) : undefined;
}
